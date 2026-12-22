import * as THREE from 'three';
import { nightness } from './glow';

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
   float fbm(vec2 p){
     return .52*noise(p)+.27*noise(p*2.3)+.14*noise(p*5.1)+.07*noise(p*11.3);
   }
   void main(){
     vec3 d=normalize(vDir);
     vec3 top=mix(vec3(.006,.009,.05),vec3(.045,.27,.78),daylight);
     top=mix(top,vec3(.09,.08,.3),dusk*.7);
     vec3 col=mix(horizon,top,smoothstep(-.05,.73,d.y));
     float glow=max(0.,dot(d,lightDir));
     col+=vec3(1.,.72,.34)*(pow(glow,18.)*.56+smoothstep(.998,.9986,glow)*2.)*daylight;
     col+=smoothstep(.9992,.9995,dot(d,normalize(vec3(.5,.4,-.54))))*vec3(.8,.87,1.)*(1.-daylight);
     // Stars: one jittered point per cell of the dome, fading in after dusk.
     vec2 sp=vec2(atan(d.z,d.x)*60.,d.y*90.);
     vec2 cell=floor(sp);
     vec2 offset=fract(sp)-.5-(vec2(hash(cell),hash(cell+17.))-.5)*.7;
     float star=step(.93,hash(cell+41.))*smoothstep(.14,.0,length(offset));
     col+=vec3(.75,.82,1.)*star*(1.-daylight)*smoothstep(.05,.3,d.y);
     vec2 p=d.xz/(max(d.y,0.)+.1)*2.6+vec2(time*.013,0.);
     float cloud=fbm(p);
     float lit=clamp((cloud-fbm(p+lightDir.xz*.22))*2.6+.55,0.,1.);
     vec3 shadeCloud=mix(vec3(.025,.03,.075),vec3(.62,.7,.86),daylight);
     vec3 sunCloud=mix(vec3(.08,.095,.18),vec3(1.12,1.03,.92),daylight);
     shadeCloud=mix(shadeCloud,vec3(.5,.24,.36),dusk*.75);
     sunCloud=mix(sunCloud,vec3(1.2,.6,.32),dusk*.85);
     float cover=smoothstep(.49,.71,cloud)*smoothstep(.02,.22,d.y);
     col=mix(col,mix(shadeCloud,sunCloud,lit),cover*.94);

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
    day = new THREE.Color(0xbcd3ea),
    sunset = new THREE.Color(0xf2936f);
  const warm = new THREE.Color(0xffb066),
    white = new THREE.Color(0xfff4db);
  return (camera: THREE.Camera, minutes: number) => {
    sky.position.copy(camera.position);
    const angle = ((Math.min(minutes, 1320) - 360) * Math.PI) / 840;
    const elevation = Math.sin(angle);
    const light = THREE.MathUtils.smoothstep(elevation, -0.21, 0.38);
    const dusk = 1 - THREE.MathUtils.smoothstep(Math.abs(elevation), 0, 0.41);
    uniforms.daylight.value = light;
    nightness.value = 1 - light;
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
    sun.intensity = 2.45 * light;
    ambient.intensity = 0.55 + 0.52 * light;
    ambient.groundColor.setRGB(0.2 + 0.5 * light, 0.18 + 0.36 * light, 0.24 + 0.2 * light);
    ambient.color.setRGB(0.48 + 0.52 * light, 0.59 + 0.36 * light, 1 - 0.08 * light);
  };
}
