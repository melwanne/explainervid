/* The hand behind the "rough brush" style. Lines shake, swell and run dry, colour misses its outline and lies in patches,
 * skies are wiped on, and nothing is quite straight. This style shares no drawing with the others: its people are in
 * core/characters/rough-cast.js and its places in rough-places.js. Your own scene files can use everything here.
 * Shapes are lists of points, [x,y] or [x,y,half width]. Nothing is left to chance: the same points always give the same picture. */
import {bough,supple,rnd,mix,clamp} from './ink-moves.js';
import {createPrintPen} from './taisho-print.js';
import {noteLimbs} from './figure-log.js';
export {bough,supple,rnd,mix,clamp};
export const INK='#1d1a1e';
/** Smooth wandering between -1 and 1 along x; k picks another line of it. */
export const noise=(x,k=0)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return mix(rnd(i*7.13+k*31.7+500),rnd((i+1)*7.13+k*31.7+500),u)*2-1;};
/** The hand never puts a point quite where it meant to. */
export const slip=(x,y,k=0,a=5)=>[x+a*noise(x*.021+y*.017,k),y+a*noise(y*.023-x*.015,k+3)];

let patch=null;
/** Uneven ink, to lay over a flat colour: 800 by 800, and it carries on across its own edges without a seam. */
export function patchy() {
  if(patch) return patch;
  const N=400,soft=(x,y,n,k)=>{const u=x/N*n,v=y/N*n,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,a=f*f*(3-2*f),b=g*g*(3-2*g),r=(p,q)=>rnd((p%n)*17.3+(q%n)*91.7+k*53.1+3);return mix(mix(r(i,j),r(i+1,j),a),mix(r(i,j+1),r(i+1,j+1),a),b)*2-1;};
  const one=document.createElement('canvas');one.width=one.height=N;const g=one.getContext('2d',{willReadFrequently:true}),d=g.createImageData(N,N);
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){const bend=12*soft(x,y,5,9)+N,a=soft(x+bend,y+bend,3,1)*.62+soft(x+bend,y,7,2)*.4+soft(x,y+bend,19,3)*.2+soft(x+y,y+N-x,40,4)*.1,o=(x+y*N)*4,dark=a>0,q=dark?[26,24,34]:[240,230,205];
    for(let l=0;l<3;l++) d.data[o+l]=q[l];d.data[o+3]=clamp(Math.abs(a)-.05)*(dark?104:40)+(rnd(x*3+y*401)>.992?30:0);}
  g.putImageData(d,0,0);patch=document.createElement('canvas');patch.width=patch.height=800;const w=patch.getContext('2d',{willReadFrequently:true});w.imageSmoothingQuality='high';w.drawImage(one,0,0,800,800);return patch;
}

const washes=new Map();
/** A sky wiped on by hand over the box x,y,W,H. stops are [0-1, colour]; where(x,y) says how far along them a spot lies.
 * The edges wander, streaks show and the damp has pooled. Painted once for each name and box, then kept. */
export function wiped(c,name,stops,{x=0,y=0,W=1080,H=1920},where,rough=1) {
  const id=[name,x,y,W,H].join('|');let k=washes.get(id);
  if(!k){
    const w=Math.round(W/3),h=Math.round(H/3),q=stops.map(([v,col])=>[v,[1,3,5].map(i=>parseInt(col.slice(i,i+2),16))]);k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d',{willReadFrequently:true}),d=g.createImageData(w,h);
    for(let j=0;j<h;j++){const Y=y+j*3,streak=noise(Y*.065,8)*.6+noise(Y*.25,9)*.4,w2=noise(Y*.006,2)*1.3;for(let i=0;i<w;i++){
      const X=x+i*3,pool=noise(X*.0055+w2+90,4)*noise(Y*.007+noise(X*.005+90,5)+90,6),n=clamp(where(X,Y)+rough*(.045*noise(X*.0035+90,1)+.016*noise(X*.012+90,7)+.045*pool+.007*streak));let e=1;while(e<q.length-1&&q[e][0]<n) e++;
      const [p0,A]=q[e-1],[p1,B]=q[e],f=clamp((n-p0)/(p1-p0)),o=(i+j*w)*4,m=streak*3.5+pool*13+(rnd(i+j*w)-.5)*9;for(let l=0;l<3;l++) d.data[o+l]=mix(A[l],B[l],f)+m;d.data[o+3]=255;}}
    g.putImageData(d,0,0);if(washes.size>16) washes.delete(washes.keys().next().value);washes.set(id,k);
  }
  c.save();c.imageSmoothingQuality='high';c.drawImage(k,x,y,W,H);c.restore();
}

let boil=0;
/** Draws fn() as drawing number k of something alive: the same shapes, but every line trembles a little differently. */
export function redrawn(k,fn) {const was=boil;boil=k;try{return fn();}finally{boil=was;}}
export const closed=q=>`M${q.map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/** Everything draws through these. nib thins the lines for things that will be enlarged. */
export function tools(c,nib=1) {
  const P=createPrintPen(c),K={...P,line:(d,w,col)=>P.line(d,w*nib,col)};
  /** One pull of a worn brush: shaky, uneven, sometimes running dry and leaving a gap. */
  const ink=(q,w,col=INK,{dry=.5,k=0}={})=>{
    const p=supple(supple(q)),n=p.length-1;if(n<2) return;
    const seed=q[0][0]*.37+q[0][1]*.71+k*13;let s=0,run=[];const flush=()=>{const m=run.length;if(m>3) K.fill(bough(run.map(([x,y,b],j)=>[x,y,Math.max(.7*nib,b*Math.min(1,.3+j/4,.12+(m-1-j)/6))])),col);run=[];};
    p.forEach(([x,y],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=i/n;s+=l/2;
      const shake=nib*(1.5*noise(s*.045,seed+boil*23)+.6*noise(s*.16,seed+1+boil*23)),press=(.5+.6*Math.sin(Math.PI*Math.min(1,u*1.2+.1)))*(1+.55*noise(s*.02,seed+2)+.2*noise(s*.11,seed+4))*(1-.8*u**5);
      if(u>.18&&noise(s*.016,seed+5)<-.94+dry*.42) flush();else run.push([x-(b[1]-a[1])/l*shake,y+(b[0]-a[0])/l*shake,Math.max(.7*nib,w*nib*press)]);});
    flush();
  };
  /** A dry brush: a few hairs of the brush, spreading apart. */
  const hairs=(q,w,col,count=4)=>{for(let k=0;k<count;k++){const o=(k-(count-1)/2)*w;ink(q.map(([x,y],i)=>[x+o*(.4+.35*i)*.5,y+o*(.5+.3*i)]),1.5+rnd(k+q[0][0]),col,{dry:1,k});}};
  /** Uneven ink over whatever is being filled, from x,y. */
  const stain=(x,y,W,H,a=1)=>{c.save();c.globalAlpha*=a;for(let i=x;i<x+W;i+=800) for(let j=y;j<y+H;j+=800) c.drawImage(patchy(),i,j,800,800);c.restore();};
  return {...K,c,nib,ink,hairs,stain};
}

/** Everything a figure needs, with W moving each point of loose cloth. */
export function figure(c,W=(x,y)=>slip(x,y),nib=1) {
  const T=tools(c,nib),at=(q,k)=>q.map(([x,y])=>W(x,y,k)),fold=(q,w=4,col=INK)=>T.ink(at(q),w,col);
  /** Colour first, a little out of place; then an outline that does not quite agree with it. */
  const cloth=(segs,col,{inner=()=>{},w=5,off=[4,-3],stain=.8,edge=INK}={})=>{const d=closed(segs.flatMap(q=>supple(supple(at(q,11).map(([x,y])=>[x+off[0],y+off[1]])))));T.fill(d,col);T.inside(d,()=>{c.save();c.globalAlpha*=stain;for(const [a,b] of [[-500,-900],[300,-900],[-500,-100],[300,-100],[-500,700],[300,700]]) c.drawImage(patchy(),a,b,800,800);c.restore();inner();});for(const q of segs) T.ink(at(q),w,edge);return d;};
  const caps=(p,w,col)=>{for(const [i,ok] of [[0,p[0][2]>=20],[p.length-1,p.at(-1)[2]<=12]]) if(ok){const [x,y,b]=p[i],q=new Path2D();q.arc(x,y,b+w,0,7);T.fill(q,col);}};
  /** Legs, arms and fingers: one shape made of several, with an outline that swells and thins. */
  const limbs=(list,col,w0=2.6,edge=INK)=>{noteLimbs(c,list);const w=w0*nib;const all=list.map(q=>supple(supple(q)));for(const p of all) T.fill(bough(p.map(([x,y,b],i)=>[x+noise(i*.3,b)*.8,y,b+w*(1+.6*noise(i*.35,p[0][0]))])),edge);for(const p of all) caps(p,w,edge);for(const p of all) T.fill(bough(p),col);for(const p of all) caps(p,0,col);};
  return {...T,at,fold,cloth,limbs,W};
}
/** A crooked branch that forks where it likes, dragged over by years of wind. */
export function branch(T,x,y,a,l,w,seed,depth,t) {
  const q=[[x,y]];let X=x,Y=y,A=a;const n=4;
  for(let i=1;i<=n;i++){A+=(rnd(seed+i*3.1)-.5)*1.15+(.12-A)*.1;const sway=(5-depth)*.8*Math.sin(t*1.9+seed);X+=Math.cos(A)*l/n*(.6+.8*rnd(seed+i));Y+=Math.sin(A)*l/n*(.6+.8*rnd(seed+i))+sway*.4;q.push([X,Y]);
    if(depth>0&&(i===n||rnd(seed+i*5.7)>.42)) branch(T,X,Y,A+(rnd(seed+i*2.3)>.45?-1:1)*(.35+.75*rnd(seed+i*9)),l*(.42+.3*rnd(seed+i*4)),w*(.42+.16*rnd(seed+i)),seed*1.7+i*11.3,depth-1,t);}
  const p=supple(q);T.fill(bough(p.map(([px,py],i)=>{const u=i/(p.length-1);return [px,py,Math.max(.8,w*(1-.6*u)*(1+.22*noise(i*.9,seed)))];})),INK);
}

/** How long a blow stays in flat ink, in seconds. */
export const FLASH=.3;
/** The moment of a blow: whatever is on the canvas drops to flat colours, first bone, red and black, then the reverse in white
 * and black. t runs from the hit. One blow per short: repeated flashes lose their force and can harm some viewers. */
export function inkFlash(ctx,t,{cols=['#14100f','#a32a1f','#efe3c6'],cuts=[.2,.42]}={}) {
  const {width:w,height:h}=ctx.canvas,d=ctx.getImageData(0,0,w,h),p=new Uint32Array(d.data.buffer),late=t>=FLASH-.1-1e-6,v=(late?['#efe3c6','#14100f','#14100f']:cols).map(c=>255<<24|parseInt(c.slice(5,7),16)<<16|parseInt(c.slice(3,5),16)<<8|parseInt(c.slice(1,3),16)),a=cuts[0]*2550,b=cuts[1]*2550;
  for(let i=0;i<p.length;i++){const q=p[i],l=(q&255)*3+(q>>8&255)*6+(q>>16&255);p[i]=l<a?v[0]:l<b?v[1]:v[2];}ctx.putImageData(d,0,0);
}
/** Runs draw(t) on a 1080 by 1920 sheet, ten drawings a second, for scenes drawn by hand. */
export function sheet(c,{t,W,H},ground,draw) {const k=W<H?W/1080:H/1920;c.save();c.fillStyle=ground;c.fillRect(0,0,W,H);c.translate(W/2,H/2);c.scale(k,k);c.translate(-540,-960);c.imageSmoothingQuality='high';draw(Math.floor(t*10+.001)/10);c.restore();}
