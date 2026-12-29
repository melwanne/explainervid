/** Movement for scenes drawn by hand in flat ink, with the faults we have had before already designed out:
 * planted feet stay on the ground, dust never vanishes at once, and speed lines clear quickly. Tested in core/tests/ink-moves.mjs. */
import {createPrintPen,scatter as rnd} from './taisho-print.js';
import {INK} from './taisho-ink.js';
export {rnd,INK};
export const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,v)=>a+(b-a)*v,both=v=>{v=clamp(v);return v*v*(3-2*v);},into=v=>clamp(v)**3,out=v=>1-(1-clamp(v))**3;
export const shapes=c=>{const K=createPrintPen(c);return {...K,shape:(p,col,w=7)=>{K.line(p,w*2,INK);K.fill(p,col);}};};
/** A tapering limb through points [x,y,half width]. */
export function bough(q) {
  const L=[],R=[];q.forEach(([x,y,w],i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d;L.push([x+nx*w,y+ny*w]);R.unshift([x-nx*w,y-ny*w]);});
  return `M${[...L,...R].map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}
/** The same points with a soft bend through them, for limbs without corners. */
export const supple=q=>q.flatMap((p,i)=>{if(i===q.length-1) return [p];const n=q[i+1],m=q[i-1]??p,o=q[i+2]??n;return [0,.25,.5,.75].map(u=>p.map((v,k)=>.5*(2*v+(n[k]-m[k])*u+(2*m[k]-5*v+4*n[k]-o[k])*u*u+(3*v-m[k]-3*n[k]+o[k])*u*u*u)));});

/** Walking. step counts strides: side 1 is in the air during even ones, side -1 during odd ones. This is how far each foot
 * has come, in strides. It doesn't change while the foot is down, so a foot placed with it can't slide. */
export function footAt(side,step) {const n=Math.floor(step),even=((n%2)+2)%2===0;return even===(side===1)?n-1+2*both(step-n):n;}
/** How far the body has come: always halfway between where the feet land. */
export const bodyAt=step=>step-.5;
/** How high a foot is off the ground, 0 to 1. */
export const liftAt=(side,step)=>Math.max(0,Math.sin(step*Math.PI)*side);

/** Dust or smoke thrown up by a blow, after seconds later. Each puff grows fast, then shrinks to nothing over many frames.
 * x runs from -1 to 1 along the ground, up is height, r is size (all 0 to about 1). */
export function dustPuffs(after,{n=16,seed=0}={}) {
  if(after<=0) return [];
  return Array.from({length:n},(_,i)=>{const life=.6+.5*rnd(i+3+seed),age=after/life,side=n>1?(i/(n-1)-.5)*2:0;return {i,age,x:side*(.5+.5*out(age))+.06*(rnd(i+9+seed)-.5),up:(.25+.75*rnd(i+4+seed))*out(age)*(1-.35*Math.abs(side)),r:(.5+.5*rnd(i+11+seed))*out(age*3)*(1-both((age-.2)/.8))};}).filter(p=>p.age<1&&p.r>.01);
}
/** Draws them as lobed clouds with a thin edge that flatten as they drift. w is half the width, tall the height. */
export function drawDust(c,{x,y,w,tall,size,after,cols=['#c98a5a','#dba673'],edge='#7a4a34',n=16,seed=0}) {
  const K=createPrintPen(c),lobes=[];
  for(const p of dustPuffs(after,{n,seed})) for(let k=0;k<6;k++){const a=k/6*6.283+rnd(p.i*7+k)*.9+p.age*.5,r=size*p.r,flat=1-.45*p.age;lobes.push([x+p.x*w+Math.cos(a)*r*.75,y-p.up*tall+Math.sin(a)*r*.5*flat,r*(.42+.26*rnd(p.i+k*3)),flat]);}
  const blob=([X,Y,r,f],pad)=>{const e=new Path2D();e.ellipse(X,Y,r+pad,r*f+pad,0,0,7);return e;};
  for(const l of lobes) K.fill(blob(l,Math.min(5,l[2]*.25)),edge);for(const l of lobes) K.fill(blob(l,0),cols[0]);
  for(const [X,Y,r,f] of lobes) K.fill(blob([X-r*.14,Y-r*.24*f,r*.62,f],0),cols[1]);
}
/** Lines that burst from a blow. Call it before you draw the people, so none can lie across a face; they are gone in a third of a second. */
export function drawBurstLines(c,{x,y,after,n=22,from=600,length=600,width=18,cols=['#f6ead0',INK]}) {
  if(after<=0||after>=BURST) return;const K=createPrintPen(c),u=after/BURST;
  for(let i=0;i<n;i++){const a=i/n*6.283+.1,l=length*(.6+rnd(i+5)),r0=from+90*rnd(i)+l*into(u),r1=from+90*rnd(i)+l*(.5+.5*out(u*2));if(r1-r0<8) continue;const p=[0,.33,.67,1].flatMap(v=>{const r=mix(r0,r1,v);return [x+Math.cos(a)*r,y+Math.sin(a)*r];});K.pen(p,width*(1-.6*u),cols[i%cols.length],.7,.02);}
}
export const BURST=.34;
/** For a figure drawn with drawFromBelow and then placed by translate(ox,oy), rotate(turn), scale(G): the point in its own
 * drawing that lands on (px,py). Use it to keep a foot on one spot of the ground. */
export function pointFromBelow(px,py,{ox,oy,turn=0,G=1,w,h,near,far}) {
  const k=near/far-1,dx=(px-ox)/G,dy=(py-oy)/G,x=dx*Math.cos(turn)+dy*Math.sin(turn),y=-dx*Math.sin(turn)+dy*Math.cos(turn),up=h/k*(Math.exp(-y*k/(near*h))-1);return [w/2+x*(1+k*up/h)/near,h-up];
}
