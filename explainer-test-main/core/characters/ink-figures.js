// Whole people bent into any pose, joint by joint, for hand-drawn scenes: climbing, crawling, leaping, falling.
// Seen from the side. For someone who stands and faces us, use dressInkBody in lotr-ink-bodies.js instead.
import {drawPrintPerson} from '../runtime/taisho-print.js';
import {INK} from '../runtime/taisho-ink.js';
import {shapes,bough,supple} from '../runtime/ink-moves.js';
import {INK_CAST} from './lotr-ink.js';

const HOBBIT={torso:[215,250,235,175],thigh:[150,118],shin:[84,60],arm:92,hand:13,foot:1,neck:84};
/** Colours and build. Gollum's loincloth is invented; the book gives him no more than rags. */
export const FIGURES={
  Sam:{...HOBBIT,coat:'#8a5426',fold:'#5a3416',legs:'#5e5c38',skin:'#eebf92',line:'#a8703f'},
  Frodo:{...HOBBIT,torso:[195,220,215,160],coat:'#2c7767',fold:'#164a40',legs:'#6e4a32',skin:'#fbece2',line:'#c08a72'},
  Gollum:{torso:[118,104,196,132],thigh:[82,62],shin:[56,34],arm:58,hand:14,foot:1.12,neck:66,skin:'#d5dcc4',line:'#66755a',cloth:'#6a4a34'},
};
/** The knee or elbow between two points, for limbs of length a and b. side 1 or -1 picks which way it bends. A point out of
 * reach straightens the limb towards it. */
export function jointOf([x0,y0],[x1,y1],a,b,side=1) {
  const dx=x1-x0,dy=y1-y0,d=Math.min(Math.hypot(dx,dy)||1,a+b-1),l=Math.hypot(dx,dy)||1,u=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-u*u))*side;
  return [x0+dx/l*u-dy/l*h,y0+dy/l*u+dx/l*h];
}
/** One person. x,y is the middle of the hips, size 1 has a head about 650 high, turn rotates the whole body.
 * All joints are measured from the hips, y down, as if they faced right; dir -1 mirrors them.
 * neck [x,y]; head {tilt, dx, dy, ...face}; arms and legs are {near, far}: an arm {e,w,hand}, a leg {k,a,toe} with toe the
 * angle of the foot. between(c) draws something in front of the body but behind the head and near arm, and
 * hold(c) something in front of the head but under the near hand, over(c) something in front of everything. */
export function drawInkFigure(c,name,{x,y,size=1,dir=1,turn=0,t=0,neck,bow=0,head={},arms,legs,between,hold,over}) {
  const F=FIGURES[name],who=INK_CAST[name],bare=!F.coat;
  c.save();c.translate(x,y);c.rotate(turn);c.scale(size*dir,size);
  const K=shapes(c),{shape,fill,inside,pen,line}=K,[nx,ny]=neck,len=Math.hypot(nx,ny),px=-ny/len,py=nx/len;
  const at=(u,off=0)=>[nx*u+px*(off+bow*Math.sin(u*Math.PI)),ny*u+py*(off+bow*Math.sin(u*Math.PI))];
  const shoulder=at(.86,0);
  const leg=(L,far)=>{
    const [kx,ky]=L.k,[ax,ay]=L.a,[a,b]=F.thigh,[s,e]=F.shin,sx=far?-22:22;
    // Shin and foot first, so the trouser leg covers the join
    c.save();c.translate(ax,ay);c.rotate(L.toe??0);c.scale(F.foot,F.foot);
    const f='M-74 -30C-92 20 -92 62 -56 72H232C268 70 270 34 236 20C180 0 116 -20 70 -62L-50 -70Z';shape(f,F.skin,11);
    inside(f,()=>{for(const v of [172,204,234]) pen([v,26,v+6,38,v+8,50,v+6,66],6,F.line,.3,.2);if(!bare) for(let i=0;i<9;i++) pen([30+i*13,-40+i*8,36+i*13,-54+i*8,44+i*13,-58+i*8,54+i*13,-52+i*8],7,name==='Sam'?'#8a5426':'#4a2a18',.2,.05);});c.restore();
    const ankle=new Path2D();ankle.arc(ax,ay,e*1.02,0,7);const shin=bough(supple([[kx,ky,s],[(kx*.55+ax*.45),(ky*.55+ay*.45),s*1.04],[ax,ay,e]])),thigh=bough(supple([[sx,0,a],[(sx+kx)/2,ky/2,(a+b)/2*1.04],[kx,ky,b*.9]]));
    const knee=new Path2D();knee.arc(kx,ky,b*.86,0,7);
    shape(shin,F.skin,11);line(knee,22,INK);line(thigh,22,INK);fill(knee,bare?F.skin:F.legs);fill(thigh,bare?F.skin:F.legs);
    fill(ankle,F.skin);
    if(bare){fill(shin,F.skin);pen([kx-20,ky-26,kx+16,ky-34,kx+34,ky-4,kx+20,ky+28],7,F.line,.2,.1);pen([sx,40,(sx+kx)/2,ky/2,kx*.9,ky*.8,kx,ky-40],6,F.line,.1,.05);}
    else{const dx=ax-kx,dy=ay-ky,d=Math.hypot(dx,dy)||1,cuff=bough([[kx,ky,b*.88],[kx+dx/d*150,ky+dy/d*150,s*1.32]]);line(cuff,22,INK);fill(cuff,F.legs);fill(knee,F.legs);pen([kx-60,ky-30,kx-20,ky+4,kx+20,ky+10,kx+66,ky-10],8,INK,.3,.05);}
    
  };
  const arm=(A,far)=>{
    const [ex,ey]=A.e,[wx,wy]=A.w,s=[shoulder[0]+(far?46:-10),shoulder[1]+(far?-10:12)];
    const cap=new Path2D(),R=F.arm*(bare?.98:1.158);cap.arc(s[0],s[1],R,0,7);line(cap,12,INK);
    who.arm(c,{shoulder:{x:s[0],y:s[1]},elbow:{x:ex,y:ey},wrist:{x:wx,y:wy},width:F.arm,solid:true,hand:{pose:bare?'claw':'cup',scale:F.hand,...A.hand}});
    cap.closePath();const lid=new Path2D();lid.arc(s[0],s[1],R+1,0,7);fill(lid,bare?F.skin:F.coat);
  };
  if(legs.far) leg(legs.far,true);if(arms.far) arm(arms.far,true);
  // Neck, then torso over its foot
  const hx=nx+(head.dx??0),hy=ny+(head.dy??-120);
  shape(bough([[...at(.9),F.neck*1.15],[hx,hy-40,F.neck]]),F.skin,11);
  const T=F.torso,body=bough(supple([[...at(-.12),T[0]*.8],[...at(.05),T[0]],[...at(.4),T[1]],[...at(.78),T[2]],[...at(1),T[3]*.6]]));
  shape(body,bare?F.skin:F.coat,11);
  inside(body,()=>{
    if(bare){for(let i=0;i<7;i++){const u=.42+i*.075;pen([...at(u,120),...at(u+.035,60),...at(u+.045,-20),...at(u+.01,-110)],7,F.line,.2,.05);}
      for(let i=0;i<9;i++){const [bx,by]=at(.05+i*.1,-T[1]*.86),e=new Path2D();e.arc(bx,by,11,0,7);fill(e,'#b3bf9e');}}
    else for(let i=0;i<5;i++) pen([...at(.92-i*.05,-T[1]*.8+i*92),...at(.6,-T[1]*.62+i*82),...at(.3,-T[1]*.6+i*82),...at(0,-T[1]*.66+i*90)],9,F.fold,.1,.05);
  });
  if(legs.near) leg(legs.near,false);
  if(bare){const w='M-146 -112C-60 -92 60 -92 146 -116L176 60L140 128L112 84L66 164L22 96L-30 158L-70 92L-128 140L-172 40Z';shape(w,F.cloth,11);inside(w,()=>{for(let i=0;i<5;i++) pen([-130+i*62,-120,-124+i*62,-50,-136+i*62,20,-126+i*62,120],7,'#3a2418',.1,.05);});}
  else{const hem=bough([[...at(.22),T[0]*1.02],[...at(0),T[0]*1.1],[...at(-.2),T[0]*1.16]]);line(hem,22,INK);fill(hem,F.coat);fill(bough([[...at(.4),T[1]*.99],[...at(.12),T[0]*1.02]]),F.coat);}
  between?.(c);
  const {tilt=0,dx,dy,view=1,...face}=head;
  c.save();c.translate(hx,hy);c.rotate(tilt);c.translate(-520,-880);drawPrintPerson(c,{...who,wear:()=>{}},{t,view,wind:.3,...face});c.restore();
  hold?.(c);
  if(arms.near) arm(arms.near,false);
  over?.(c);
  c.restore();
}
