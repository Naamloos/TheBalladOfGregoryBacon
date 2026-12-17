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
    [0, 10, 27],
  ]) {
    const lamp = new THREE.PointLight(0xffdfae, intensity, 8);
    lamp.position.set(x, x === 0 ? 4.3 : 3.1, z);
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
  };
  const pass = new THREE.ShaderMaterial({
    uniforms,
    defines: { SAMPLES: mobile ? 6 : 14 },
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
        // Roll off bright lamps without dimming the midtones.
        vec3 excess = max(rgb - 0.7, 0.);
        rgb = min(rgb, 0.7) + excess / (1. + excess / 0.3);
        gl_FragColor = vec4(rgb, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pass);
  quad.frustumCulled = false;
  const screen = new THREE.Camera();
  const render = (camera: THREE.PerspectiveCamera) => {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    uniforms.pixel.value.set(1 / size.x, 1 / size.y);
    uniforms.focal.value = size.y * camera.projectionMatrix.elements[5] * 0.5;
    uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(quad, screen);
  };
  return Object.assign(render, {
    setLights(on: boolean) {
      for (const { light, base } of lamps) light.intensity = on ? base : base * 0.08;
    },
  });
}
