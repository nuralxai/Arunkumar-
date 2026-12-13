import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const BLUE = 0x1f5bff, SAND = 0xffb400, DARK = 0x3db8f5, PINK = 0xff2e74, CYAN = 0x00e5ff, SKY = 0x87ceeb;

function setup(renderer){
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .85;
  for (const [color, power, x, y, z] of [[BLUE,6,-4,2,3],[SAND,2.5,4,1,2],[BLUE,4,2,-2,-4]]) {
    const l = new THREE.DirectionalLight(color, power); l.position.set(x,y,z); scene.add(l);
  }
  return scene;
}
const gloss = (color, extra={}) => new THREE.MeshPhysicalMaterial({ color, metalness:.6, roughness:.22, clearcoat:1, ...extra });
const blue = gloss(BLUE), sand = gloss(SAND, { metalness:.35 }), dark = gloss(DARK, { metalness:.85 });
const mesh = (geo, mat, x=0, y=0, z=0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); return m; };
const ball = (r, mat, p) => mesh(new THREE.SphereGeometry(r,32,24), mat, p.x, p.y, p.z);
const rod = (a, b, r, mat) => {
  const d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),12), mat);
  m.position.copy(a).addScaledVector(d,.5);
  m.quaternion.setFromUnitVectors(V(0,1,0), d.normalize());
  return m;
};
const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };

const models = {
  // ReAInmaker: a twisting ribbon knot around a glowing core (momentum)
  ribbon(){
    const N = 420, M = 40, pos = [], idx = [];
    const path = t => { const a = t*Math.PI*2, r = 1.05 + .42*Math.cos(3*a); return V(r*Math.cos(2*a), r*Math.sin(2*a), .55*Math.sin(3*a)); };
    const curve = new THREE.CatmullRomCurve3(Array.from({length:200},(_,i)=>path(i/200)), true);
    const f = curve.computeFrenetFrames(N, true);
    for (let i=0;i<=N;i++){
      const t = i/N, p = curve.getPointAt(t % 1), twist = t*Math.PI*4;
      for (let j=0;j<=M;j++){
        const a = j/M*Math.PI*2, x = Math.cos(a)*.3, y = Math.sin(a)*.075;
        const u = x*Math.cos(twist) - y*Math.sin(twist), v = x*Math.sin(twist) + y*Math.cos(twist);
        const q = p.clone().addScaledVector(f.normals[i],u).addScaledVector(f.binormals[i],v);
        pos.push(q.x,q.y,q.z);
      }
    }
    for (let i=0;i<N;i++) for (let j=0;j<M;j++){ const a = i*(M+1)+j, b = a+M+1; idx.push(a,b,a+1, b,b+1,a+1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(idx); geo.computeVertexNormals();
    const knot = mesh(geo, gloss(CYAN,{ metalness:.75, roughness:.16, iridescence:.6, side:THREE.DoubleSide }));
    return group(knot, ball(.34, gloss(SAND,{ emissive:SAND, emissiveIntensity:.35 }), V()));
  },
  // Alam Capital: a cut blue stone held inside three interlocking rings (lasting value)
  gyro(){
    const stone = mesh(new THREE.OctahedronGeometry(.68,0), gloss(BLUE,{ flatShading:true, metalness:.8, roughness:.12 }));
    stone.scale.y = 1.3;
    const ring = (r, mat, x, y) => { const m = mesh(new THREE.TorusGeometry(r,.07,24,128), mat); m.rotation.set(x,y,0); return m; };
    const gold = gloss(SAND,{ metalness:.9, roughness:.16 });
    return group(stone, ring(1.05, gold, 1.25, 0), ring(1.3, gloss(CYAN), .35, .75), ring(1.55, gold, -.55, -.5));
  },
  // Closing flower: three rings of cupped amethyst petals around a golden heart
  flower(){
    const petal = (len, wid, lift, mat) => {
      const U = 24, V_ = 16, pos = [], idx = [];
      for (let i=0;i<=U;i++){
        const u = i/U, w = wid*Math.pow(Math.sin(Math.PI*Math.min(.98, .06+u*.94)), .8);
        for (let j=0;j<=V_;j++){
          const v = j/V_*2-1;
          pos.push(v*w, lift*u*u + .22*v*v*w, u*len);
        }
      }
      for (let i=0;i<U;i++) for (let j=0;j<V_;j++){ const a = i*(V_+1)+j, b = a+V_+1; idx.push(a,b,a+1, b,b+1,a+1); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
      geo.setIndex(idx); geo.computeVertexNormals();
      return mesh(geo, mat);
    };
    const petalMat = c => gloss(c, { metalness:.25, roughness:.35, side:THREE.DoubleSide });
    const g = group();
    [[9,1.6,.42,.35,0x5b1e9e,0],[8,1.2,.34,.7,0x7b3fbf,.35],[6,.8,.26,.75,0xb388eb,.1]].forEach(([n,len,wid,lift,color,off], layer) => {
      const mat = petalMat(color);
      for (let k=0;k<n;k++){ const p = petal(len, wid, lift, mat); p.rotation.y = off + k/n*Math.PI*2; p.position.y = layer*.08; g.add(p); }
    });
    const gold = gloss(0xffc53d, { metalness:.8, emissive:0x553300 });
    g.add(ball(.2, gold, V(0,.25,0)));
    for (let k=0;k<12;k++){ const a = k/12*Math.PI*2; g.add(ball(.075, gold, V(Math.cos(a)*.27, .3, Math.sin(a)*.27))); }
    return g;
  },
  network(){
    const top = V(0,1,0), mid = [V(-.9,0,.3), V(.9,0,.3), V(0,0,-.8)];
    const g = group(ball(.34, blue, top));
    mid.forEach(p => { const c = p.clone().multiplyScalar(1.4); c.y = -1; g.add(rod(top,p,.05,dark), ball(.24, sand, p), rod(p,c,.04,dark), ball(.16, blue, c)); });
    return g;
  },
  chart(){
    const g = group(mesh(new THREE.BoxGeometry(2.4,.1,1), dark, 0, -1, 0));
    [.5,.95,1.35,1.95].forEach((h,i) => g.add(mesh(new THREE.BoxGeometry(.38,h,.6), i===3 ? blue : sand, -.82+i*.55, -.95+h/2, 0)));
    return g;
  },
  gem(){
    const core = mesh(new THREE.IcosahedronGeometry(.85,0), gloss(BLUE,{ flatShading:true }));
    const ring = mesh(new THREE.TorusGeometry(1.3,.05,16,80), sand); ring.rotation.x = 1.25;
    return group(core, ring);
  },
  servers(){
    const g = group();
    [-.65,0,.65].forEach((y,i) => {
      g.add(mesh(new THREE.BoxGeometry(1.5,.45,1.1), i===1 ? sand : dark, 0, y, 0));
      for (let k=0;k<3;k++) g.add(ball(.065, blue, V(-.45+k*.22, y, .57)));
    });
    return g;
  }
};


const c = document.getElementById('art');
const r = new THREE.WebGLRenderer({ canvas:c, antialias:true, alpha:true });
r.setPixelRatio(Math.min(devicePixelRatio,2));
const scene = setup(r), cam = new THREE.PerspectiveCamera(36,1,.1,50);
cam.position.set(0,1.2,5.4); cam.lookAt(0,0,0);
const m = group(models[c.dataset.shape]()); scene.add(m);
function draw(t){
  const w = c.clientWidth, h = c.clientHeight;
  r.setSize(w,h,false); cam.aspect = w/h; cam.updateProjectionMatrix();
  m.rotation.y = still ? .5 : t*.5;
  r.render(scene, cam);
}
if (still) { draw(0); addEventListener('resize', () => draw(0)); }
else r.setAnimationLoop(ms => draw(ms/1000));
