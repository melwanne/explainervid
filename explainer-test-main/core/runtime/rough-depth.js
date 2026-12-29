/* Flat drawings standing in real 3D space, like a pop-up book, so the camera can fly past them. For one or two big moments of a short.
 * One unit is about a pixel. The ground is at height 0 and up is positive; the far end is at -z and the camera comes from +z.
 *   const set=diorama(add=>{add.card(...);add.floor(...);add.dust(...);});
 *   export function draw(c,p){const u=p.t/p.length;set(c,p,{state:t=>({t,...}),...flight(u,[[0,{eye:[0,200,2000],look:[0,400,0],roll:0}],[1,{...}]]),shake:0});}
 * It needs Three.js, which only the scenes that import this file load. */
import * as THREE from '../../node_modules/three/build/three.module.js';
import {redrawn} from './rough-brush.js';
let gl=null;
// Colours pass through untouched, so see-through paint mixes exactly as it does on a flat canvas (otherwise a glow darkens what is under it)
THREE.ColorManagement.enabled=false;
const sheet=(w,h)=>{const cv=document.createElement('canvas');cv.width=Math.round(w);cv.height=Math.round(h);return cv;};
const paper=cv=>{const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.NoColorSpace;tex.premultiplyAlpha=true;tex.anisotropy=16;return tex;};
// Everything counts as see-through: Three.js draws solid things first, which would put the ground behind the hills
// The sheets already have their see-through amount worked in, so it must not be applied again
const flat=map=>new THREE.MeshBasicMaterial({map,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthTest:false,depthWrite:false});
const rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};

/** The camera between marks [share of the shot, {eye:[x,height,depth], look:[x,height,depth], roll}], on a smooth curve that never stops at a mark. */
export function flight(u,marks) {
  const all=marks.map(([at,m])=>[at,[...m.eye,...m.look,m.roll??0]]),n=all.length;let i=0;while(i<n-2&&u>all[i+1][0]) i++;
  const [a,p]=all[i],[b,q]=all[i+1],m=b-a,v=Math.min(1,Math.max(0,(u-a)/m)),v2=v*v,v3=v2*v,P=all[i-1],N=all[i+2];
  const r=p.map((x,j)=>(2*v3-3*v2+1)*x+(v3-2*v2+v)*m*(P?(q[j]-P[1][j])/(b-P[0]):0)+(3*v2-2*v3)*q[j]+(v3-v2)*m*(N?(N[1][j]-x)/(N[0]-a):0));
  return {eye:r.slice(0,3),look:r.slice(3,6),roll:r[6]};
}

/** Build the set once, then call the result for every frame. Drawings change `rate` times a second; the camera moves on every frame.
 * add.card(w,h,z,paint,{q,x,y,under,live}): paint(c,state) has 0,0 at the middle of the foot, with up negative. `live` cards are repainted, others are painted once
 *   without a state. q is the sharpness: about how many times larger than its own size the camera will show it. y may be a function of the state.
 *   under is extra room below the foot, for dust and shadows that would be cut off there.
 * add.floor(size,paint,{q,z}): paint(c) sees the ground from above, 0,0 being x 0, depth 0, and down the page coming towards us.
 *   Skies and anything else that reaches below the ground stand beyond its far edge (depth z-size/2), or they cover it.
 * add.dust(n,colours,{wide,high,from,to}): specks that drift up. */
export function diorama(make,{fov=60,rate=12}={}) {
  let set=null;
  const build=()=>{
    const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(fov,1,5,20000),cards=[],specks=[];
    make({
      card(w,h,z,paint,{q=1,x=0,y=0,under=0,live=false}={}) {
        const cv=sheet(w*q,(h+under)*q),tex=paper(cv),mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h+under),flat(tex)),c=cv.getContext('2d',{willReadFrequently:true});mesh.renderOrder=z;
        const card={live,paint(s){mesh.position.set(x,(typeof y==='function'?y(s):y)+(h-under)/2,z);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(q,0,0,q,cv.width/2,h*q);c.save();paint(c,s);c.restore();tex.needsUpdate=true;}};
        scene.add(mesh);cards.push(card);
      },
      floor(size,paint,{q=.5,z=0}={}) {
        const cv=sheet(size*q,size*q),c=cv.getContext('2d',{willReadFrequently:true});c.setTransform(q,0,0,q,cv.width/2,cv.height/2-z*q);redrawn(0,()=>paint(c));
        const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size),flat(paper(cv)));mesh.rotation.x=-Math.PI/2;mesh.position.z=z;mesh.renderOrder=z-size/2;scene.add(mesh);
      },
      dust(n,cols,{wide=1900,high=900,from=-300,to=2700}={}) {
        for(let i=0;i<n;i++){const mesh=new THREE.Mesh(new THREE.CircleGeometry(3+4*rnd(i),4),new THREE.MeshBasicMaterial({color:cols[i%cols.length],depthTest:false,depthWrite:false,transparent:true,opacity:.85}));mesh.renderOrder=1e5;scene.add(mesh);
          specks.push(t=>{mesh.position.set((rnd(i+1.3)-.5)*wide+40*Math.sin(t+i),(rnd(i+4.7)*high+t*(20+40*rnd(i)))%high,from+(to-from)*rnd(i+8.1));mesh.lookAt(cam.position);});}
      },
    });
    for(const k of cards) if(!k.live) redrawn(0,()=>k.paint());
    return {scene,cam,cards,specks,drawn:null};
  };
  return (c,{t,length,W,H},{state=t=>({t}),eye,look,roll=0,shake=0})=>{
    set??=build();const {scene,cam,cards,specks}=set,q=Math.floor(t*rate+.001)/rate,key=`${q}|${length}`;
    if(set.drawn!==key){set.drawn=key;const s=state(q);redrawn(Math.floor(q*4+.01)%3,()=>{for(const k of cards) if(k.live) k.paint(s);});}
    if(!gl){gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setPixelRatio(1);gl.outputColorSpace=THREE.LinearSRGBColorSpace;}
    if(gl.domElement.width!==W||gl.domElement.height!==H) gl.setSize(W,H,false);
    const m=Math.floor(t*30+.01)%2?shake:-shake;cam.aspect=W/H;cam.updateProjectionMatrix();
    cam.position.set(eye[0]+m,eye[1]+.8*m,eye[2]);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(look[0]+m,look[1],look[2]);specks.forEach(f=>f(t));
    gl.render(scene,cam);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage(gl.domElement,0,0,W,H);c.restore();
  };
}
