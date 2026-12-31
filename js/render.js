// Rendering: baked + live light mixing, and the camera "film" pipeline.
import * as THREE from 'three';
import { view, phone } from './phone.js';
export const LAMP = new THREE.Vector3(0, 2.47, -.36), HALL = new THREE.Vector3(-3.05, 2.45, -.3), MOON = new THREE.Vector3(-1, -.66, -.06).normalize();
const lin = (r, g, b) => new THREE.Vector3(r, g, b);
export const U = {                                   // shared by every patched material
  lmN: { value: null }, lmL: { value: null }, lmH: { value: null }, lmD: { value: null }, lmS: { value: new THREE.Vector4(1, 1, 1, 1) }, dS: { value: lin(1, 1, 1) },
  uLamp: { value: 0 }, uHall: { value: 0 }, uMoon: { value: 1 }, uSO: { value: .1 },
  cLamp: { value: lin(1, .9, .74) }, cHall: { value: lin(1, .7, .4) }, cMoon: { value: lin(.55, .72, 1).multiplyScalar(1) },
  pLamp: { value: LAMP }, pHall: { value: HALL }, dMoon: { value: MOON }, uBlob: { value: new THREE.Vector4(0, -9, 0, 0) }, uBlobN: { value: lin(0, 1, 0) },
  uTor: { value: new THREE.Vector4(0, 1, 0, 0) }, uTorD: { value: lin(0, -1, 0) }
};
const PARS = `
uniform sampler2D lmN,lmL,lmH,lmD; uniform vec4 lmS; uniform vec3 dS,cLamp,cHall,cMoon,pLamp,pHall,dMoon,uBlobN; uniform float uLamp,uHall,uMoon,uSO; uniform vec4 uBlob,uTor; uniform vec3 uTorD; varying vec3 vWP;
float cone(vec3 l){ float c=dot(-l,uTorD); return smoothstep(.945,.985,c)*(.55+.45*smoothstep(.985,.999,c))+.05*smoothstep(.8,.95,c); }`;
const SETUP = `
vec3 geometryPosition=-vViewPosition; vec3 geometryNormal=normal; vec3 geometryViewDir=normalize(vViewPosition); vec3 geometryClearcoatNormal=vec3(0.);
IncidentLight directLight; directLight.visible=true; float shFocus=1.,shLamp=1.,shHall=1.,shTor=1.;
#if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS > 2
 if(receiveShadow){ SpotLightShadow s0=spotLightShadows[0]; shLamp=getShadow(spotShadowMap[0],s0.shadowMapSize,s0.shadowIntensity,s0.shadowBias,s0.shadowRadius,vSpotLightCoord[0]);
 SpotLightShadow s1=spotLightShadows[1]; shHall=getShadow(spotShadowMap[1],s1.shadowMapSize,s1.shadowIntensity,s1.shadowBias,s1.shadowRadius,vSpotLightCoord[1]);
 SpotLightShadow s2=spotLightShadows[2]; shFocus=getShadow(spotShadowMap[2],s2.shadowMapSize,s2.shadowIntensity,s2.shadowBias,s2.shadowRadius,vSpotLightCoord[2]);
 #if NUM_SPOT_LIGHT_SHADOWS > 3
 if(uTor.w>0.){ SpotLightShadow s3=spotLightShadows[3]; shTor=getShadow(spotShadowMap[3],s3.shadowMapSize,s3.shadowIntensity,s3.shadowBias,s3.shadowRadius,vSpotLightCoord[3]); }
 #endif
 }
#endif
vec3 gN=nonPerturbedNormal; vec3 Lv;`;
const STATIC = SETUP + `
vec3 D=texture2D(lmD,vLM).rgb; D=D*D*dS;
float bl=1.; { vec3 q=vWP-uBlob.xyz; float h=dot(q,uBlobN); vec3 f=q-h*uBlobN; bl=1.-uBlob.w*exp(-dot(f,f)/8e-5)*exp(-abs(h)/.006); }
#define LIT(P,E) { Lv=normalize((viewMatrix*vec4(P,0.)).xyz); directLight.direction=Lv; directLight.color=(E)/max(dot(gN,Lv),.22); RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); }
LIT(pLamp-vWP, cLamp*D.r*uLamp*shLamp*shFocus) LIT(-dMoon, cMoon*D.g*uMoon*mix(shFocus,1.,uLamp)) LIT(pHall-vWP, cHall*D.b*uHall*shHall)
if(uTor.w>0.){ vec3 q=uTor.xyz-vWP; float d2=dot(q,q); q/=sqrt(d2); directLight.direction=normalize((viewMatrix*vec4(q,0.)).xyz); directLight.color=vec3(1.,.94,.8)*uTor.w*cone(q)/(d2+.05)*shTor*shFocus; RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); }
vec3 iN=texture2D(lmN,vLM).rgb, iL=texture2D(lmL,vLM).rgb; iN*=iN*lmS.x; iL*=iL*lmS.y; float iH=texture2D(lmH,vLM).r; iH*=iH*lmS.z;
vec3 irradiance=((iN*1.7+vec3(.0075,.0105,.0165)*(1.-uLamp))*uMoon+iL*uLamp+cHall*iH*uHall+iL*uTor.w*.02)*bl; vec3 iblIrradiance=vec3(0.); vec3 radiance=vec3(0.); vec3 clearcoatRadiance=vec3(0.);`;
const SMAPS = `
#ifdef USE_ENVMAP
 radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*mix(clamp(dot(irradiance,vec3(.33))/uSO,0.,1.3),1.,smoothstep(.5,.9,metalness));
#endif`;
const DYN = SETUP + `
#ifdef SKIN
#define SOFT { float nl=dot(geometryNormal,directLight.direction); reflectedLight.directDiffuse+=directLight.color*BRDF_Lambert(material.diffuseColor)*vec3(.26,.1,.06)*max(0.,max(0.,(nl+.45)/1.45)-max(nl,0.)); }
#else
#define SOFT
#endif
#define DL(Q,C,V) { vec3 r=Q-vWP; float d2=dot(r,r); vec3 n=r/sqrt(d2); directLight.direction=normalize((viewMatrix*vec4(n,0.)).xyz); directLight.color=C*max(n.y,0.)/d2*(V); RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); SOFT }
DL(pLamp,cLamp*19.7,uLamp*uVis.x*shLamp*mix(1.,shFocus,uSelf)) DL(pHall,cHall*9.5,uHall*uVis.z*shHall)
directLight.direction=normalize((viewMatrix*vec4(-dMoon,0.)).xyz); directLight.color=cMoon*2.2*uMoon*uVis.y*mix(1.,shFocus,uSelf*(1.-uLamp)); RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
{ vec3 r=vec3(1.755,.3,1.74)-vWP; float d2=dot(r,r)+.004; directLight.direction=normalize((viewMatrix*vec4(r,0.)).xyz); directLight.color=vec3(1.,.5,.16)*.036/d2*(1.-uLamp); RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); }
if(uTor.w>0.){ vec3 q=uTor.xyz-vWP; float d2=dot(q,q); q/=sqrt(d2); directLight.direction=normalize((viewMatrix*vec4(q,0.)).xyz); directLight.color=vec3(1.,.94,.8)*uTor.w*cone(q)/(d2+.05)*shTor; RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); }
vec3 irradiance=uTor.w*vec3(.03,.028,.024)+vec3(.6,.72,1.)*.055*uVis.w*uMoon*(1.-uLamp)*(.65+.35*inverseTransformDirection(normal,viewMatrix).y); vec3 iblIrradiance=vec3(0.); vec3 radiance=vec3(0.); vec3 clearcoatRadiance=vec3(0.);`;
const DMAPS = `
#ifdef USE_ENVMAP
 iblIrradiance+=getIBLIrradiance(geometryNormal)*uVis.w; radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*uVis.w;
#endif
#ifdef RIM
 irradiance+=vec3(.5,.66,1.)*RIM*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),2.5);
#endif`;
// fine surface detail, computed in the shader: shell pits, skin pores, woven cloth, leather grain
const DETAIL = `
float hs(vec3 p){ p=fract(p*.3183+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 p=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(p),hs(p+vec3(1,0,0)),f.x),mix(hs(p+vec3(0,1,0)),hs(p+vec3(1,1,0)),f.x),f.y),mix(mix(hs(p+vec3(0,0,1)),hs(p+vec3(1,0,1)),f.x),mix(hs(p+vec3(0,1,1)),hs(p+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 bumpN(vec3 n,float h){ vec3 a=dFdx(-vViewPosition), b=dFdy(-vViewPosition), r1=cross(b,n), r2=cross(n,a); float d=dot(a,r1); d*=(float(gl_FrontFacing)*2.-1.); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*n-g); }`;
const KIND = {
  chitin: `{ float a=vn(vOP*2600.), b=vn(vOP*900.), f=1.-smoothstep(.25,1.1,length(fwidth(vOP*2600.))); normal=bumpN(normal,(a*.000028*f+b*.00006)); roughnessFactor=clamp(roughnessFactor+(b-.45)*.22+(1.-f)*.04,.12,1.); diffuseColor.rgb*=.82+.36*b; }`,
  skin: `{ vec3 q=vOP*vec3(900.); float f=1.-smoothstep(.3,1.2,length(fwidth(q))); normal=bumpN(normal,(vn(q)*.0001+vn(q*.31)*.00016)*f); diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.82)*(.95+.1*vn(vOP*70.)); roughnessFactor*=.85+.3*vn(q*.31); }`,
  cloth: `{ vec2 q=vMapUv*vec2(1500.); float f=1.-smoothstep(.2,.6,length(fwidth(q))); vec2 c=fract(vec2(q.x+floor(q.y)*.25,q.y))-.5; float h=(1.-4.*c.x*c.x)*(1.-3.*c.y*c.y); normal=bumpN(normal,h*.0002*f); diffuseColor.rgb*=mix(1.,.72+.42*h,f*.8)*(.94+.12*vn(vOP*160.)); }`,
  person: `{ float hy=vOP.y, hx=abs(vOP.x); if(hy<.1){ vec3 q=vOP*520.; float f=1.-smoothstep(.3,1.2,length(fwidth(q))), a=abs(vn(q)-.5)*2.; normal=bumpN(normal,(a*.0003+vn(q*.2)*.0004)*f); diffuseColor.rgb*=.9+.2*vn(q*.6); roughnessFactor=clamp(roughnessFactor*(.7+.4*vn(vOP*90.)),.25,1.); } else { vec3 an=abs(cross(dFdx(vOP),dFdy(vOP))); vec2 p=(an.z>an.x?vOP.xy:vOP.zy)*vec2(1100.); float f=(1.-smoothstep(.2,.6,length(fwidth(p))))*step(hx,.62); vec2 c=fract(vec2(p.x+floor(p.y)*.25,p.y))-.5; float h=(1.-4.*c.x*c.x)*(1.-3.*c.y*c.y); normal=bumpN(normal,h*.0002*f); diffuseColor.rgb*=mix(1.,.76+.36*h,f*.8)*(.95+.1*vn(vOP*160.)); } }`,
  leather: `{ vec3 q=vOP*520.; float f=1.-smoothstep(.3,1.2,length(fwidth(q))), a=abs(vn(q)-.5)*2.; normal=bumpN(normal,(a*.0003+vn(q*.2)*.0005)*f); roughnessFactor=clamp(roughnessFactor*(.75+.5*vn(vOP*90.)),.2,1.); }`
};
const envs = [];
// kind: 'static' uses the baked maps; 'dyn' is lit live, with vis = (lamp, moon, hall, ambient)
export function patch(m, kind, vis, self = 0, rim = 0, det = '') {
  if (m.userData.patched) return m; m.userData.patched = 1; envs.push(m);
  const st = kind === 'static';
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); if (!st) { s.uniforms.uVis = { value: vis }; s.uniforms.uSelf = { value: self }; }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + (st ? 'attribute vec2 uv1; varying vec2 vLM;' : 'varying vec3 vOP;'))
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       q=instanceMatrix*q;
      #endif
      vWP=(modelMatrix*q).xyz; }` + (st ? ' vLM=uv1;' : ' vOP=position;'));
    if (!st) s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', '#include <shadowmap_vertex>\n#if NUM_SPOT_LIGHT_COORDS > 0\n vSpotLightCoord[0]+=spotLightMatrix[0]*vec4(shadowWorldNormal*.014,0.);\n#endif');
    let env = THREE.ShaderChunk.envmap_physical_pars_fragment;
    if (st) env = env.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
      { vec3 bmx=vec3(2.1,2.55,1.8), bmn=vec3(-2.1,0.,-1.8), rr=reflectVec+1e-5; vec3 a=(bmx-vWP)/rr, b=(bmn-vWP)/rr; vec3 f=max(a,b); float t=max(min(min(f.x,f.y),f.z),0.); reflectVec=normalize(vWP+reflectVec*t-vec3(0.,.8,-.6)); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + PARS + (st ? 'varying vec2 vLM;' : `varying vec3 vOP; uniform vec4 uVis; uniform float uSelf;\n${rim ? '#define RIM ' + rim.toFixed(3) : ''}\n${det === 'skin' ? '#define SKIN' : ''}\n`) + (det ? DETAIL : ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (KIND[det] || ''))
      .replace('#include <envmap_physical_pars_fragment>', env).replace('#include <lights_fragment_begin>', st ? STATIC : DYN).replace('#include <lights_fragment_maps>', st ? SMAPS : DMAPS).replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb=min(max(gl_FragColor.rgb,vec3(0.)),vec3(60.)); if(!(gl_FragColor.r+gl_FragColor.g+gl_FragColor.b>=0.)) gl_FragColor.rgb=vec3(.02);');
  };
  m.customProgramCacheKey = () => kind + rim + det; return m;
}
export const forgetMat = m => { const i = envs.indexOf(m); if (i >= 0) envs.splice(i, 1); };
export function setEnv(tex, k, list = envs) { for (const m of list) { if (!m.envMap !== !tex) m.needsUpdate = true; m.envMap = tex; m.envMapIntensity = k; } }
export function bakeEnv(renderer, scene) {            // photograph the room, dark and lit, for reflections
  const pm = new THREE.PMREMGenerator(renderer), out = [];
  for (const on of [0, 1]) {
    U.uLamp.value = on; const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), c = new THREE.CubeCamera(.01, 12, rt);
    c.position.set(0, .8, -.6); scene.add(c); c.update(renderer, scene); scene.remove(c); out.push(pm.fromCubemap(rt.texture).texture); rt.dispose();
  }
  U.uLamp.value = 0; return out;
}
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Film {
  constructor(r, cam) {
    this.r = r; this.cam = cam; this.scale = phone ? Math.min(devicePixelRatio, 1.25) : Math.min(1, 1280 / innerWidth); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); this.c = new THREE.Camera();
    const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false });
    const V2 = () => new THREE.Vector2(), V3 = () => new THREE.Vector3();
    this.vol = M(`varying vec2 v; uniform sampler2D d; uniform mat4 ipv; uniform vec3 cp,md,ph; uniform float t,moon,hall,lamp; uniform vec4 tp; uniform vec3 td;
      float h(vec2 p){ return fract(52.98*fract(dot(p,vec2(.0671,.00584)))); }
      void main(){ vec4 w=ipv*vec4(v*2.-1.,texture2D(d,v).r*2.-1.,1.); vec3 e=w.xyz/w.w, r=e-cp; float L=min(length(r),5.); r=normalize(r); vec3 a=vec3(0.); float s=L/14., x=h(gl_FragCoord.xy+mod(t*60.,64.)*5.6)*s;
      float gm=.35+1.8*pow(max(dot(r,-md),0.),6.);
      for(int i=0;i<14;i++){ vec3 p=cp+r*x; x+=s; if(p.x<2.1&&p.x>-2.1){ vec3 q=p-md*((p.x-2.1)/md.x); float k=smoothstep(-1.02,-.97,q.z)*smoothstep(.02,-.03,q.z)*smoothstep(1.1,1.16,q.y)*smoothstep(2.05,2.,q.y)*smoothstep(.0,.05,abs(q.z+.5))*smoothstep(0.,.05,abs(q.y-1.612)); a+=vec3(.5,.68,1.)*k*gm*moon*.028*s;
        vec3 g=p-ph; vec3 z=ph+g*((-2.1-ph.x)/g.x); float o=smoothstep(.12,.06,z.z)*smoothstep(-.74,-.68,z.z)*smoothstep(2.06,1.95,z.y); a+=vec3(1.,.66,.36)*o*hall*.16*s/(.4+dot(g,g)); }
        a+=vec3(1.,.9,.74)*lamp*.0025*s; if(tp.w>0.){ vec3 b=p-tp.xyz; float e2=dot(b,b); a+=vec3(1.,.94,.8)*smoothstep(.945,.99,dot(b,td)/sqrt(e2))*tp.w*.0032*s/(e2+.06); } } gl_FragColor=vec4(a,1.); }`, { d: null, ipv: new THREE.Matrix4, cp: V3(), md: MOON, ph: HALL, t: 0, moon: 1, hall: 0, lamp: 0, tp: U.uTor.value, td: U.uTorD.value });
    this.dof = M(`varying vec2 v; uniform sampler2D c,d,vo; uniform vec2 px; uniform float n,f,fd,A,t;
      float z(vec2 u){ float k=texture2D(d,u).r*2.-1.; return 2.*n*f/(f+n-k*(f-n)); }
      float coc(float q){ return clamp(A*(q-fd)/q,-13.,13.); }
      void main(){ float z0=z(v),c0=abs(coc(z0)); vec3 s=texture2D(c,v).rgb; float w=1.; float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
      for(int i=1;i<20;i++){ float r=sqrt(float(i)/20.)*13.; a+=2.39996; vec2 u=v+vec2(cos(a),sin(a))*r*px; float zi=z(u), ci=abs(coc(zi)); if(zi>z0) ci=min(ci,c0*1.6); float k=smoothstep(r-1.5,r+1.,ci); s+=min(texture2D(c,u).rgb,vec3(14.))*k; w+=k; }
      gl_FragColor=vec4(s/w,max(c0,(w-1.)*.55)); }`, { c: null, d: null, vo: null, px: V2(), n: 0, f: 1, fd: .1, A: 6, t: 0 });
    this.dn = M(`varying vec2 v; uniform sampler2D c; uniform vec2 px; void main(){ vec3 s=texture2D(c,v).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); s+=texture2D(c,v+o*px).rgb; } gl_FragColor=vec4(min(s/8.,vec3(40.)),1.); }`, { c: null, px: V2() });
    this.up = M(`varying vec2 v; uniform sampler2D c,b; uniform vec2 px; void main(){ vec3 s=vec3(0.); for(int x=-1;x<2;x++) for(int y=-1;y<2;y++) s+=texture2D(c,v+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.; gl_FragColor=vec4(mix(texture2D(b,v).rgb,s,.6),1.); }`, { c: null, b: null, px: V2() });
    this.fin = M(`varying vec2 v; uniform sampler2D c,b,hf,vo; uniform vec2 px; uniform float t,ex,ca,dg,sat; vec3 pic(vec2 u){ vec4 h=texture2D(hf,u); return mix(texture2D(c,u).rgb,h.rgb,smoothstep(.7,2.4,h.a)); }
      vec3 agx(vec3 x){ const mat3 i=mat3(.856627,.137319,.111898,.0951212,.761242,.0767994,.0482516,.101439,.811302); const mat3 o=mat3(1.1271006,-.1413298,-.1413298,-.1106066,1.1578237,-.1106066,-.0164939,-.0164939,1.2519364);
        x=i*x; x=clamp((log2(max(x,1e-10))+12.47393)/16.5,0.,1.); vec3 a=x*x,b=a*a; x=15.5*b*a-40.14*b*x+31.96*b-6.868*a*x+.4298*a+.1191*x-.00232; x=pow(max(x,0.),vec3(1.22)); float l=dot(x,vec3(.2126,.7152,.0722)); x=l+1.25*(x-l); return pow(max(o*x,0.),vec3(2.2)); }
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ vec2 q=v-.5; vec2 o=q*dot(q,q)*ca; vec3 s=vec3(pic(v+o).r,pic(v).g,pic(v-o).b)+texture2D(vo,v).rgb; s=mix(s,texture2D(b,v).rgb,.09); s*=ex*(1.-.75*dot(q,q)*1.5);
      s=agx(s); float l=dot(s,vec3(.3,.6,.1)); s=mix(vec3(l),s,sat); s=mix(s,s*vec3(1.25,.45,.4),dg*smoothstep(.1,.5,dot(q,q)*1.8)); s=pow(max(s,0.),vec3(1./2.2)); s+=(h(gl_FragCoord.xy+fract(t)*91.)-.5)*.032; gl_FragColor=vec4(s,1.); }`, { c: null, b: null, hf: null, vo: null, px: V2(), t: 0, ex: 1, ca: .012, dg: 0, sat: 1 });
    this.size();
  }
  size() {
    const r = this.r, { w, h } = view; r.setPixelRatio(this.scale); r.setSize(w, h); this.cam.aspect = w / h; this.cam.fov = w < h ? 78 : 62; this.cam.updateProjectionMatrix();
    const W = Math.max(2, Math.floor(w * this.scale)), H = Math.max(2, Math.floor(h * this.scale)); this.a?.dispose(); this.a?.depthTexture?.dispose(); [this.b, this.vt, ...(this.bl || []), ...(this.bu || [])].forEach(x => x?.dispose());
    const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.a = T(W, H, { depthBuffer: true, samples: 2, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }); this.b = T(W / 2, H / 2); this.vt = T(W / 3, H / 3); this.W = W; this.H = H;
    this.bl = []; this.bu = []; for (let i = 2; i < 7; i++) { this.bl.push(T(W >> i, H >> i)); if (i < 6) this.bu.push(T(W >> i, H >> i)); }
  }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.s, this.c); }
  render(scene, o) {
    const { cam, r } = this, u = m => m.uniforms; r.setRenderTarget(this.a); r.render(scene, cam);
    const v = u(this.vol); v.d.value = this.a.depthTexture; v.ipv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); v.cp.value.copy(cam.position); v.t.value = o.t; v.moon.value = U.uMoon.value; v.hall.value = U.uHall.value; v.lamp.value = U.uLamp.value; this.pass(this.vol, this.vt);
    const d = u(this.dof); d.c.value = this.a.texture; d.d.value = this.a.depthTexture; d.vo.value = this.vt.texture; d.px.value.set(1 / this.W, 1 / this.H).multiplyScalar(this.H / 1000); d.n.value = cam.near; d.f.value = cam.far; d.fd.value = o.focus; d.A.value = o.blur; this.pass(this.dof, this.b);
    let s = this.b; for (const t of this.bl) { const k = u(this.dn); k.c.value = s.texture; k.px.value.set(1 / s.width, 1 / s.height); this.pass(this.dn, t); s = t; }
    for (let i = this.bu.length - 1; i >= 0; i--) { const k = u(this.up); k.c.value = s.texture; k.b.value = this.bl[i].texture; k.px.value.set(1 / s.width, 1 / s.height); this.pass(this.up, this.bu[i]); s = this.bu[i]; }
    const f = u(this.fin); f.c.value = this.a.texture; f.hf.value = this.b.texture; f.vo.value = this.vt.texture; f.b.value = s.texture; f.t.value = o.t; f.ex.value = o.exposure; f.dg.value = o.danger; f.sat.value = o.sat ?? 1; this.pass(this.fin, null);
  }
}
