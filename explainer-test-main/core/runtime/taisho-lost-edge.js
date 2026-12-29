import {createPrintPen,scatter as rnd} from './taisho-print.js';

/* Lost-edge look: figures are the same near-black as the page, so only light draws them.
 * A broken chalk line finds the outline, tapered folds catch an acid light, and pale skin
 * is shaded with plum. Uses the retro print pen. */
export const LOST=Object.freeze({
  dark:'#181523',void:'#07050b',chalk:'#dad8d4',ash:'#949191',
  bone:'#e4dee0',plum:['#603c50','#b893a2','#7f5469'],
  acid:['#2c302a','#585a30','#96943f','#dcde5a','#f4efc8'],
  steel:['#262433','#4d4c60','#8d8b9c','#c9c7cd','#f1eee9'],
});
/** Smooth repeatable noise, 0-1. */
const drift=(u,seed)=>{const i=Math.floor(u),f=u-i,s=f*f*(3-2*f);return rnd(i+seed*97)*(1-s)+rnd(i+1+seed*97)*s;};
const traced=new Map();
/** Points every few units along an SVG path: [x, y, normal x, normal y]. */
function trace(d,step=3) {
  const key=step+d;if(traced.has(key)) return traced.get(key);
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);
  const n=Math.max(2,Math.round(p.getTotalLength()/step)),raw=Array.from({length:n+1},(_,i)=>p.getPointAtLength(p.getTotalLength()*i/n));
  const points=raw.map(({x,y},i)=>{const a=raw[Math.max(0,i-1)],b=raw[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;return [x,y,-(b.y-a.y)/l,(b.x-a.x)/l];});
  if(traced.size>400) traced.clear();
  traced.set(key,points);return points;
}

/** The retro print pen with four more tools: chalk, fold, flames and carved. */
export function createLostPen(c) {
  const K=createPrintPen(c);
  const ribbon=(points,width,col)=>{
    if(points.length<3) return;
    c.fillStyle=col;c.beginPath();
    points.forEach(([x,y,a,b],i)=>{const w=width(i)/2;c[i?'lineTo':'moveTo'](x+a*w,y+b*w);});
    for(let i=points.length-1;i>=0;i--){const [x,y,a,b]=points[i],w=width(i)/2;c.lineTo(x-a*w,y-b*w);}
    c.closePath();c.fill();
  };
  /** A dry chalk outline that swells, thins and goes missing. lost is how much of it is gone, 0-1. */
  const chalk=(d,{w=6,seed=1,lost=.25,col=LOST.chalk,under=LOST.ash,wobble=2.4}={})=>{
    const all=trace(d).map(([x,y,a,b],i)=>{const o=(drift(i/9,seed)-.5)*2*wobble+(rnd(i+seed*31)-.5)*.7;return [x+a*o,y+b*o,a,b,i];});
    let run=[];
    const flush=()=>{
      const r=run,n=r.length;run=[];if(n<6) return;
      const taper=i=>Math.min(1,i/9,(n-1-i)/9),width=k=>i=>Math.max(.3,w*k*taper(i)*(.45+.85*drift(r[i][4]/16,seed+5))+(rnd(r[i][4]+seed)-.5)*w*.16);
      ribbon(r,width(1),under);ribbon(r,width(.62),col);
    };
    for(const q of all){if(drift(q[4]/34,seed+11)<lost) flush();else run.push(q);}
    flush();
  };
  /** One fold of lit cloth: a flame that is dark at its edge and brightest along the ridge.
   * q is a pen curve from the lit root to the vanishing tip. side is which way the light lies. */
  const fold=(q,w,{tones=LOST.acid,side=1,heat=1,seed=1}={})=>{
    const l=Math.hypot(q[6]-q[0],q[7]-q[1])||1,nx=-(q[7]-q[1])/l*side,ny=(q[6]-q[0])/l*side;
    const at=(k,from,to)=>q.map((v,i)=>{const u=from+(to-from)*(i>>1)/3,j=Math.min(2,Math.floor(u*3)),f=u*3-j,o=i%2;
      return q[j*2+o]*(1-f)+q[j*2+2+o]*f+(o?ny:nx)*w*k;});
    K.pen(q,w,tones[0],.04,.01);K.pen(at(.08,0,.96),w*.74,tones[1],.04,.01);
    if(heat>.3) K.pen(at(.15,.02,.86),w*.48,tones[2],.04,.01);
    if(heat>.55) K.pen(at(.2,.04,.72),w*.27,tones[3],.04,.01);
    if(heat>.8) K.pen(at(.24,.06,.5),w*.11,tones[4],.04,.01);
    // Dark hairs drag the light back into the cloth
    for(let i=0;i<Math.round(w/5);i++){const k=(rnd(seed*13+i)-.45)*.6,a=.12+.4*rnd(seed*7+i);K.pen(at(k,a,Math.min(1,a+.34+.2*rnd(i))),1.2+w*.035*rnd(i+seed),LOST.dark,.1,.02);}
  };
  /** Light caught along an edge: one patch whose inner side breaks into flame-shaped folds, so it reads
   * as cloth. d is the lit edge and side which way the cloth lies (1 or -1). depth is how far the folds
   * reach, lean how far they slide along the edge, gap the dark cleft between them. Clip it with inside(). */
  const flames=(d,{n=8,depth=120,lean=60,side=1,gap=.16,seed=1,tones=LOST.acid,heat=1,fade=.5}={})=>{
    const points=trace(d),N=points.length-1,at=u=>points[Math.max(0,Math.min(N,Math.round(u*N)))];
    // Uneven spacing, deepest in the middle of the edge
    const cuts=[0];for(let i=0;i<n;i++) cuts.push(cuts[i]+.55+.9*rnd(seed*17+i));
    const teeth=cuts.slice(0,-1).map((v,i)=>{const a=v/cuts[n],b=cuts[i+1]/cuts[n],m=(a+b)/2;return {a,b,m,i,reach:depth*(.45+.75*rnd(seed*5+i))*(1-fade+fade*Math.sin(Math.PI*m)),slide:lean*(.6+.8*rnd(seed*3+i))};});
    const shape=({a,b,m,reach,slide,i},k,trim)=>{
      const w=(b-a)*(1-gap*(.4+1.2*rnd(seed+i))),from=a+w*trim*.5,to=a+w*(1-trim*.5),[x0,y0]=at(from),[x1,y1]=at(to),[x,y,nx,ny]=at(m),tx=ny,ty=-nx,r=reach*k*side,s=slide*k;
      const tip=[x+nx*r+tx*s,y+ny*r+ty*s],q=(X,Y,u,v)=>`${X+nx*r*u+tx*s*v} ${Y+ny*r*u+ty*s*v}`;
      let edge='';for(let j=0;j<=8;j++){const [X,Y]=at(to+(from-to)*j/8);edge+=`L${X-nx*side*2} ${Y-ny*side*2}`;}
      // Hollow on one side and full on the other, like a flame
      return `M${x0} ${y0}C${q(x0,y0,.42,-.1)} ${q(x0,y0,.72,.42)} ${tip.join(' ')}C${q(x1,y1,.5,.62)} ${q(x1,y1,.2,.3)} ${x1} ${y1}${edge}Z`;
    };
    for(const [j,k,trim] of [[0,1,0],[1,.86,.1],[2,.64,.24],[3,.42,.36],[4,.17,.5]]) for(const tooth of teeth) if(j<2||heat*(.55+.6*rnd(seed*7+tooth.i))>j*.2) K.fill(shape(tooth,k,trim),tones[j]);
    // Pen hairs carry each tone into the next
    for(const {a,b,reach,slide,i} of teeth) for(let j=0,h=Math.max(3,Math.round((b-a)*N/5));j<h;j++){
      const [x,y,nx,ny]=at(a+(b-a)*(.08+.8*(j+rnd(j+i*7))/h)),tx=ny,ty=-nx,u=.08+.3*rnd(j*3+i),v=u+.25+.4*rnd(j+i*5),P=k=>[x+nx*side*reach*k+tx*slide*k*k,y+ny*side*reach*k+ty*slide*k*k];
      K.pen([...P(u),...P(u+(v-u)/3),...P(u+(v-u)*2/3),...P(v)],1.4+2.2*rnd(j+i),j%4===3?tones[3]:LOST.dark,.2,.02);
    }
  };
  /** A branch or root cut in white lines, like a woodblock: bright at the edge, banded across. */
  const carved=(d,w,{seed=1,taper=1,band=9,rim='#4a4652',cut=['#5c5864','#908c94']}={})=>{
    const points=trace(d),n=points.length,width=i=>Math.max(1,w*(1-taper*i/n)*(.8+.4*drift(i/12,seed)));
    ribbon(points,i=>width(i)+3,rim);ribbon(points,width,LOST.dark);
    for(let i=2;i<n-2;i+=Math.max(2,Math.round(band/3))){
      const [x,y,a,b]=points[i],r=width(i)/2,s=r*(.2+.9*drift(i/7,seed+3)),[x2,y2]=points[Math.min(n-1,i+2)];
      K.pen([x+a*r,y+b*r,x2+a*r*.6,y2+b*r*.6,x2+a*(r-s*.8),y2+b*(r-s*.8),x+a*(r-s*1.4),y+b*(r-s*1.4)],1.4+r*.09,cut[i%4?0:1],.5,.05);
    }
  };
  return {...K,chalk,fold,flames,carved};
}
