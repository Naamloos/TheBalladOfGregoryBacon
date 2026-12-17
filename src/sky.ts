import * as THREE from 'three';

export function makeSky(scene: THREE.Scene, sun: THREE.DirectionalLight) {
  const ambient = new THREE.HemisphereLight(0xfff9ed, 0xffd5bd, 1.65);
  const uniforms = {
    daylight: { value: 1 },
    dusk: { value: 0 },
    time: { value: 0 },
    horizon: { value: scene.fog!.color },
    lightDir: { value: new THREE.Vector3() },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(40, 48, 24),
    new THREE.ShaderMaterial({
      uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
    varying vec3 vDir;
    void main(){
      vDir=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `
   varying vec3 vDir;
   uniform vec3 lightDir,horizon;
   uniform float daylight,dusk,time;
   float hash(vec2 p){
     vec3 k=fract(vec3(p.xyx)*.1031);
     k+=dot(k,k.yzx+33.33);
     return fract((k.x+k.y)*k.z);
   }
   float noise(vec2 p){
     vec2 q=floor(p), f=fract(p);
     f=f*f*(3.-2.*f);
     return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
   }
   void main(){
     vec3 d=normalize(vDir);
     vec3 top=mix(vec3(.006,.009,.05),vec3(.055,.345,.87),daylight);
     vec3 col=mix(horizon,top,smoothstep(-.05,.73,d.y));
     float glow=max(0.,dot(d,lightDir));
     col+=vec3(1.,.72,.34)*(pow(glow,18.)*.56+smoothstep(.998,.9986,glow)*2.)*daylight;
     col+=smoothstep(.9992,.9995,dot(d,normalize(vec3(.5,.4,-.54))))*vec3(.8,.87,1.)*(1.-daylight);
     vec2 p=d.xz/(max(d.y,0.)+.1)*3.+vec2(time*.013,0.);
     float cloud=.61*noise(p)+.27*noise(p*2.35)+.12*noise(p*6.);
     col=mix(col,mix(vec3(.05,.06,.12),vec3(1.,.97,.91),daylight)-dusk*vec3(0.,.19,.28),smoothstep(.5,.74,cloud)*smoothstep(.04,.27,d.y));

     for(int i=0;i<2;i++){
       vec2 q=d.xz*(5.+float(i)*4.);
       float ridge=.025+.14*noise(q)+.038*noise(q*4.)-float(i)*.07;
       col=mix(col,horizon*(.74-float(i)*.18)+vec3(.01,.02,.055),1.-smoothstep(ridge,ridge+.003,d.y));
     }
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`,
    }),
  );
  sky.renderOrder = -100;
  scene.add(sky, sun, sun.target, ambient);
  const night = new THREE.Color(0x364164),
    day = new THREE.Color(0xffe6c6),
    sunset = new THREE.Color(0xff9871);
  const warm = new THREE.Color(0xffb066),
    white = new THREE.Color(0xfff4db);
  return (camera: THREE.Camera, minutes: number) => {
    sky.position.copy(camera.position);
    const angle = ((Math.min(minutes, 1320) - 360) * Math.PI) / 840;
    const elevation = Math.sin(angle);
    const light = THREE.MathUtils.smoothstep(elevation, -0.21, 0.38);
    const dusk = 1 - THREE.MathUtils.smoothstep(Math.abs(elevation), 0, 0.41);
    uniforms.daylight.value = light;
    uniforms.dusk.value = dusk;
    uniforms.time.value = minutes;
    uniforms.horizon.value
      .copy(night)
      .lerp(day, light)
      .lerp(sunset, dusk * 0.8);
    uniforms.lightDir.value.set(-Math.cos(angle), elevation, -0.36).normalize();
    // Keep the shadow camera close to the visible street, snapping to avoid subpixel drift.
    const grid = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.x;
    sun.target.position.set(
      Math.round(camera.position.x / grid) * grid,
      0,
      Math.round(camera.position.z / grid) * grid,
    );
    sun.position.copy(uniforms.lightDir.value).multiplyScalar(34).add(sun.target.position);
    sun.position.y = Math.max(3, sun.position.y);
    sun.color.copy(warm).lerp(white, Math.max(0, elevation));
    sun.intensity = 2.3 * light;
    ambient.intensity = 0.52 + 0.69 * light;
    ambient.color.setRGB(0.48 + 0.52 * light, 0.59 + 0.36 * light, 1 - 0.08 * light);
  };
}
