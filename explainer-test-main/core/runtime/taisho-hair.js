import {clamp,lerp,withAlpha} from './motion.js';
import {sway} from './taisho-motion.js';

/** Side-parted hair in head coordinates. Copy this shape to describe another cut.
 * locks and wisps: [rootX,rootY, controlX,controlY, tipX,tipY, width], back to front.
 * cap fills the gaps between locks; fringe is the shape that shades the forehead. */
export const PARTED_LOCKS=Object.freeze({
  cap:'M-52 -44 Q-64 -110 -15 -117.5 Q38 -121 57 -80 Q60 -58 50 -42 Q38 -64 12 -71 Q-18 -77 -42 -54Z',
  fringe:'M-52 -36 Q-62 -92 -16 -110 Q32 -118 56 -80 Q61 -52 50 -35 Q39 -58 13 -66.5 Q-17 -73 -42 -48Z',
  locks:[
    [-14,-112,-66,-114,-57,-33,24],[-20,-111,54,-119,58,-31,25],
    [-19,-106,-55,-99,-49,-42,18],[-17,-107,46,-109,51,-41,22],
    [-20,-98,-44,-90,-39,-45,15],[-18,-101,36,-104,40,-50,21],
    [-20,-93,20,-97,28,-53,19],[-21,-90,-34,-80,-31,-53,11],
    [-21,-85,4,-89,14,-60,14],
  ],
  wisps:[[-8,-109,8,-119,25,-115,4],[-30,-104,-46,-110,-57,-97,4],[50,-84,63,-72,64,-52,5],[-20,-82,-12,-78,-5,-58,5]],
});

const curve=([x0,y0,cx,cy,x1,y1],u)=>{
  const v=1-u;return [v*v*x0+2*v*u*cx+u*u*x1,v*v*y0+2*v*u*cy+u*u*y1];
};
const swell=u=>u<.55?Math.sin(clamp(u)/.55*Math.PI/2)**.8:Math.cos((clamp(u)-.55)/.45*Math.PI/2)**1.15;

/** A whole lock, or with `size` a thin strand `at` -1..1 across it. */
function strip(lock,{from=0,to=1,at=0,size=0}={}) {
  const a=[],b=[],n=22;
  for(let i=0;i<=n;i++){
    const u=lerp(from,to,i/n),[x,y]=curve(lock,u),p=curve(lock,u-.01),q=curve(lock,u+.01);
    const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/d,ny=(q[0]-p[0])/d;
    const half=lock[6]/2*swell(u),c=at*half,r=size?size*Math.sin(i/n*Math.PI):half;
    a.push([x+nx*(c+r),y+ny*(c+r)]);b.push([x+nx*(c-r),y+ny*(c-r)]);
  }
  const path=new Path2D();
  [...a,...b.reverse()].forEach((p,i)=>i?path.lineTo(...p):path.moveTo(...p));path.closePath();
  return path;
}

/** Overlapping locks with a band of shine. Call after the face fill, before the eyes.
 * `face` is the head silhouette; light 1 lights the +x side, -1 the other.
 * Colours: hair, shine (highlight), shadow (gaps, roots, strands), cast (forehead), ink.
 * depth 0-1 scales the shadows. detail below 1 drops strands on small faces. */
export function drawHairLocks(ctx,face,{hair='#6B4423',light=1,t=0,dynamics=null,detail=1}={},{
  shine='#C98A45',shadow='#160A0E',cast='#8C5448',ink='#120e10',depth=.7,style=PARTED_LOCKS,
}={}) {
  const k=clamp(depth)/.7;
  const dark=a=>withAlpha(shadow,clamp(a*k));
  const move=l=>{
    if(!dynamics) return l;
    // Tips lead, roots stay pinned.
    const s=sway(t,1,dynamics,l[4]*.1),m=[...l];m[4]+=7*s;m[2]+=2*s;return m;
  };
  const locks=style.locks.map(move),wisps=(style.wisps??[]).map(move).map(l=>strip(l));
  const shapes=locks.map(l=>strip(l)),cap=new Path2D(style.cap);
  ctx.save();
  if(style.fringe && k>0){
    ctx.save();ctx.clip(face);ctx.translate(-3*light,5);
    ctx.globalCompositeOperation='multiply';ctx.fillStyle=withAlpha(cast,clamp(.5*k));
    ctx.fill(new Path2D(style.fringe));ctx.restore();
  }
  // Outline everything first, so ink survives only around the outer silhouette.
  ctx.strokeStyle=ink;ctx.lineJoin='miter';ctx.miterLimit=5;
  ctx.lineWidth=3.8;ctx.stroke(cap);for(const s of shapes) ctx.stroke(s);
  ctx.lineWidth=2.2;for(const s of wisps) ctx.stroke(s);
  ctx.fillStyle=hair;ctx.fill(cap);ctx.fillStyle=dark(.36);ctx.fill(cap);
  ctx.fillStyle=hair;for(const s of wisps) ctx.fill(s);

  locks.forEach((l,i)=>{
    const s=shapes[i],lit=clamp(.5+light*(curve(l,.5)[0]+4)/90);
    ctx.strokeStyle=withAlpha(ink,.9);ctx.lineWidth=1.5;ctx.stroke(s);
    ctx.fillStyle=hair;ctx.fill(s);
    ctx.save();ctx.clip(s);
    const g=ctx.createLinearGradient(l[0],l[1],l[4],l[5]);
    g.addColorStop(0,dark(.42));g.addColorStop(.34,dark(0));g.addColorStop(.7,dark(.05));g.addColorStop(1,dark(.38));
    ctx.fillStyle=g;ctx.fill(s);
    ctx.fillStyle=dark(lerp(.42,0,lit));ctx.fill(s);
    if(detail>=1){
      ctx.fillStyle=dark(.5);
      for(const [at,from,to] of [[-.42,.14,.94],[.3,.3,.98]]) ctx.fill(strip(l,{from,to,at,size:.38}));
    }
    if(detail>0){
      ctx.fillStyle=shine;ctx.globalAlpha*=lerp(.22,.8,lit);
      ctx.fill(strip(l,{from:.34,to:.68,at:-.06,size:l[6]*.075}));
      if(detail>=1) ctx.fill(strip(l,{from:.4,to:.6,at:.6,size:l[6]*.035}));
    }
    ctx.restore();
  });
  ctx.restore();
}
