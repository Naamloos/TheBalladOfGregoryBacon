import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createShading(renderer: THREE.WebGLRenderer, scene: THREE.Scene, mobile: boolean) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  if (hdr) {
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(renderer);
    scene.environment = generator.fromScene(room, 0.04).texture;
    scene.environmentIntensity = 0.19;
    room.dispose();
    generator.dispose();
  }

  const lamps: { light: THREE.PointLight; base: number }[] = [];
  for (const [x, z, intensity] of [
    [-5, 2, 19],
    [5, 2, 19],
    [0, 10, 21],
  ]) {
    const lamp = new THREE.PointLight(0xffdfae, intensity, 8);
    lamp.position.set(x, x === 0 ? 3.7 : 3.1, z);
    scene.add(lamp);
    lamps.push({ light: lamp, base: intensity });
  }

  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: hdr && !mobile ? THREE.HalfFloatType : THREE.UnsignedByteType,
    depthTexture: new THREE.DepthTexture(1, 1),
    samples: mobile ? 0 : Math.min(4, renderer.capabilities.maxSamples),
  });
  const size = new THREE.Vector2();
  const uniforms = {
    frameColor: { value: target.texture },
    frameDepth: { value: target.depthTexture },
    inverseProjection: { value: new THREE.Matrix4() },
    pixel: { value: new THREE.Vector2() },
    focal: { value: 1 },
    glow: { value: null as THREE.Texture | null },
    glowStrength: { value: 0 },
  };
  const pass = new THREE.ShaderMaterial({
    uniforms,
    defines: { SAMPLES: mobile ? 10 : 14 },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D frameColor, frameDepth;
      uniform mat4 inverseProjection;
      uniform vec2 pixel;
      uniform float focal;
      uniform sampler2D glow;
      uniform float glowStrength;

      vec3 positionAt(vec2 uv) {
        float depth = textureLod(frameDepth, uv, 0.).r;
        vec4 p = inverseProjection * vec4(vec3(uv, depth) * 2. - 1., 1.);
        return p.xyz / p.w;
      }

      // Reconstruct the visible surface from depth, rejecting samples across large gaps.
      float contact(vec3 p) {
        vec3 dx = dFdx(p), dy = dFdy(p);
        if (p.z < -32. || max(abs(dx.z), abs(dy.z)) > -p.z * 0.04) return 0.;
        vec3 normal = normalize(cross(dx, dy));
        float radius = clamp(0.06 - p.z * 0.065, 0.12, 0.75);
        float reach = clamp(focal * radius / -p.z, 3., 48.);
        float sum = 0.;
        vec2 ray = vec2(0.924, 0.383);
        for (int i = 0; i < SAMPLES; i++) {
          float t = (float(i) + 0.5) / float(SAMPLES);
          vec2 uv = clamp(coord + pixel * ray * (1. + reach * t * t), pixel, 1. - pixel);
          vec3 delta = positionAt(uv) - p;
          float dist = max(length(delta), 0.001);
          float shade = max(0., dot(normal, delta) / dist - 0.08);
          sum += shade * (1. - smoothstep(0.1, 1., dist / radius));
          ray = mat2(-0.73737, 0.67549, -0.67549, -0.73737) * ray;
        }
        return min(0.58, sum * (3.4 / float(SAMPLES)));
      }

      void main() {
        vec3 rgb = texture2D(frameColor, coord).rgb;
        float shade = contact(positionAt(coord));
        rgb *= 1. - shade * vec3(1., 0.94, 0.84);
        if (glowStrength > 0.) rgb += texture2D(glow, coord).rgb * glowStrength;
        // Roll off bright lamps without dimming the midtones.
        vec3 excess = max(rgb - 0.7, 0.);
        rgb = min(rgb, 0.7) + excess / (1. + excess / 0.3);
        // Grade: a touch more saturation and contrast, cool shadows, warm highlights, soft vignette.
        float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
        rgb = max(mix(vec3(luma), rgb, 1.13), 0.);
        rgb *= mix(vec3(0.95, 0.98, 1.06), vec3(1.03, 1.005, 0.96), smoothstep(0.02, 0.45, luma));
        vec2 v = coord - 0.5;
        rgb *= 1. - 0.34 * smoothstep(0.16, 0.62, dot(v, v) * 1.25);
        gl_FragColor = vec4(rgb, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * gl_FragColor.rgb * (3. - 2. * gl_FragColor.rgb), 0.16);
        // Dither hides banding in sky and fog gradients.
        gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.;
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pass);
  quad.frustumCulled = false;
  const screen = new THREE.Camera();

  // Bloom: bright pixels are filtered down a short mip chain and added back up it. Desktop HDR only.
  const bloomOn = hdr && !mobile;
  const mips = Array.from({ length: bloomOn ? 5 : 0 }, () =>
    new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }),
  );
  const filterUniforms = { source: { value: null as THREE.Texture | null }, texel: { value: new THREE.Vector2() }, threshold: { value: 0 } };
  const filter = (additive: boolean) =>
    new THREE.ShaderMaterial({
      uniforms: filterUniforms,
      depthTest: false,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NoBlending,
      vertexShader: pass.vertexShader,
      fragmentShader: `
        varying vec2 coord;
        uniform sampler2D source;
        uniform vec2 texel;
        uniform float threshold;
        void main() {
          vec3 c = vec3(0.);
          c += texture2D(source, coord + texel * vec2(-1., -1.)).rgb;
          c += texture2D(source, coord + texel * vec2( 1., -1.)).rgb;
          c += texture2D(source, coord + texel * vec2(-1.,  1.)).rgb;
          c += texture2D(source, coord + texel * vec2( 1.,  1.)).rgb;
          c *= 0.25;
          if (threshold > 0.) {
            float peak = max(c.r, max(c.g, c.b));
            c *= smoothstep(threshold, threshold + 0.5, peak);
            c = min(c, vec3(4.));
          }
          gl_FragColor = vec4(c, 1.);
        }`,
    });
  const down = filter(false);
  const up = filter(true);
  const blit = new THREE.Mesh(quad.geometry, down);
  blit.frustumCulled = false;
  const bloom = () => {
    let source = target.texture;
    let w = size.x;
    let h = size.y;
    for (const [i, mip] of mips.entries()) {
      filterUniforms.source.value = source;
      filterUniforms.texel.value.set(1 / w, 1 / h);
      filterUniforms.threshold.value = i ? 0 : 1.02;
      w = Math.max(1, w >> 1);
      h = Math.max(1, h >> 1);
      mip.setSize(w, h);
      blit.material = down;
      renderer.setRenderTarget(mip);
      renderer.render(blit, screen);
      source = mip.texture;
    }
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    for (let i = mips.length - 1; i > 0; i--) {
      filterUniforms.source.value = mips[i].texture;
      filterUniforms.texel.value.set(0.5 / mips[i].width, 0.5 / mips[i].height);
      filterUniforms.threshold.value = 0;
      blit.material = up;
      renderer.setRenderTarget(mips[i - 1]);
      renderer.render(blit, screen);
    }
    renderer.autoClear = autoClear;
  };
  if (bloomOn) {
    uniforms.glow.value = mips[0].texture;
    uniforms.glowStrength.value = 0.2;
  }
  const render = (camera: THREE.PerspectiveCamera) => {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    uniforms.focal.value = size.y * camera.projectionMatrix.elements[5] * 0.5;
    uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    if (bloomOn) bloom();
    renderer.setRenderTarget(null);
    renderer.render(quad, screen);
  };
  return Object.assign(render, {
    setLights(on: boolean) {
      for (const { light, base } of lamps) light.intensity = on ? base : base * 0.08;
    },
  });
}
