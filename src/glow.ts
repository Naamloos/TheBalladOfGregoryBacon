import * as THREE from 'three';

// 0 in full daylight, 1 at night. The sky writes it; windows, lamp halos and light pools read it.
export const nightness = { value: 0 };

// A window or lantern material that glows faintly by day and brightly after dark.
export function nightGlow(color: number, day = 0.25, night = 1.6) {
  const material = new THREE.MeshStandardMaterial({ color: 0x1b2733, roughness: 0.2, metalness: 0.3, emissive: color });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.nightness = nightness;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float nightness;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance *= mix(${day.toFixed(3)}, ${night.toFixed(3)}, nightness);
        #ifdef USE_COLOR
          totalEmissiveRadiance *= vColor.rgb;
        #endif`,
      );
  };
  material.customProgramCacheKey = () => `night-glow/${day}/${night}`;
  return material;
}

function radial() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.5)');
  gradient.addColorStop(0.6, 'rgba(255,255,255,0.13)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// Additive halos and ground pools under lamps. Two draw calls and no real lights, so night stays cheap.
export function lampGlows(scene: THREE.Scene, lamps: { x: number; y: number; z: number; pool: number }[]) {
  const map = radial();
  const material = (opacity: number) => {
    const made = new THREE.MeshBasicMaterial({
      map,
      color: 0xffb65e,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    made.onBeforeCompile = (shader) => {
      shader.uniforms.nightness = nightness;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float nightness;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= nightness * nightness;');
    };
    made.customProgramCacheKey = () => 'lamp-glow';
    return made;
  };
  const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const pools = new THREE.InstancedMesh(flat, material(0.62), lamps.length);
  const matrix = new THREE.Matrix4();
  for (const [i, lamp] of lamps.entries())
    pools.setMatrixAt(i, matrix.makeScale(lamp.pool, 1, lamp.pool).setPosition(lamp.x, 0.16, lamp.z));
  pools.renderOrder = 2;
  scene.add(pools);

  // Halos turn toward the camera in the vertex shader.
  const halo = material(0.85);
  halo.onBeforeCompile = (shader) => {
    shader.uniforms.nightness = nightness;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
      mvPosition.xy += position.xy * length(instanceMatrix[0].xyz);
      mvPosition.z += 0.45;
      gl_Position = projectionMatrix * mvPosition;`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float nightness;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= nightness;');
  };
  halo.customProgramCacheKey = () => 'lamp-halo';
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), halo, lamps.length);
  for (const [i, lamp] of lamps.entries())
    halos.setMatrixAt(i, matrix.makeScale(2.6, 2.6, 2.6).setPosition(lamp.x, lamp.y, lamp.z));
  halos.renderOrder = 3;
  halos.frustumCulled = false;
  scene.add(halos);
}
