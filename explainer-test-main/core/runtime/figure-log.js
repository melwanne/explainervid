/* Notes what the "rough brush" figures do while a frame is drawn: where each arm ends, where each closed fist is, how every limb
 * lies, and whether a face can still be seen once the picture is finished. core/scripts/story-checks.mjs reads it.
 * Nothing here draws, and nothing happens at all unless watch() is running, so the pictures and their speed stay the same. */
let log=null;
/** Runs paint(), which draws one frame on canvas, and returns what the figures noted. */
export function watch(canvas,paint) {
  if(log) throw Error('watch() is already running');
  log={canvas,arms:[],fists:[],limbs:[],faces:[]};
  try{
    paint();const {faces,...rest}=log;
    return {...rest,canvas:undefined,W:canvas.width,H:canvas.height,faces:faces.map(finish)};
  }finally{log=null;}
}
const spot=(m,x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f],size=m=>Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));
// fistOf() in rough-scene.js draws on a tiny canvas only to measure: that is no figure in the picture
const seen=c=>log&&c.canvas.width>99;

/** An arm from its shoulder. want is where its hand should be, end is how far it really came, r half the wrist. bare: the scene
 * draws the closed hand itself. */
export function noteArm(c,{who,from,want,end,r,bare=false}) {
  if(!seen(c)) return;const m=c.getTransform(),k=size(m);
  log.arms.push({who,from:spot(m,...from),want:spot(m,...want),end:spot(m,...end),r:r*k,bare});
}
/** A closed fist drawn by itself. r is about half its width, in the units x and y are in. */
export function noteFist(c,x,y,r) {if(seen(c)){const m=c.getTransform();log.fists.push({at:spot(m,x,y),r:r*size(m)});note([[x,y]],size(m));}}
/** The bones of a limb. They are kept in the figure's own units, so a moving camera doesn't count as moving, with the scale they
 * are seen at. */
export function noteLimbs(c,list) {if(seen(c)){const k=size(c.getTransform());for(const q of list) note(q,k);}}
/** Where a weapon is meant to be held. */
export function noteGrip(c,x,y,r=26) {if(seen(c)){const m=c.getTransform();log.fists.push({at:spot(m,x,y),r:r*size(m),grip:true});}}
function note(q,k) {log.limbs.push({k,q:q.map(([x,y])=>[x,y])});}

const N=7;
/** The colours under a face's grid; null outside the picture. */
function look({at}) {
  const {canvas:{width:W,height:H}}=log,xs=at.map(p=>p[0]),ys=at.map(p=>p[1]),x0=Math.max(0,Math.floor(Math.min(...xs))),y0=Math.max(0,Math.floor(Math.min(...ys))),x1=Math.min(W,Math.ceil(Math.max(...xs))+1),y1=Math.min(H,Math.ceil(Math.max(...ys))+1);
  if(x1<=x0||y1<=y0) return at.map(()=>null);
  const g=log.canvas.getContext('2d'),{data}=g.getImageData(x0,y0,x1-x0,y1-y0);
  return at.map(([x,y])=>{const X=Math.floor(x),Y=Math.floor(y);if(X<x0||Y<y0||X>=x1||Y>=y1) return null;const i=((Y-y0)*(x1-x0)+X-x0)*4;return [data[i],data[i+1],data[i+2]];});
}
/** Call it where a face is about to be drawn, with the box [x0,y0,x1,y1] from brow to mouth, and call what it returns once the face
 * is done. pose is where the scene put the head. Silhouettes and measuring drawings have no face. */
export function noteFace(c,who,[x0,y0,x1,y1],pose) {
  if(!seen(c)) return ()=>{};
  const m=c.getTransform();note(pose,Math.abs(size(m)/(pose[1]?.[0]||1)));
  if(c.canvas!==log.canvas) return ()=>{};
  const at=[];for(let i=0;i<N;i++) for(let j=0;j<N;j++) at.push(spot(m,x0+(x1-x0)*(i+.5)/N,y0+(y1-y0)*(j+.5)/N));
  const f={who,at,box:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>spot(m,...p)),tall:(y1-y0)*size(m)};f.before=look(f);log.faces.push(f);
  return ()=>{f.drawn=look(f);};
}
const far=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])))>38;
/** Each spot of the face: '.' still seen, 'x' something lies over it, 'o' outside the picture, '-' never appeared (cut off by a panel). */
function finish(f) {
  const now=look(f),drawn=f.drawn??f.before;
  const spots=now.map((v,i)=>!v?'o':far(v,drawn[i])?'x':far(drawn[i],f.before[i])?'.':'-').join('');
  return {who:f.who,box:f.box,tall:f.tall,spots};
}
