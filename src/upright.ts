import type * as THREE from 'three';

// Characters are sprites. Keep them standing on the world's vertical axis so they only turn
// horizontally, instead of tipping back when the camera looks up or down.
function standUp(shader: THREE.WebGLProgramParametersWithUniforms) {
  shader.vertexShader = shader.vertexShader.replace(
    'mvPosition.xy += rotatedPosition;',
    `vec3 up = viewMatrix[1].xyz;
    vec3 right = normalize(cross(up, -mvPosition.xyz));
    mvPosition.xyz += right * rotatedPosition.x + up * rotatedPosition.y;`,
  );
}

export function upright(material: THREE.SpriteMaterial) {
  material.onBeforeCompile = standUp;
  return material;
}
