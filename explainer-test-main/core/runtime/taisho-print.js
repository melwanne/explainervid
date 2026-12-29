import {clamp,lerp} from './motion.js';
import {tube} from './taisho-arm.js';

/* Retro print look: porcelain skin, solid ink shadows, gold side light, hair drawn
 * strand by strand, flat strong colours and paper grain.
 * People are drawn in print space: 1080 wide, eyes at y 612, chin near 940, coat to 1900. */
export const PRINT=Object.freeze({ink:'#0b0708',skin:'#fcf3e8',gold:'#f6c41c',pale:'#ffe45c',red:'#c4161c',cobalt:'#1f3fae'});
const {ink:INK,skin:SKIN,gold:GOLD}=PRINT;

/** Repeatable scatter: the same number in always gives the same 0-1 value out. */
export const scatter=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const rnd=scatter, P=d=>new Path2D(d);
const curveAt=(q,u)=>{const v=1-u,a=v*v*v,b=3*v*v*u,d=3*v*u*u,e=u*u*u;return [a*q[0]+b*q[2]+d*q[4]+e*q[6],a*q[1]+b*q[3]+d*q[5]+e*q[7]];};
/** The cubic through four points at 0, 1/3, 2/3 and 1. */
const through=(A,m,n,B)=>[...A,...[0,1].map(j=>(-5*A[j]+18*m[j]-9*n[j]+2*B[j])/6),...[0,1].map(j=>(2*A[j]-9*m[j]+18*n[j]-5*B[j])/6),...B];

/** Drawing tools bound to one canvas. Curves are eight numbers: start, two handles, end. */
export function createPrintPen(c) {
  const fill=(p,col)=>{c.fillStyle=col;c.fill(typeof p==='string'?P(p):p);};
  const line=(p,w=3,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(typeof p==='string'?P(p):p);};
  const inside=(p,fn)=>{c.save();c.clip(typeof p==='string'?P(p):p);fn();c.restore();};
  /** Pen stroke that swells in the middle; a and b are the blunt ends, 0-1. */
  const pen=(q,w,col=INK,a=.08,b=.02)=>{
    const n=w>30?26:14,L=[],R=[];
    for(let i=0;i<=n;i++){
      const u=i/n,v=1-u,[x,y]=curveAt(q,u),
        dx=v*v*(q[2]-q[0])+2*v*u*(q[4]-q[2])+u*u*(q[6]-q[4]),dy=v*v*(q[3]-q[1])+2*v*u*(q[5]-q[3])+u*u*(q[7]-q[5]),
        l=Math.hypot(dx,dy)||1,r=w/2*Math.max(u<.5?a:b,Math.sin(Math.PI*Math.pow(u,.8)));
      L.push(x-dy/l*r,y+dx/l*r);R.push(x+dy/l*r,y-dx/l*r);
    }
    c.fillStyle=col;c.beginPath();c.moveTo(L[0],L[1]);
    for(let i=2;i<L.length;i+=2) c.lineTo(L[i],L[i+1]);
    for(let i=R.length-2;i>=0;i-=2) c.lineTo(R[i],R[i+1]);
    c.fill();
  };
  const glow=(x,y,rx,ry,col,a,rot=0)=>{
    c.save();c.translate(x,y);c.rotate(rot);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1),h=v=>col+Math.round(v*255).toString(16).padStart(2,'0');
    g.addColorStop(0,h(a));g.addColorStop(.55,h(a*.55));g.addColorStop(1,h(0));
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  };
  /** One lock: a dark tapered body, fine strands, then a broken band of shine. */
  const lock=(q,w,n,{base='#1c0b06',strands=['#4a200c','#6b3010','#0b0403'],shine=['#b86a14','#eeb02e','#ffe58c'],shineAt=.24,gloss=.24,edge=9,root=.5}={})=>{
    const strand=(k,from,to,lw,col)=>{
      const pt=u=>{const [x,y]=curveAt(q,u),[X,Y]=curveAt(q,u+.01),dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,
        r=w*.5*k*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,.12+u*.88))),.7);return [x-dy/l*r,y+dx/l*r];};
      pen(through(pt(from),pt(lerp(from,to,1/3)),pt(lerp(from,to,2/3)),pt(to)),lw,col,.1,.02);
    };
    pen(q,w+edge,INK,root,.01);pen(q,w,base,root,.01);
    for(let i=0;i<w*.42;i++) strand(rnd(n*31+i)*1.7-.85,.04+rnd(i+n)*.2,.7+rnd(i*3+n)*.28,1.2+rnd(i*7)*1.6,strands[i%strands.length]);
    const f=shineAt+rnd(n)*.1;
    for(let i=0;i<w*gloss;i++){const k=rnd(n*57+i*5)*1.6-.8,a=f+rnd(i*11+n)*.1;strand(k,a,a+.06+rnd(i*13+n)*.14,1.2+rnd(i*5+n)*2.2,shine[i%shine.length]);}
  };
  /** A shape with airbrushed edges. The blur is a shadow cast from a copy drawn off the canvas. */
  const soft=(p,col,blur,alpha=1)=>{
    const T=c.getTransform(),off=c.canvas.width*2+4000;
    c.save();c.globalAlpha*=alpha;c.shadowColor=col;c.shadowBlur=2*blur*Math.hypot(T.a,T.b);c.shadowOffsetX=off;
    c.setTransform(T.a,T.b,T.c,T.d,T.e-off,T.f);c.fillStyle='#000';c.fill(typeof p==='string'?P(p):p);c.restore();
  };
  /** Light with a hard edge, broken by pen strokes. q is the edge; far closes the lit side; the strokes run
   * from the edge into the light along dir. Clip it with inside(). */
  const light=(q,far,{n=14,len=34,dir=[1,.25],w=3.4,col=GOLD,ink=INK}={})=>{
    fill(`M${q[0]} ${q[1]}C${q.slice(2).join(' ')}L${far.map(p=>p.join(' ')).join('L')}Z`,col);
    for(let i=0;i<n;i++){const [x,y]=curveAt(q,(i+.5)/n),l=len*(.45+.75*rnd(i+3)),[a,b]=dir;pen([x-a*4,y-b*4,x+a*l*.3,y+b*l*.3,x+a*l*.7,y+b*l*.8,x+a*l,y+b*l*1.3],w*(.7+.5*rnd(i)),ink,.7,.02);}
  };
  return {c,fill,line,inside,pen,glow,lock,soft,light};
}

/** Face outline from half-widths around x 540. Also returns points down each side for shading. */
function faceShape({temple=188,cheek=226,cheekY=712,jaw=104,jawY=912,chin=948,top=360}={},drop=0) {
  const d=drop*.5,side=s=>{const X=v=>540+s*v,y2=jawY+d,yb=chin+d;return [
    [X(temple),500,X(temple+14),580,X(cheek),640,X(cheek),cheekY],
    [X(cheek),cheekY,X(cheek),lerp(cheekY,y2,.42),X(lerp(jaw,cheek,.55)),lerp(cheekY,y2,.78),X(jaw),y2],
    [X(jaw),y2,X(jaw*.62),lerp(y2,yb,.75),X(jaw*.3),yb,540,yb]];};
  const [l,r]=[side(-1),side(1)],C=q=>`C${q[2]} ${q[3]} ${q[4]} ${q[5]} ${q[6]} ${q[7]}`,back=q=>`C${q[4]} ${q[5]} ${q[2]} ${q[3]} ${q[0]} ${q[1]}`;
  const path=P(`M${l[0][0]} 500${l.map(C).join('')}${[...r].reverse().map(back).join('')}C${540+temple-22} ${top} ${540-temple+22} ${top} ${l[0][0]} 500Z`);
  const sample=qs=>qs.flatMap((q,k)=>Array.from({length:16},(_,i)=>curveAt(q,(i+(k===2?1:0))/16)));
  return {path,left:sample(l),right:sample(r)};
}

/** Resting pose. brow, worry, smile run -1..1; lid 0 is shut, 1 open, 1.25 wide; open is 0-1. */
const REST={look:0,tilt:0,x:0,y:0,gazeX:0,gazeY:0,lid:1,brow:0,worry:0,open:0,smile:0,wind:.5,gust:0,t:0,view:0,turn:0,roll:0,shrug:0};
/** Moves the shoulders about the base of the neck: turn -1..1 swings one forward, roll tips them,
 * shrug lifts them. Use the same call for arms so they stay attached. x,y is the neck base. */
export function moveTorso(c,{turn=0,roll=0,shrug=0},x=540,y=1100) {
  c.translate(x+turn*62,y-shrug);c.rotate(roll);c.transform(1-.14*Math.abs(turn),.1*turn,0,1,0,0);c.translate(-x,-y);
}
export const PRINT_MOODS=Object.freeze({
  serious:{},
  gentle:{brow:.3,worry:.65,smile:.8,lid:.94,soft:1},
  shocked:{brow:1,worry:.5,lid:1.28,open:.85},
  pained:{brow:.1,worry:1,lid:.62,open:.3,smile:-.7},
});

function drawEye(K,s,face,p) {
  const {c,fill,inside,pen,glow,soft}=K,e=face.eye??{},iris=e.iris??['#8a5a1c','#f0c460','#3a1c08','#4e2a08'];
  const m=x=>s?1080-x:x,q=a=>a.map((v,i)=>i%2?v:m(v)),size=(e.size??1)*.88,r=e.r??22,skin=face.skin??SKIN;
  // The upper lid travels toward the lower one as it closes.
  const o=p.lid,U=(up,low)=>lerp(low,up,o),a=U(602,642),b=U(580,656),d=U(606,630);
  // wide and tall stretch the opening, tilt lifts the outer corner, gap moves the eyes apart, hood lowers the fold.
  const wide=e.wide??1,tall=e.tall??1,hood=e.hood??0;
  c.save();c.translate(m(450)+(s?1:-1)*(e.gap??0),612+(e.dy??0));c.rotate((s?-1:1)*(e.tilt??0));c.scale(size*wide,size*tall);c.translate(-m(450),-612);
  // Socket: a painted hollow, deepest by the nose, then the lid catching light.
  const deep=e.shade??.5;
  soft(`M${m(526)} 610C${m(520)} 560 ${m(440)} 548 ${m(372)} 580C${m(400)} 572 ${m(470)} 570 ${m(504)} 606Z`,s?'#6e3218':'#8a5444',9,.5+deep*.6);
  soft(`M${m(520)} 640C${m(490)} 676 ${m(420)} 676 ${m(384)} 640C${m(420)} 656 ${m(480)} 656 ${m(520)} 640Z`,s?'#8a4a24':'#a87464',7,.35+deep*.6);
  const M=P(`M${m(512)} 634C${m(500)} ${U(618,640)} ${m(490)} ${a} ${m(478)} ${U(596,646)}Q${m(434)} ${b} ${m(386)} ${d+8}Q${m(404)} 634 ${m(438)} 643Q${m(480)} 649 ${m(512)} 634Z`);
  if(o>.12){
    const x=m(449)+p.gazeX*24,y=616+p.gazeY*13;
    fill(M,'#fbf6ee');
    inside(M,()=>{
      // The opening stretches; the iris stays round.
      const round=fn=>{c.save();c.translate(x,y);c.scale(1/wide,1/tall);c.translate(-x,-y);fn();c.restore();};
      glow(m(400),620,34,36,'#8f8a9c',.75);glow(m(504),630,26,24,'#c98a80',.8);
      const ring=new Path2D();ring.arc(x,y,r,0,7);
      const dot=(X,Y,R,col)=>{c.fillStyle=col;c.beginPath();c.arc(X,Y,R,0,7);c.fill();};
      round(()=>{fill(ring,iris[2]);inside(ring,()=>{
        const inner=new Path2D();inner.arc(x,y,r*.88,0,7);fill(inner,iris[0]);glow(x-r*.1,y+r*.5,r*.95,r*.7,iris[1],1);
        for(let i=0;i<26;i++){const g=i/26*6.283,k=.78+rnd(i)*.16,X=v=>x+Math.cos(g)*r*v,Y=v=>y+Math.sin(g)*r*v;pen([X(.4),Y(.4),X(.55),Y(.55),X(.7),Y(.7),X(k),Y(k)],1.2,i%3?iris[3]:iris[1]);}
      });
      dot(x,y,(e.pupil??.42)*r,'#080405');});
      soft(`M${m(530)} 560H${m(370)}V${d+12}Q${m(434)} ${b+22} ${m(480)} ${U(612,650)}L${m(530)} 640Z`,'#3a1c22',5,.62);
      round(()=>{dot(x-r*.34,y-r*.36,r*.25,'#fff');dot(x+r*.36,y+r*.4,r*.1,'#ffffffaa');});
    });
    // Wet lower rim
    pen(q([506,637,478,651,438,646,404,632]),3.4,'#e7b3a4',.3,.3);pen(q([500,641,476,655,438,650,404,636]),1.7,'#7c4436');
  }
  // Lash line: thin at the nose, heaviest over the pupil, a short wing outside.
  pen(q([513,636,486,U(588,646),436,U(568,660),378,U(612,632)]),9.5,'#140809',.18,.14);
  if(o>.3){
    const h=hood*13;
    if(hood){soft(`M${m(494)} ${U(590,620)}Q${m(440)} ${U(552,600)} ${m(368)} ${U(588,612)}L${m(372)} ${U(604,626)}Q${m(434)} ${U(574,642)} ${m(486)} ${U(598,640)}Z`,s?'#c98a4a':skin,3,.9*Math.min(1,hood));}
    pen(q([498,U(598,622)+h*.2,466,U(566,606)+h,416,U(566,604)+h*1.2,374,U(592,614)+h*1.5]),2.4+hood*1.4,s?'#5a2412':'#7c463a');
  }
  const long=e.lashes?1:.3;
  for(let i=0;i<12;i++){const u=i/11,[x,y]=curveAt([384,U(606,632),410,U(580,648),440,U(576,652),478,U(596,646)],u),h=(17-u*9)*long;pen(q([x,y,x-h*.35,y-h*.35,x-h*.7,y-h*.7,x-h*(1.1-u*.7),y-h]),2.2,'#140809',.5,.05);}
  if(e.bags) for(const k of [0,1]) pen(q([500-k*6,660+k*13,470,682+k*15,428,680+k*14,394+k*8,656+k*12]),(2.6-k*.8)*e.bags,s?'#6e3218':'#a07060');
  if(e.lashes) for(let i=0;i<9;i++){const u=i/8,x=398+u*82,y=637+Math.sin(u*2.6)*11;pen(q([x,y,x-2,y+3,x-3,y+5,x-5+u*4,y+8]),1.4,'#3a1c18',.5,.05);}
  c.restore();
}
function drawBrow(K,s,face,p) {
  const {pen,lock,soft}=K,m=x=>s?1080-x:x,q=a=>a.map((v,i)=>i%2?v:m(v)),b=face.brow??{};
  // Raising lifts the whole brow; worry lifts only the end by the nose.
  const lift=u=>-(p.brow*18+(b.up??0))-p.worry*24*u+p.worry*8*(1-u),near=lift(1)+(b.near??0),mid=lift(.5)-(b.arch??0),far=lift(0)-(b.flick??0),w=b.weight??1,col=b.col??'#1c0c08';
  if(b.hair){lock(q([510,560+near,470,530+mid,410,524+mid,344,560+far]),30*w,40+s,{...b.hair,edge:5});return;}
  const spine=[512,560+near,474,541+mid,424,528+mid,366,556+far];
  soft(`M${m(514)} ${570+near}L${m(508)} ${552+near}Q${m(440)} ${524+mid} ${m(366)} ${554+far}Q${m(440)} ${536+10*w+mid} ${m(490)} ${562+6*w+near}Z`,col,3,.75);
  // Hair by hair: upright by the nose, lying flat toward the temple.
  for(let i=0;i<46;i++){const u=(i+rnd(i)*.8)/46,[x,y]=curveAt(spine,u),h=(13-u*8)*Math.sqrt(w),lean=6+u*16;
    pen(q([x,y+h*.6,x-lean*.3,y+h*.2,x-lean*.6,y-h*.2,x-lean,y-h*.5+u*4]),1.6+w*1.1,col,.4,.05);}
}
/** A mouth wide open in a shout: both rows of teeth, the tongue, and creases from the nose down. */
function drawShout(K,face,p) {
  const {c,fill,line,inside,pen}=K,m=face.mouth??{},v=Math.min(1.1,p.shout),lip=m.lip??'#b9796a',w=lerp(50,70,v)*(m.wide??1),T=816-15*v,B=822+48*Math.min(1,p.open)+58*v,q=w*.8,at=k=>`M${541-w-k} ${T+13}C${541-w*.6} ${T-7-k} ${541-13} ${T-6-k} 541 ${T+1-k}C${541+13} ${T-6-k} ${541+w*.6} ${T-7-k} ${541+w+k} ${T+13}C${541+w+k+5} ${lerp(T,B,.5)} ${541+q+k*.6} ${B+k*1.1} 541 ${B+k*1.3}C${541-q-k*.6} ${B+k*1.1} ${541-w-k-5} ${lerp(T,B,.5)} ${541-w-k} ${T+13}Z`;
  c.save();c.translate(0,m.dy??0);
  const gap=P(at(0));fill(P(at(10)),lip);line(P(at(10)),2.4,'#2a080a');fill(gap,'#22060a');
  inside(gap,()=>{
    fill(`M${541-w*.6} ${B+8}C${541-w*.5} ${B-30*v} ${541-10} ${B-34*v} 541 ${B-25*v}C${541+10} ${B-34*v} ${541+w*.5} ${B-30*v} ${541+w*.6} ${B+8}Z`,'#a8484a');
    fill(`M${541-w} ${T-16}H${541+w}L${541+w*.84} ${T+20}Q541 ${T+31} ${541-w*.84} ${T+20}Z`,'#efe4d0');fill(`M${541-w*.62} ${B+12}L${541-w*.58} ${B-9}Q541 ${B-1} ${541+w*.58} ${B-9}L${541+w*.62} ${B+12}Z`,'#efe4d0');
    for(let i=-3;i<=3;i++){const x=541+i*w*.23;pen([x,T-6,x,T+6,x,T+14,x,T+25],1.5,'#8f7a68');}
  });
  line(gap,2.6,'#2a080a');
  for(const s of [-1,1]) pen([541+s*50,742,541+s*78,762,541+s*(w+24),794,541+s*(w+22),842+18*v],3.6*v,'#7c4a3a',.25,.05);
  c.restore();
}
function drawMouth(K,face,p) {
  if(p.shout>.02) return drawShout(K,face,p);
  const {c,fill,inside,pen,glow,soft}=K,m=face.mouth??{},d=p.open*48,w=lerp(63,52,p.open)*(m.wide??1),s=p.smile*9,lip=m.lip??'#b9796a',l=541-w,r=541+w,y=819-s,B=821+d,full=m.full?1.25:m.thick??1,Y=v=>817-(817-v)*Math.min(1.1,full);
  c.save();c.translate(0,m.dy??0);
  soft(`M${l+20} ${B+20}Q541 ${B+36} ${r-16} ${B+18}Q560 ${B+46} 541 ${B+46}Q516 ${B+46} ${l+20} ${B+20}Z`,'#8a5240',7,.6);
  soft(`M${l-8} ${y-6}Q${l-14} ${y+4} ${l-4} ${y+14}L${l+6} ${y}Z`,'#8a5240',5,.5);soft(`M${r+8} ${y-6}Q${r+16} ${y+4} ${r+4} ${y+14}L${r-6} ${y}Z`,'#6e3218',5,.6);
  if(d>1){
    const gap=P(`M${l} ${y}Q512 812 541 816Q570 812 ${r} ${y}Q${r-14} ${B+3} 541 ${B+4}Q${l+14} ${B+3} ${l} ${y}Z`);fill(gap,'#22060a');
    inside(gap,()=>{fill(`M${l+8} ${y-8}H${r-8}Q${r-20} ${816+Math.min(13,d*.5)} 541 ${818+Math.min(13,d*.5)}Q${l+20} ${816+Math.min(13,d*.5)} ${l+8} ${y-8}Z`,'#efe4d0');
      for(let i=0;i<8;i++) pen([505+i*10.4,808,505+i*10.4,816,505+i*10.4,822,505+i*10.4,832],1,'#a08c78');glow(541,B+2,40,Math.min(16,d*.4),'#a83a3c',.9);});
  }
  const top=P(`M${l} ${y}C${l+22} ${Y(811)} 516 ${Y(800)} 530 ${Y(801)}Q541 ${Y(809)} 552 ${Y(801)}C566 ${Y(800)} ${r-22} ${Y(811)} ${r} ${y}Q570 ${814+Math.min(3,d)} 541 817Q512 ${814+Math.min(3,d)} ${l} ${y}Z`);
  const low=P(`M${l+7} ${lerp(y+1,B,p.open*.8)}Q512 ${B+1} 541 ${B+3}Q570 ${B+1} ${r-7} ${lerp(y+1,B,p.open*.8)}C${r-26} ${B+13} 568 ${B+20*full} 541 ${B+20*full}C514 ${B+20*full} ${l+26} ${B+13} ${l+7} ${lerp(y+1,B,p.open*.8)}Z`);
  fill(top,lip);inside(top,()=>{soft(`M${l} ${y+4}Q541 812 ${r} ${y+4}V${y-6}Q541 806 ${l} ${y-6}Z`,'#4a1014',5,.5);glow(r-16,810,40,18,'#4a1014',.6);});
  fill(low,lip);inside(low,()=>{glow(531,B+9,30,7,'#ffe0d0',.85);glow(r-20,B+10,34,22,'#4a1014',.6);
    for(let i=0;i<13;i++) pen([l+22+i*6.6,B+3,l+22+i*6.7,B+8,l+23+i*6.6,B+12,l+25+i*6.4,B+17],1,'#6e242488');});
  // The line between the lips carries the expression.
  if(d<=1) pen([l-3,y,l+24,811+s*.6,516,817,541,817],3.6,'#2a080a',.3,.6),pen([541,817,566,817,r-24,811+s*.6,r+3,y],4,'#2a080a',.6,.3);
  pen([l+30,B+20*full,526,B+23*full,556,B+23*full,r-28,B+19*full],1.8,'#7c3e30');
  c.restore();
}
/** len, wide: proportions. bulb: round tip. hook: a bony bridge and drooping tip. snub: short and turned up. */
function drawNose(K,face) {
  if(K.nose) return K.nose(face);
  const {c,pen,glow,soft}=K,{len=1,wide=1,bulb=0,hook=0,snub=0,bridge=1}=face.nose??{};
  c.save();c.translate(541,600);c.scale(1,len);c.translate(-541,-600);
  const X=v=>541+(v-541)*wide,B=v=>541+(v-541)*bridge,q=a=>a.map((v,i)=>i%2?v:X(v)),up=-9*snub,dn=11*hook;
  // Planes first: the far side and underside in shadow, light down the bridge and on the tip.
  soft(`M${B(556)} 590C${B(562)+9*hook} 640 ${X(570)} 690 ${X(594)} ${718+up}C${X(606)} ${738+up} ${X(592)} 752 566 ${750+up}L552 ${742+up}C560 712 552 672 ${B(550)} 640Z`,'#8a4422',8,.85);
  soft(`M${X(566)} 690C${X(576)} 706 ${X(598)} ${722+up} ${X(594)} ${740+up}C584 ${752+up} 566 ${750+up} 556 ${744+up}C566 730 566 710 562 694Z`,'#3a1410',6,.75-.2*snub);
  soft(`M${B(524)} 600C${B(528)} 640 ${B(520)} 680 ${X(508)} 712C514 700 526 670 530 640Z`,'#c08c78',6,.6);
  soft(`M${X(516)} ${752+up}Q541 ${764+dn} ${X(586)} ${750+up}Q572 784 548 792Q524 776 ${X(516)} ${752+up}Z`,'#8a5240',7,.5);
  glow(537,655,8*bridge+3*hook,62-20*snub,'#ffffff',.9);glow(520,736+up,12,10,'#e8a898',.5+.4*bulb);
  if(hook){
    // A bump where the bone ends, then a long straight fall to the tip.
    soft(`M${B(556)} 622C${B(574)+8*hook} 640 ${B(572)+7*hook} 662 ${B(560)} 682Z`,'#4a1a0c',4,.7*hook);glow(537,646,13,15,'#ffffff',.8*hook);
    pen([B(553),616,B(566)+7*hook,634,B(565)+7*hook,658,X(566),690],2.6*hook,'#3a1408');pen(q([524,618,518,636,520,654,526,668]),1.6*hook,'#a8705a');
  }
  if(bulb){
    glow(541,722+up,30*bulb,26*bulb,'#f0b8a4',.75);soft(`M${X(552)} ${702+up}C${X(580)} ${704+up} ${X(582)} ${742+up} 552 ${752+up}C566 ${738+up} 566 ${716+up} ${X(552)} ${702+up}Z`,'#7a3018',5,.7*bulb);
    pen([524,712+up,514,722+up,516,738+up,528,744+up],2.2*bulb,'#a8604a');pen([562,706+up,574,716+up,574,734+up,562,744+up],2.4*bulb,'#5a2412');
  }
  glow(534,718+up,14+8*bulb,11+7*bulb,'#ffffff',.95);
  const n=1+.45*snub;
  pen(q([510,745+up,517,736+up*1.3,527,738+up*1.3,533,747+up*.6]),5.4*n,'#2a0c0a',.3,.2);pen(q([555,748+up*.6,562,738+up*1.3,574,737+up*1.3,582,745+up]),6*n,'#1a0606',.2,.3);
  pen(q([509,746+up,497,737+up,499,719+up,511,713+up]),2.2,'#5a2c22');pen(q([584,746+up,601,738+up,601,718+up,588,708+up]),3,'#2a0c0a');
  pen([530,748+up*.5,537,755+dn,549,756+dn,557,749+up*.5],2+hook,'#5a2c22');if(!hook) pen([B(562),600,B(560),640,X(568),676,X(586),704+up],1.8,'#5a2412');
  c.restore();
}
function drawEars(K,face,p) {
  const {c,fill,line,pen,glow}=K,skin=face.skin??SKIN,cheek=(face.shape?.cheek??226)-226;
  for(const s of [0,1]){
    c.save();c.translate((s?36+cheek*.8:-28-cheek*.8)-p.look*9,14);
    const up={pointed:70,slight:30}[face.ears]??0; // hobbits' ears are slightly pointed too
    const e=s?P(`M706 588C742 ${560-up} 764 ${594-up*.4} 754 646C748 694 726 728 700 722Z`):P(`M364 588C326 ${560-up} 306 ${596-up*.4} 316 648C322 694 344 728 370 722Z`);
    fill(e,s?GOLD:skin);K.inside(e,()=>K.soft(s?'M700 560H730V730H700Z':'M345 560H390V730H345Z','#7a3a1c',9,.8));line(e,2.8,'#1c0c0a');
    if(s){pen([714,606,744,598,746,650,716,700],6);pen([708,640,728,640,730,670,712,690],4);}
    else{pen([356,606,328,598,324,650,352,700],5);pen([362,640,342,640,340,670,356,690],4);glow(348,650,30,50,'#c88a86',.5);}
    c.restore();
  }
}
/** Painted side light, soft modelling and fine pencil shading that follow the face's own outline. */
function shadeFace(K,face,shape) {
  if(K.shadeFace) return K.shadeFace(face,shape);
  const {fill,pen,glow,soft}=K,{left,right}=shape,n=right.length-1,hollow=face.hollow??0,chin=face.shape?.chin??948;
  const inner=(edge,w,s)=>edge.map(([x,y],i)=>[x+s*w(i/n),y]);
  const area=(pts,X)=>{const p=new Path2D();p.moveTo(X,pts[0][1]);pts.forEach(q=>p.lineTo(...q));p.lineTo(X,pts.at(-1)[1]);p.closePath();return p;};
  glow(480,470,150,90,'#ffffff',.7);glow(430,720,80,60,'#ffffff',.6);
  // Umber turning into gold where the coloured light wraps round the cheek.
  const turn=u=>46+30*Math.sin(u*5.2)**2+30*u;
  soft(area(inner(right,u=>turn(u)+16,-1),900),'#9a5430',20,.72);
  soft(area(inner(right,u=>turn(u)*.74,-1),900),GOLD,7);
  soft(area(inner(right.slice(6),u=>6+26*u,-1),900),'#7a3206',7,.95);
  for(let i=3;i<n;i++) for(const h of [0,.33,.66]){
    const [x,y]=right[i],[X,Y]=right[Math.min(n,i+1)],px=lerp(x,X,h),py=lerp(y,Y,h),len=(30+rnd(i*3+h*7)*34)*(i>n-10?.7:1);
    pen([px+8,py,px-len*.25,py+4,px-len*.6,py+9,px-len,py+15],1.5,'#5a2408');
  }
  soft(area(inner(left,u=>16+10*u,1),200),'#a8786a',17,.8);
  for(let i=6;i<n-3;i++) for(const h of [0,.33,.66]){
    const [x,y]=left[i],[X,Y]=left[i+1],px=lerp(x,X,h),py=lerp(y,Y,h);
    pen([px,py,px+8,py+4,px+16,py+9,px+22+rnd(i+h*9)*22,py+16],1,'#9a6a58');
  }
  const blush=face.blush??.55;
  if(blush){glow(410,738,84,52,'#e88a80',blush);glow(664,744,50,46,'#d8622a',blush*.6);}
  // Cheekbone and the hollow beneath it.
  soft('M352 700C390 770 430 800 474 850C430 850 380 820 356 780Z','#9a6450',18,.22+.62*hollow);
  soft('M728 690C700 770 660 800 618 850C660 850 706 820 728 780Z','#6e3218',16,.3+.55*hollow);
  if(hollow&&!face.hatched) for(let i=0;i<24;i++) pen([362+i*4,744+i*5,376+i*4,752+i*5,392+i*3.6,764+i*5,404+i*3.2,780+i*4.6],1.1,'#7c4a3a');
  soft('M536 768L530 798L541 806L553 798L547 768Z','#c08c78',5,.6);
  glow(536,chin-46,34,20,'#ffffff',.6);soft(`M430 ${chin-20}Q540 ${chin+4} 640 ${chin-24}L620 ${chin+30}H440Z`,'#a8705a',12,.6);
  const fold=1.5+(face.folds??0);
  if(fold>.3){soft('M500 742C478 766 456 790 458 824C470 800 484 776 506 758Z','#a8705a',6,.2+.16*fold);soft('M588 742C612 766 632 790 632 824C618 800 606 776 584 758Z','#6e3218',6,.26+.16*fold);
    if(fold>2){pen([498,748,474,770,456,796,456,826],fold*.8,'#8c5a48');pen([592,748,616,770,634,796,634,826],fold*.8,'#5a2412');}}
  if(face.fringe!==false) soft('M300 470C410 530 460 500 510 542C560 506 640 542 780 500V300H300Z',face.fringe??'#b98470',10,.85);
}

/** Head outline from the side, facing right, from the same settings as the front view.
 * front is the edge from hairline to chin; jaw runs from the chin back to the ear. */
function profileShape(face,drop=0) {
  const {len=1,hook=0,snub=0,bulb=0,wide=1}=face.nose??{},m=face.mouth??{},s=face.shape??{},J=((s.jaw??104)-100)/40,T=m.full?1.08:Math.min(1,m.thick??1);
  const chin=(s.chin??948)+drop*.55,tip=788+34*(len-1)+12*hook+9*bulb-10*snub+10*(wide-1),ty=600+116*len-18*snub+12*hook,by=600+147*len-12*snub+3*hook,my=Math.max(by+38,806+(m.dy??0)),lo=my+drop*.5;
  const front=`M640 232C704 262 742 380 738 ${520}C747 552 744 580 ${726-4*snub} 604C${730+30*hook-6*snub} ${604+(ty-604)*.34} ${tip-34+16*hook-8*snub} ${ty-36} ${tip-5} ${ty-12}C${tip+8+5*bulb} ${ty-1} ${tip+3+7*bulb} ${ty+20+4*bulb} ${tip-15} ${by-5}C${tip-32} ${by+3} 754 ${by-3} 745 ${by+7}C742 ${by+18} 747 ${my-28} ${757+7*T} ${my-17*T}C${765+6*T} ${my-9*T} 762 ${my-2} 748 ${my}`;
  const low=`L746 ${lo}C${757+8*T} ${lo+4} ${758+6*T} ${lo+24*T} 743 ${lo+30*T}C733 ${lo+40*T} 731 ${lo+48} ${737+6*J} ${lo+60}C${752+17*J} ${chin-58} ${754+17*J} ${chin-8} ${706+10*J} ${chin}`;
  const jaw=`C652 ${chin+3} 594 ${chin-34} ${552-8*J} ${chin-98}C${540-8*J} ${chin-124} 536 790 534 742`;
  return {front:P(front+low),jaw:P(`M${706+10*J} ${chin}${jaw}`),my,lo,by,ty,tip,chin,T,J,
    back:P('M436 884C376 820 326 720 324 580C320 380 430 210 560 210C592 210 616 220 640 232'),
    path:P(`${front}${low}C652 ${chin+3} 594 ${chin-34} ${552-8*J} ${chin-98}L540 ${chin-60}L436 884C376 820 326 720 324 580C320 380 430 210 560 210C592 210 616 220 640 232Z`)};
}
/** Eye, brow, mouth and nostril from the side. */
function drawProfileFeatures(K,face,p,S) {
  const {c,fill,line,inside,pen,glow,soft}=K,e=face.eye??{},b=face.brow??{},m=face.mouth??{},n=face.nose??{},lit=p.view>0;
  const {size=1,tall=1,hood=0,iris=['#6b3a1c','#d08a3c','#2a1008','#4a2410'],r:R=21}=e,o=Math.max(0,Math.min(1.25,p.lid)),skin=face.skin??SKIN;
  soft('M600 596C640 572 700 572 736 590L728 640C690 660 640 652 606 630Z','#9a5a48',13,.42+.4*(e.shade??.5));
  c.save();c.translate(700,614+(e.dy??0));c.scale(size,size*tall);c.translate(-700,-614);
  const U=(open,shut)=>lerp(shut,open,o),M=`M632 622C648 ${U(600,626)} 674 ${U(587,634)} 701 ${U(590,632)}C709 604 709 622 700 637C676 643 652 636 632 622Z`;
  if(o>.06){
    fill(M,'#fdf6ee');inside(M,()=>{
      soft('M620 580H712V600C690 598 660 606 640 624Z','#7a5a68',5,.6);
      const x=692+p.gazeX*5,y=613+p.gazeY*9,ry=R/tall*1.02,I=new Path2D();I.ellipse(x,y,R*.5,ry,0,0,7);fill(I,iris[2]);
      inside(I,()=>{glow(x+1,y+6,R*.55,ry,iris[1],.95);for(let i=0;i<12;i++){const g=i/12*6.283;pen([x+Math.cos(g)*4,y+Math.sin(g)*7,x+Math.cos(g)*6,y+Math.sin(g)*11,x+Math.cos(g)*8,y+Math.sin(g)*15,x+Math.cos(g)*10,y+Math.sin(g)*19],1.3,i%2?iris[0]:iris[3]);}});
      const q=new Path2D();q.ellipse(x+3,y,R*.2,ry*(e.pupil??.42)*1.1,0,0,7);fill(q,'#080405');c.fillStyle='#fff';c.beginPath();c.ellipse(x-1,y-ry*.38,3.6,5,0,0,7);c.fill();
    });
  }
  pen([628,624,646,U(597,630),674,U(583,640),708,U(589,640)],7.5,INK,.25,.5);pen([634,624,654,638,678,645,700,639],2.4,'#5a2a1c');
  if(e.lashes) for(let i=0;i<5;i++) pen([684+i*6,U(588,640),692+i*6,U(582,646),702+i*5,U(576,650),712+i*4,U(566,652)-i],2.6);
  pen([630,U(604,614)+hood*10,650,U(576,606)+hood*14,682,U(564,600)+hood*16,714,U(576,606)+hood*12],2.4+hood*1.6,'#6e3a26');
  if(e.bags) for(const k of [0,1]) pen([698-k*4,654+k*12,676,672+k*14,650,668+k*13,634+k*6,648+k*11],(2.6-k*.8)*e.bags,'#8c5a48');
  c.restore();
  // Brow: near is the end by the nose
  const w=b.weight??1,up=(b.up??0)+p.brow*16,near=-up+(b.near??0)-p.worry*16,far=-up-(b.flick??0)+p.worry*8,arch=-(b.arch??0);
  const q=[742,566+near,712,548+near*.7+arch*.7,664,544+arch-up,612,566+far];
  if(b.hair) for(let i=0;i<13;i++){const u=i/12,[X,Y]=curveAt(q,u);pen([X,Y+8,X+8,Y-2,X+14,Y-10,X+16-26*u,Y-18-10*rnd(i)],8,i%3?'#d8d6d8':'#8d8a92',.3,.05);}
  else pen(q,15*w,b.col??INK,.45,.05);
  // Lips, mouth line, nostril and the wing of the nose
  const {my,lo,by,ty,tip,T}=S,lip=m.lip??'#b8584a',back=700-26*((m.wide??1)-1),corner=my+6-14*p.smile;
  inside(S.path,()=>{
    if(lo>my+2) fill(`M790 ${my-2}C740 ${my} 722 ${my+2} ${back+8} ${corner}C722 ${lo+8} 744 ${lo+4} 790 ${lo+2}Z`,'#2a0808');
    fill(`M790 ${my-24*T}C748 ${my-17*T} 722 ${my-9*T} ${back} ${corner}C726 ${my+3} 748 ${my} 790 ${my}Z`,lip);
    fill(`M790 ${lo}C748 ${lo+1} 724 ${lo+4} ${back+6} ${corner+(lo-my)*.4}C718 ${lo+24*T} 742 ${lo+31*T} 790 ${lo+31*T}Z`,lip);glow(752,lo+13*T,14,8,'#ffffff',.5);
    soft(`M780 ${lo+32*T}C740 ${lo+36*T} 720 ${lo+42*T} 700 ${lo+34*T}C716 ${lo+56} 744 ${lo+56} 780 ${lo+50}Z`,'#8a4a38',6,.6);
  });
  if(lo<=my+2) pen([752,my+1,738,my+1,716,my+4,back-4,corner],5,'#4a1210',.4,.1);
  pen([back-2,corner-8,back-8,corner,back-6,corner+7,back,corner+13],2.6,'#8c5a48');
  const wing=1+.5*(n.bulb??0);
  pen([748,by+2,752,by-9,764,by-13,776,by-9],7,'#2a0c0a',.3,.2);pen([744,by+4,722-6*wing,by-2,722-7*wing,by-34*wing,744,by-38*wing],3,'#7a3a28');
  if(n.hook) pen([730,612,738+20*n.hook,632,742+22*n.hook,654,752,682],2.4*n.hook,'#8c5a48');
  const fold=1.4+(face.folds??0);if(fold>.3) pen([724,by-6,706,by+16,692,my-14,690,my+14],fold,'#8c5a48');
}
function drawProfileEar(K,face,lit) {
  const {fill,line,inside,pen,soft,glow}=K,up={pointed:74,slight:30}[face.ears]??0,skin=face.skin??SKIN;
  const d=`M540 612C528 580 ${500-up*.4} ${574-up*.5} ${468-up*.55} ${584-up}C${450-up*.1} ${610-up*.2} 456 680 490 730C510 754 538 740 536 706Z`;
  fill(d,skin);inside(d,()=>{soft('M544 600C520 640 520 690 540 740H560V600Z','#a8604a',8,.7);if(!lit) glow(470,650,50,110,GOLD,.95);
    pen([530,616,494,600-up*.3,474,620-up*.3,484,690],4,'#a8604a');pen([528,640,504,640,500,676,516,712],6,'#6e3218');});
  line(d,3.2);
}
/** The head from the side, facing right. The caller mirrors it to face left; the light stays put. */
function drawPrintProfile(K,who,p,locks,world) {
  const {c,fill,line,inside,pen,glow,soft}=K,face=who.face??{},hair=who.hair??{},side=who.side??{},S=profileShape(face,p.open*46),{J}=S,skin=face.skin??SKIN,lit=p.view>0,hollow=face.hollow??0,fine=face.hatched,ink=face.ink??'#7c4a3a';
  if(face.chins){const d=`M724 ${S.chin-20}C734 ${S.chin+34} 660 ${S.chin+62} 560 ${S.chin+16}L520 850H700Z`;fill(d,skin);inside(d,()=>{soft(`M720 ${S.chin-10}C640 ${S.chin+20} 580 ${S.chin-10} 530 ${S.chin-80}V${S.chin+30}C600 ${S.chin+30} 660 ${S.chin+40} 740 ${S.chin+4}Z`,'#a8604a',8,.7);if(lit) glow(720,S.chin+16,40,34,GOLD,.9);});line(d,3.2);}
  fill(S.path,skin);
  inside(S.path,()=>{
    if(K.shadeProfile){K.shadeProfile(S,p);side.marks?.(K,p,S);return;}
    glow(640,700,90,80,'#ffffff',.7);
    const band=(path,list)=>{c.save();for(const [w,a,col] of list){c.globalAlpha=a;line(path,w,col);}c.restore();};
    if(lit){
      // Gold down the front of the face, turning through umber.
      band(S.front,fine?[[80,.35,'#7a3206'],[68,1,GOLD]]:[[136,.1,'#9a5430'],[116,.14,'#9a5430'],[98,.2,'#9a5430'],[82,.3,'#7a3206'],[70,1,GOLD]]);
      for(let i=0;i<58;i++){const y=300+i*11.4,x=(y<604?726:y<S.by?744:738)-16-rnd(i)*8;if(y>S.ty-40&&y<S.by||Math.abs(y-S.my)<34||(y>560&&y<650)) continue;pen([x,y,x-14,y+4,x-26,y+9,x-40-rnd(i)*22,y+14],1.6,'#5a2408');}
    }else{
      band(S.front,fine?[[34,.3,'#a8786a']]:[[74,.12,'#a8786a'],[56,.16,'#a8786a'],[38,.2,'#a8786a']]);
      band(S.jaw,fine?[[76,.4,'#7a3206'],[64,1,GOLD]]:[[130,.16,'#9a5430'],[104,.24,'#9a5430'],[78,1,GOLD]]);
      if(fine) K.light([496,610,508,690,506,780,552,880],[[450,900],[410,820],[414,740],[444,660]],{dir:[-1,.25],w:2.4,ink:'#5a2408'});else glow(480,760,110,150,GOLD,.9);
      for(let i=0;i<22;i++){const u=i/21,x=lerp(556,700,u),y=lerp(S.chin-126,S.chin-34,Math.sqrt(u));const l=fine?.35+.4*hollow:1;pen([x,y+4,x+8*l,y-8*l,x+14*l,y-18*l,x+20*l,y-(32+rnd(i)*20)*l],1.6,'#5a2408');}
    }
    if(face.blush??.55) glow(654,742,66,48,'#e88a80',(face.blush??.55)*1.1);
    soft('M560 706C620 730 668 780 690 850C640 850 590 800 566 750Z','#8a4a38',16,fine?.12+.3*hollow:.2+.6*hollow);
    // Fine faces: short separate strokes falling from the cheekbone, and a few at the temple and under the lip.
    if(fine){
      for(let i=0;i<Math.round(5+12*hollow);i++){const x=562+i*7.4,y=716+i*7.6,l=(26+20*rnd(i+5))*(.6+.4*hollow);pen([x,y,x-l*.2,y+l*.35,x-l*.45,y+l*.7,x-l*.75,y+l],1.5,ink,.5,.05);}
      for(let i=0;i<9;i++) pen([596-i*2,556+i*8,606-i*2,560+i*8,615-i*2,566+i*8,622-i*2,574+i*8],1.3,ink,.5,.05);
    }else if(hollow) for(let i=0;i<20;i++) pen([574+i*5,730+i*5,586+i*5,740+i*5,598+i*4.6,752+i*5,606+i*4.4,768+i*4.6],1.2,'#7c4a3a');
    soft(`M720 ${S.chin-6}C650 ${S.chin-2} 600 ${S.chin-34} 556 ${S.chin-96}V${S.chin+20}H720Z`,'#a8604a',10,.45);
    // The nape falls into the shadow of the neck.
    soft(`M400 800C450 830 500 830 ${556-8*J} ${S.chin-104}V${S.chin}H400Z`,lit?face.nape?.[0]??'#8a5240':face.nape?.[1]??INK,12,lit?.75:.92);
    if(face.fringe!==false) soft('M740 380C700 430 640 470 560 540V240H720Z',face.fringe??'#b98470',12,.7);
    side.marks?.(K,p,S);
  });
  for(const d of [S.back,S.jaw]) line(d,3,'#1c0c0a');line(S.front,3.8);
  drawProfileFeatures(K,face,p,S);
  if(!face.hideEars && side.ear!==false) drawProfileEar(K,face,lit);
  if(side.beard) locks(side.beard,{...hair,...hair.beardSet});
  if(side.beard) drawProfileFeatures(K,{...face,eye:{...face.eye}},p,S);
  if(side.tache) locks(side.tache,{...hair,...hair.beardSet});
  if(side.cap) fill(side.cap,side.capCol??hair.capCol??INK);
  if(side.front) locks(side.front,hair);
  if(who.over) world(()=>who.over(K,p));
}

/** Neck down to the collar. wide scales it around the middle. */
export function drawPrintNeck(K,{skin=SKIN,wide=1,flat=false}={}) {
  const {c,fill,line,inside,pen,glow}=K;
  c.save();c.translate(540,0);c.scale(wide,1);c.translate(-540,0);
  const neck=P('M432 830C436 960 424 1020 372 1062L545 1230 716 1056C664 1010 652 950 656 830Z');
  fill(neck,skin);
  inside(neck,()=>{
    if(flat) K.light([598,880,622,980,596,1060,584,1160],[[730,1120],[700,860]],{n:16,len:26,w:2.6,ink:'#5a2408'});else K.soft('M660 820V1100L600 1130C606 1040 624 960 600 900Z',GOLD,16);
    K.soft('M400 800H680V905C640 940 600 972 560 986C520 978 470 958 410 930Z','#a06a54',flat?7:14,.9);
    K.soft('M560 800H690V1010C640 1010 622 984 604 960C590 944 572 934 530 926Z',INK,flat?1.5:6);
    for(let i=0;i<20;i++) pen([440+i*9,926+i*2,446+i*9,950,450+i*9,966,452+i*9,982+rnd(i)*34],2,'#8c5a48');
    pen([470,1010,500,1080,520,1110,540,1150],4);pen([628,990,610,1060,590,1100,556,1150],5);
  });
  line('M432 880C436 970 424 1020 372 1062',4);line('M656 880C652 960 664 1010 716 1056',4);
  c.restore();
}
/** Shoulders and chest down to the bottom of a tall frame, lit gold from the right. flat gives the light a
 * hard edge broken by pen strokes, instead of airbrush; set it on the sleeve too. */
export function drawPrintCoat(K,{col='#1d5a3a',dark='#07120d',fold='#0a2416',shine='#6fae5e',gold=.95,wide=1,flat=false}={},detail) {
  const {c,fill,line,inside,pen,glow}=K;
  if(K.coat){K.coat({wide},detail);return;}
  c.save();c.translate(540,0);c.scale(wide,1);c.translate(-540,0);
  const coat=P('M-20 1370C10 1190 120 1120 350 1050L545 1130 735 1046C950 1110 1040 1200 1090 1370C1110 1500 1120 1700 1120 2600H-50C-50 1700 -40 1500 -20 1370Z');
  fill(coat,col);
  inside(coat,()=>{
    fill('M-60 2600V1370C10 1190 120 1120 260 1080C200 1160 170 1260 176 1370C186 1560 214 1760 206 2600Z',dark);
    fill('M735 1046C770 1130 760 1260 730 1370C706 1560 712 1760 690 2600H824C846 1760 858 1540 860 1370C850 1240 850 1140 815 1070Z',dark);
    if(flat){
      fill('M880 1070C960 1130 1000 1230 1004 1370C1012 1560 1000 1760 1010 2600H1140V1300L1000 1060Z',GOLD);
      for(let i=0;i<64;i++){const y=1110+i*23,x=(y<1370?900+104*Math.sin((y-1070)/300*1.57):1004)+3,l=20+58*rnd(i+5);pen([x-6,y,x+l*.3,y+3,x+l*.7,y+9,x+l,y+18],4+3*rnd(i),i%5?INK:dark,.7,.02);}
    }else{glow(960,1250,220,300,GOLD,gold,.3);glow(1030,1560,150,420,GOLD,gold*.9);}
    for(let i=0;i<30;i++){const x=250+i*17,e=1500+rnd(i+3)*420;pen([x,1080+rnd(i)*40,x-20,1200,x-34,1330,x-50+rnd(i+9)*40,e],1.8+rnd(i)*2.4,i%3?fold:shine);}
    for(let i=0;i<4;i++) pen([830+i*52,1100+i*26,846+i*50,1240,868+i*46,1420,850+i*50,1760],8-i,INK);
  });
  line(coat,5);pen([735,1046,950,1110,1040,1200,1090,1370],9,'#ffe45c');pen([1090,1360,1110,1500,1118,1700,1116,1960],8,'#ffe45c');
  detail?.();
  c.restore();
}

let scratch=null;
/** Draws on a spare canvas in the same position, so gold and ink can be laid only on the drawing. */
function onLayer(c,draw,shade) {
  const {width,height}=c.canvas;
  scratch??=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  if(scratch.canvas.width!==width||scratch.canvas.height!==height){scratch.canvas.width=width;scratch.canvas.height=height;}
  scratch.save();scratch.setTransform(1,0,0,1,0,0);scratch.clearRect(0,0,width,height);
  scratch.setTransform(c.getTransform());draw(scratch);
  scratch.globalCompositeOperation='source-atop';shade(scratch);scratch.restore();
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(scratch.canvas,0,0);c.restore();
}
/** Colours what is already on a layer as if with transparent ink, so its lines still show. */
let kept=null;
function tint(k,draw) {
  const {width,height}=k.canvas;
  kept??=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  if(kept.canvas.width!==width||kept.canvas.height!==height){kept.canvas.width=width;kept.canvas.height=height;}
  kept.clearRect(0,0,width,height);kept.drawImage(k.canvas,0,0);
  k.save();k.globalCompositeOperation='multiply';draw();k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='destination-in';k.drawImage(kept.canvas,0,0);k.restore();
}
// Thumb first: base x, base y, angle, segment lengths, radii. Units: the palm is about 16 long.
const DIGITS=[
  [2.6,-3.2,-.86,[6.4,3.9,2.9],[2.7,2.1,1.75,1.25]],
  [9.6,-5.9,-.13,[7.2,4.1,3],[2.05,1.85,1.6,1.2]],
  [10,-2,-.03,[8.2,4.6,3.3],[2.1,1.9,1.65,1.25]],
  [9.8,1.9,.07,[7.5,4.2,3.1],[2.05,1.8,1.55,1.18]],
  [9,5.4,.19,[6.2,3.2,2.4],[1.8,1.55,1.35,1.02]],
];
/** Hand poses. turn: added to each digit's angle. bend: sideways turn at every joint.
 * curl: folding toward the viewer, 0-1. fold: digits closed right over the palm. */
export const PRINT_HANDS=Object.freeze({
  open:{},
  firm:{turn:[.42,.1,.03,-.05,-.15],bend:[.12,.02,0,-.01,-.02]},
  warn:{turn:[.75,.05,0,0,0],bend:[.32,.02,0,0,0],fold:[2,3,4]},
  grace:{turn:[.2,-.07,.02,.03,.2],bend:[.1,-.05,.1,.12,-.1],curl:[0,0,.3,.36,0]},
  shy:{turn:[.35,-.02,0,-.02,-.06],bend:[.25,.07,.03,-.05,-.1],curl:[.2,.5,.42,.5,.6]},
  point:{turn:[.35,.04,0,0,0],bend:[.1,.01,0,0,0],fold:[2,3,4]},
  chin:{turn:[.62,-.04,0,0,0],bend:[.3,-.05,0,0,0],fold:[2,3,4]},
  clasp:{turn:[.2,.02,0,-.02,-.05],bend:[.2,.05,.03,-.03,-.06],curl:[.15,.5,.46,.5,.56]},
  cover:{turn:[.5,.09,.02,-.04,-.13],bend:[.12,.01,0,0,-.02],curl:[.1,.06,.05,.06,.1]},
  rest:{turn:[.25,-.05,0,.04,.1],bend:[.2,-.03,0,.03,.06],curl:[.1,.12,.08,.14,.2]},
  cup:{turn:[.1,.04,.02,0,-.06],bend:[.2,.08,.04,-.06,-.14],curl:[0,.3,.24,.3,.36]},
  claw:{turn:[-.12,-.2,-.05,.12,.3],bend:[.42,.3,.2,-.18,-.32],curl:[0,.12,.05,.1,.15]},
  // The third finger held up alone, and the same hand without it
  third:{turn:[.35,0,0,.02,0],bend:[.1,0,0,.01,0],fold:[1,2,4]},
  lost:{turn:[.35,0,0,0,0],bend:[.1,0,0,0,0],fold:[1,2,4],missing:[3]},
  gauntlet:{turn:[-.05,-.16,0,.14,0],bend:[.34,.2,.06,-.2,0],missing:[4]},
});
/** Where finger i is (0 thumb, 4 little), u of the way along it, in the hand's own units: x along the hand, y across it. */
export function fingerAt(i,u,{pose='open',curl=0,build={}}={}) {
  const {turn=[],bend=[],curl:own=[]}=PRINT_HANDS[pose]??PRINT_HANDS.open,{slim=1,long=1}=build,[bx,by,a0,lens]=DIGITS[i],k=Math.max(own[i]??0,Array.isArray(curl)?curl[i]??0:curl),pts=[[bx,by*(.5+slim*.5)]];
  let a=a0+(turn[i]??0);lens.forEach((l,j)=>{a+=(bend[i]??0)*(j?1:.3)+k*(i?.05:.17);const d=l*long*Math.cos(k*(.35+.45*j)*1.15),[x,y]=pts[j];pts.push([x+d*Math.cos(a),y+d*Math.sin(a)]);});
  const v=Math.min(lens.length-1e-6,Math.max(0,u*lens.length)),j=Math.floor(v),f=v-j;return {x:lerp(pts[j][0],pts[j+1][0],f),y:lerp(pts[j][1],pts[j+1][1],f),angle:Math.atan2(pts[j+1][1]-pts[j][1],pts[j+1][0]-pts[j][0])};
}
/** A hand seen from the palm side, origin at the wrist, fingers along `angle`.
 * build: slim and long scale the fingers, nails is a colour for claws, plate draws armour. */
export function drawPrintHand(K,{x,y,scale=12.5,angle=-Math.PI/2,pose='open',curl=0,back=false,skin=SKIN,build={}}) {
  const {c,fill,line,inside,pen,soft}=K,{turn=[],bend=[],curl:own=[],fold:folded=[],missing:gone=[]}=PRINT_HANDS[pose]??PRINT_HANDS.open;
  const {slim=1,long=1,nails=null,plate=false,knuckle=0}=build,missing=[...gone,...(build.missing??[])],fold=folded.filter(i=>!missing.includes(i)),[shade,mid,crease]=plate?['#000000','#6a5a78','#8a7a98']:build.tones??['#a8604a','#d8a08c','#a8604a'];
  const digits=DIGITS.map(([bx,by,a0,lens,radii],i)=>{
    const k=Math.max(own[i]??0,Array.isArray(curl)?curl[i]??0:curl),pts=[[bx,by*(.5+slim*.5)]];let a=a0+(turn[i]??0);
    lens.forEach((l,j)=>{a+=(bend[i]??0)*(j?1:.3)+k*(i?.05:.17);const d=l*long*Math.cos(k*(.35+.45*j)*1.15),[px,py]=pts[j];pts.push([px+d*Math.cos(a),py+d*Math.sin(a)]);});
    const rad=radii.map((r,j)=>r*slim*(1+(j&&j<3?knuckle:0)));
    return {i,pts,rad,path:tube(pts,rad).path,end:a};
  }).filter(d=>!missing.includes(d.i));
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,back?-scale:scale);
  const w=.45+slim*.55,palm=P(`M-5 ${-4.3*w}C-1 ${-5.6*w} 5 ${-8.6*w} 11.4 ${-7.9*w}Q13.4 ${-1*w} 11 ${7.2*w}C7 ${8.6*w} 0 ${6.6*w} -5 ${4.3*w}Z`);
  const skinned=(p,...along)=>{fill(p,skin);inside(p,()=>{
    // Round each form: shadow along one side, light down the middle.
    // The shading starts a little way up, so no seam shows where a finger leaves the palm.
    const at=k=>{const q=along.map(([X,Y],i)=>{const a=along[Math.max(0,i-1)],b=along[Math.min(along.length-1,i+1)],nx=-(b[1]-a[1]),ny=b[0]-a[0],l=Math.hypot(nx,ny)||1;return [X+nx/l*k*slim,Y+ny/l*k*slim];});
      q[0]=[lerp(q[0][0],q[1][0],.3),lerp(q[0][1],q[1][1],.3)];return 'M'+q.map(v=>v.join(' ')).join('L');};
    if(K.shadeFinger){K.shadeFinger(at,slim);return;}
    c.save();c.lineCap=c.lineJoin='round';const g=c.globalAlpha;
    for(const [k,w,a,col] of [[-2.2,2.6,.16,mid],[-2.2,2,.2,mid],[-2.2,1.4,.26,mid],[-2.2,.8,.4,shade],[.3,1.7,.22,plate?'#a89ab8':'#ffffff'],[.3,1,.35,plate?'#a89ab8':'#ffffff']]){c.globalAlpha=g*a;c.strokeStyle=col;c.lineWidth=w*slim;c.stroke(P(at(k)));}
    c.restore();});};
  const wrap=d=>{line(d.path,.95);skinned(d.path,...d.pts);};
  const straight=digits.filter(d=>!fold.includes(d.i)),thumbOver=fold.length>0;
  line(palm,.95);
  for(const d of [...straight].reverse()) if(d.i||!thumbOver) wrap(d);
  fill(palm,skin);
  inside(palm,()=>{soft('M-6 5C2 4 8 8 13 3V11H-6Z',shade,.9,.45);soft('M0 -9C5 -8 7 -4 4 0C2 2 -3 0 -5 -3Z',mid,1,.5);
    if(back&&!plate) for(const [i,y] of [[1,-5.6],[2,-1.8],[3,1.9],[4,5.2]]){
      // Knuckles, with the tendons running back from them
      pen([9.4-(i>3?1:0),(y-1.2)*w,10.6-(i>3?1:0),(y-.5)*w,10.6-(i>3?1:0),(y+.5)*w,9.4-(i>3?1:0),(y+1.2)*w],.45,crease,.3,.2);pen([8.4,y*w,5.6,y*w*.86,3,y*w*.7,0,y*w*.5],.34*(1+knuckle),mid,.1,.02);
    }
    if(!back&&!plate) for(const q of [[9.6,-5.4,4.6,-4.6,2.4,-1.6,-.6,1.4],[9.2,-4.6,6.4,-2.4,5.4,1,5.2,4.6],[10,5.4,8.2,1.8,9,-1,10.4,-2.8]]) pen(q,.42,crease,.3,.1);});
  // Creases, knuckles, claws or plates along each finger
  for(const d of straight){
    if(!d.i && thumbOver) continue;
    for(let j=d.i?0:1;j<3;j++){
      const [a,b]=[d.pts[j],d.pts[j+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=j?0:.5,R=d.rad[j]*(plate?1.15:.6),nx=-(b[1]-a[1])/l*R,ny=(b[0]-a[0])/l*R,mx=lerp(a[0],b[0],u),my=lerp(a[1],b[1],u),f=(b[0]-a[0])/l*.5,g=(b[1]-a[1])/l*.5;
      if(plate){pen([mx+nx,my+ny,mx+f*3,my+g*3,mx+f*3,my+g*3,mx-nx,my-ny],.8,INK,.6,.6);pen([mx+nx+f*.7,my+ny+g*.7,mx+f*3.6,my+g*3.6,mx+f*3.6,my+g*3.6,mx-nx+f*.7,my-ny+g*.7],.34,GOLD,.6,.6);}
      else pen([mx+nx,my+ny,mx+f,my+g,mx+f,my+g,mx-nx,my-ny],knuckle?.42:.3,crease,.3,.3);
    }
    if(nails||plate){const [tx,ty]=d.pts[3],e=d.end,R=d.rad[3],h=plate?4.6:3.2,claw=`M${tx-Math.sin(e)*R} ${ty+Math.cos(e)*R}Q${tx+Math.cos(e)*h*.6-Math.sin(e)*R*.7} ${ty+Math.sin(e)*h*.6+Math.cos(e)*R*.7} ${tx+Math.cos(e)*h} ${ty+Math.sin(e)*h}Q${tx+Math.cos(e)*h*.5+Math.sin(e)*R} ${ty+Math.sin(e)*h*.5-Math.cos(e)*R} ${tx+Math.sin(e)*R} ${ty-Math.cos(e)*R}Z`;line(claw,.7);fill(claw,plate?'#c98a16':nails);}
  }
  // Fingernails face us on the back of the hand.
  if(back&&!nails&&!plate) for(const d of straight){
    const k=Math.max(own[d.i]??0,Array.isArray(curl)?curl[d.i]??0:curl);if(k>.55) continue;
    const [tx,ty]=d.pts[3],n=new Path2D(),R=d.rad[3];n.ellipse(tx-Math.cos(d.end)*.5,ty-Math.sin(d.end)*.5,1.5*(1-k*.5),R*.72,d.end,0,7);fill(n,'#f6d2c4');line(n,.22,crease);
  }
  // Folded fingers lie over the palm with their nails showing, held down by the thumb.
  for(const i of fold){
    const [bx,by,,,radii]=DIGITS[i],R=radii[0]*slim*1.12,Y=by*w,tip=`M${bx+3.4} ${Y-R}C${bx+5.4} ${Y-R} ${bx+5.4} ${Y+R} ${bx+3.4} ${Y+R}L${bx-3.6} ${Y+R*.92}C${bx-6.4} ${Y+R*.8} ${bx-6.4} ${Y-R*.8} ${bx-3.6} ${Y-R*.92}Z`;
    line(tip,.95);skinned(tip,[bx+4,Y],[bx-5,Y]);pen([bx+.6,Y-R*.8,bx+.1,Y-R*.3,bx+.1,Y+R*.3,bx+.6,Y+R*.8],.34,'#a8604a',.3,.3);
    const nail=new Path2D();nail.ellipse(bx-4,Y,1.25,R*.55,0,0,7);fill(nail,plate?'#c98a16':nails??'#fbe0d4');line(nail,.2,crease);
  }
  if(thumbOver){const d=digits[0];wrap(d);const [bx,by]=d.pts[0],r=d.rad[0],R=r*1.25;inside(palm,()=>soft(`M${bx-.9-R} ${by}A${R} ${R} 0 1 1 ${bx-.9+R} ${by}A${R} ${R} 0 1 1 ${bx-.9-R} ${by}Z`,skin,1.1,1));const [tx,ty]=d.pts[3],n=new Path2D();n.ellipse(tx-Math.cos(d.end)*.2,ty-Math.sin(d.end)*.2,1.3,.95,d.end,0,7);if(!plate&&!nails){fill(n,'#fbe0d4');line(n,.2,crease);}}
  c.restore();
}

/** Raised forearm and hand. wrist and elbow are {x,y} in print space; hand takes drawPrintHand's options. */
/** With a shoulder the whole arm is drawn, bent at the elbow. hand.none leaves the hand out, for a tucked arm. */
export function drawPrintArm(c,{ghost=false,...arm}) {
  if(ghost){drawSpectral(c,k=>drawPrintArm(k,arm),arm.draw?{halo:0}:{});return;}
  // Someone with their own way of drawing arms (who.arm) gets the same measurements.
  if(arm.draw){const {draw,...rest}=arm;draw(c,rest);}else drawArm(c,arm);
}
function drawArm(c,{wrist,elbow,shoulder=null,hand={},sleeve={},cuff='#f7f3ea',skin=SKIN,width=80}) {
  const {col='#1d5a3a',dark='#07120d',fold='#0a2416'}=sleeve,ax=wrist.x-elbow.x,ay=wrist.y-elbow.y,len=Math.hypot(ax,ay)||1;
  const angle=Math.atan2(ay,ax),scale=hand.scale??12.5;
  onLayer(c,k=>{
    const K=createPrintPen(k);
    if(shoulder){
      const X=elbow.x-shoulder.x,Y=elbow.y-shoulder.y,l=Math.hypot(X,Y)||1,w=width*1.16;k.save();k.translate(shoulder.x,shoulder.y);k.rotate(Math.atan2(Y,X));
      const up=P(`M0 ${-w}C${l*.4} ${-w*1.1} ${l*.8} ${-w*1.05} ${l} ${-w*.95}V${w*.95}C${l*.8} ${w*1.05} ${l*.4} ${w*1.1} 0 ${w}Z`);
      const fade=q=>{const g=k.createLinearGradient(0,0,l*.8,0);g.addColorStop(.1,q+'00');g.addColorStop(1,q);return g;};
      // The sleeve grows out of the coat, so it has no edge at the shoulder.
      K.fill(up,fade(col));for(const v of [-1,1]) K.pen([l*.2,v*w,l*.5,v*w*1.1,l*.9,v*w*1.05,l*1.35,v*w*.9],9);
      K.inside(up,()=>{K.fill(`M0 ${w*1.2}V${w*.3}Q${l*.5} ${w*.55} ${l} ${w*.1}V${w*1.2}Z`,fade(dark));for(let i=0;i<9;i++){const x=l*(.45+i*.06),v=rnd(i+3);K.pen([x,-w,x+14,-w*.5,x+8,-w*.1,x-20,w*(.1+v*.4)],3+v*4,i%3?fold:INK);}});
      k.restore();
    }
    if(hand.none);else if(hand.fist){
      // Closed hand, palm side: the fingers themselves are drawn with whatever they grip.
      k.save();k.translate(wrist.x+ax/len*scale*2,wrist.y+ay/len*scale*2);k.rotate(hand.angle??angle);k.scale(scale,scale);
      const palm='M-5 -4.4C-1 -4.8 2 -6.4 6 -6.4C11 -6.4 13.4 -5 13.4 0C13.4 5 11 6.4 7 6.4C3 6.4 -1 5 -5 4.4Z',thumb='M0 -5C1 -8.6 5 -9.6 9 -9C12.4 -8.4 13 -5.4 10 -4.8C7 -4.6 5 -4 3 -2Z';
      for(const d of [palm,thumb]){K.line(d,.95);K.fill(d,skin);}
      K.inside(palm,()=>{K.soft('M-6 5C2 4 10 9 17 4V12H-6Z','#a8604a',.7,.6);K.pen([1,-5,4,-3,6,1,5,5],.5,'#a8705a');});K.pen([3,-6,6,-7.4,8,-7.4,10,-7],.4,'#a8705a');
      k.restore();
    }else drawPrintHand(K,{...hand,angle:hand.angle??angle,scale,skin,x:wrist.x+ax/len*scale*2,y:wrist.y+ay/len*scale*2});
    k.save();k.translate(wrist.x,wrist.y);k.rotate(angle);
    const L=len+60,F=Math.min(L,620),w=width,E=shoulder?len:L,end=shoulder?`C${-E-w*1.3} ${-w*1.1} ${-E-w*1.3} ${w*1.1} ${-E} ${w*1.1}`:`V${w*1.1}`,tube=P(`M0 ${-w*.7}C${-E*.3} ${-w*.9} ${-E*.6} ${-w*1.1} ${-E} ${-w*1.1}${end}C${-E*.6} ${w*1.1} ${-E*.3} ${w*.9} 0 ${w*.7}Z`);
    K.line(tube,11);K.fill(tube,col);
    K.inside(tube,()=>{
      K.fill(sleeve.bare?`M-30 ${-w*1.3}V${-w*.72}Q${-F*.12} ${-w*.55} ${-F*.24} ${-w*.62}T${-F*.5} ${-w*.6}T${-F} ${-w*.5}H${-L}V${-w*1.3}Z`:`M20 ${-w*1.3}V${-w*.4}C${-F*.2} ${-w*.1} ${-F*.35} ${-w*.7} ${-F*.5} ${-w*.35}S${-F*.8} ${-w*.1} ${-F} ${-w*.3}H${-L}V${-w*1.3}Z`,dark);
      for(let i=0;i<15;i++){const x=-30-i*F/15,v=rnd(i)*.7-.2;K.pen([x,-w*v,x-20,-w*(v-.25),x-46,-w*(v-.4),x-60-rnd(i+4)*50,-w*(v-.75)],3+rnd(i+8)*4,i%4?fold:INK);}
    });
    if(hand.none){k.restore();return;}
    if(sleeve.bare){
      // A bare arm runs straight into the hand: cover the lines where they meet.
      k.restore();k.save();k.translate(wrist.x,wrist.y);k.rotate(angle);const e=w*.7-5;K.fill(`M-34 ${-e-3}L${scale*1.2} ${-e}V${e}L-34 ${e+3}Z`,skin);k.restore();return;
    }
    const r=w*.82,band=P(`M${w*.14} ${-r}Q${w*.02} 0 ${w*.14} ${r}L${-w*.46} ${r*1.06}Q${-w*.6} 0 ${-w*.46} ${-r*1.06}Z`);
    K.fill(band,cuff);K.inside(band,()=>{for(let i=0;i<12;i++){const y=-r+i*r/6;K.pen([w*.1,y,-w*.1,y+2,-w*.25,y+3,-w*.4,y+4],1.8,'#8a8794');}K.fill(`M${w} ${-r*1.2}V${-r*.55}Q0 ${-r*.4} ${-w} ${-r*.6}V${-r*1.2}Z`,'#00000066');});
    K.line(band,5);k.restore();
  },k=>{
    // Gold on the side facing the light, pencil hatching on the other.
    const K=createPrintPen(k),tones=hand.build?.tones??['#a8604a','#d99a80','#a8705a'],reach=Math.min(len,560),nx=-ay/len,ny=ax/len,at=(u,v)=>[wrist.x-ax/len*reach*u+nx*v,wrist.y-ay/len*reach*u+ny*v];
    const [gx,gy]=at(.5,width*1.05);
    if(sleeve.flat){
      // A sliver of light along the forearm: narrow at the cuff and the elbow, broken by pen strokes.
      const far=Math.min(1.6,len/reach)-.02,edge=q=>1-.48*Math.sin(Math.PI*q)**.7,on=(q,v)=>at(.12+(far-.12)*q,v*width),steps=Array.from({length:21},(_,i)=>i/20);
      K.fill('M'+[...steps.map(q=>on(q,edge(q))),...steps.reverse().map(q=>on(q,1.06))].map(p=>p.join(' ')).join('L')+'Z',GOLD);
      for(let i=1;i<24;i++){const q=i/24,v=edge(q)-.05,l=(.12+.26*rnd(i+4))*Math.sin(Math.PI*q),[a,b]=on(q,v),[e,f]=on(q+.02,v+l);K.pen([a,b,a+(e-a)*.3,b+(f-b)*.3,a+(e-a)*.7,b+(f-b)*.7,e,f],3+2*rnd(i),INK,.7,.02);}
    }else K.glow(gx,gy,reach*.8,width*.95,GOLD,.95,angle);
    const h=hand.angle??angle,cx=wrist.x+Math.cos(h)*scale*17,cy=wrist.y+Math.sin(h)*scale*17,sx=-Math.sin(h),sy=Math.cos(h);
    if(sleeve.flat&&!hand.build?.plate){
      const on=(u,v)=>[cx+Math.cos(h)*scale*u+sx*scale*v,cy+Math.sin(h)*scale*u+sy*scale*v];
      tint(k,()=>K.light([...on(-13,7.4),...on(-6,3.4),...on(2,5.6),...on(20,4.6)],[on(20,20),on(-2,20),on(-13,9)],{n:16,len:scale*1.5,dir:[sx,sy],w:1.8,ink:tones[0]}));
    }else K.glow(cx+sx*scale*9,cy+sy*scale*9,scale*22,scale*5.5,GOLD,.72,h);
    K.glow(cx-sx*scale*8,cy-sy*scale*8,scale*20,scale*4,tones[1],.35,h);
    for(let i=0;i<22;i++){const u=-8+i*1.1,X=v=>cx+Math.cos(h)*scale*u+sx*scale*v,Y=v=>cy+Math.sin(h)*scale*u+sy*scale*v;K.pen([X(-9),Y(-9),X(-7.5),Y(-7.5)+3,X(-6),Y(-6)+5,X(-4.6-rnd(i)*2),Y(-4.6-rnd(i)*2)+8],1.5,tones[2]);}
  });
}

const veils=[];
/** Draws something as a ghost: bone-white where it was pale, near black in the shadows, slightly
 * see-through, with a faint cold light round it. tint is the cast of the pale parts; halo is the light's size.
 * melt [y0,y1] fades it away between two heights: gone at y0, whole at y1. */
export function drawSpectral(c,draw,{tint='#b4bab0',alpha=.94,melt=null,halo=12,under=null}={}) {
  const {width,height}=c.canvas,T=c.getTransform();
  for(const i of [0,1]){veils[i]??=document.createElement('canvas').getContext('2d',{willReadFrequently:true});const v=veils[i];if(v.canvas.width!==width||v.canvas.height!==height){v.canvas.width=width;v.canvas.height=height;}v.setTransform(1,0,0,1,0,0);v.globalAlpha=1;v.globalCompositeOperation='source-over';v.clearRect(0,0,width,height);}
  const [a,b]=veils;a.save();a.setTransform(T);draw(a);a.restore();
  b.save();b.drawImage(a.canvas,0,0);b.globalCompositeOperation='color';b.fillStyle=tint;b.fillRect(0,0,width,height);
  // Multiplied by itself, the middle tones sink into shadow and only the pale parts stay.
  b.globalCompositeOperation='multiply';b.globalAlpha=.75;b.drawImage(b.canvas,0,0);b.globalAlpha=1;b.fillStyle='#f6f6e8';b.fillRect(0,0,width,height);
  b.globalCompositeOperation='screen';b.fillStyle='#0a2329';b.fillRect(0,0,width,height);
  b.globalCompositeOperation='destination-in';b.drawImage(a.canvas,0,0);
  if(melt){b.setTransform(T);const g=b.createLinearGradient(0,melt[0],0,melt[1]);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');b.fillStyle=g;b.fillRect(-1e5,-1e5,2e5,2e5);}
  b.restore();
  // under [colour, strength] quiets a busy background behind someone who is fading
  if(under){a.save();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-in';a.fillStyle=under[0];a.fillRect(0,0,width,height);a.restore();c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha*=under[1];c.drawImage(a.canvas,0,0);c.restore();}
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha*=alpha;c.shadowColor='#9adfd0';c.shadowBlur=halo*Math.hypot(T.a,T.b);c.drawImage(b.canvas,0,0);c.restore();
}

/** One person from the shoulders up. `who` holds the design (see lotr-print.js), `pose` how it moves.
 * who.wear(K,pose) draws neck and clothes; who.over(K,pose) goes on top of the head.
 * who.pen(ctx) can supply another pen, with its own colours, shadeFace(face,shape), shadeProfile(S,pose), nose(face),
 * shadeFinger(at,slim) and coat({wide},detail). who.arm(ctx,arm) draws arms its own way from drawPrintArm's options. */
export function drawPrintPerson(ctx,who,pose={}) {
  // A ghost is drawn as they were in life, then turned spectral. Pose alive:true shows them living.
  if(who.ghost&&!pose.alive&&!pose.veiled){drawSpectral(ctx,k=>drawPrintPerson(k,who,{...pose,veiled:true}));return;}
  // who.rest is the person's usual face: added to every mood (lid multiplies).
  const p={...REST,...pose};for(const [k,v] of Object.entries(who.rest??{})) p[k]=k==='lid'?p.lid*v:p[k]+v;
  const K=who.pen?.(ctx)??createPrintPen(ctx),{c,fill,line,inside,pen}=K,face=who.face??{},hair=who.hair;
  // The head rides on the shoulders.
  p.x+=p.turn*52;p.y-=p.shrug*.35;
  if(who.own){who.own(K,p);return;}
  // How far the head has moved from the shoulders at the top of the neck, so the neck can lean after it.
  K.neck=p.x-p.turn*62-170*Math.sin(p.roll);
  const breath=3*Math.sin(p.t*1.9);
  const head=fn=>{c.save();c.translate(540+p.x,930+p.y+breath*.6);c.rotate(p.tilt);c.translate(-540,-930);fn();c.restore();};
  const shift=(k,fn)=>{c.save();c.translate(p.look*k,0);fn();c.restore();};
  const locks=(list,k=1,s=1,set=hair)=>{
    c.save();c.translate(540+p.look*6*k,0);c.scale(s,1);c.translate(-540,0);
    list.forEach(([q,w,own],i)=>{
      // Tips move most; every lock keeps its own beat.
      const sway=(Math.sin(p.t*2.1+i*1.7)*5+Math.sin(p.t*3.7+i*.9)*2.5)*p.wind-p.gust*(26+10*rnd(i)),r=q.slice();
      r[4]+=sway*.45;r[6]+=sway;r[7]-=Math.abs(p.gust)*8;
      K.lock(r,w,i+1+(set?.seed??0),{...set,...own});
    });
    c.restore();
  };
  if(p.view){
    // Seen from the side: view 1 looks right, -1 left. A lowered gaze becomes a nod.
    const flip=()=>{c.translate(540,0);c.scale(p.view,1);c.translate(-540,0);};
    const turned=fn=>{c.save();c.translate(540+p.x,930+p.y+breath*.6);c.scale(p.view,1);c.rotate(p.tilt*.8+p.gazeY*.2);c.translate(-540,-930);fn();c.restore();};
    const strands=(list,set)=>locks(list,0,1,set),world=fn=>{c.save();flip();fn();c.restore();};
    if(who.behind) turned(()=>world(()=>who.behind(K,p)));
    if(who.side?.back) turned(()=>strands(who.side.back,hair));
    c.save();moveTorso(c,p);c.translate(0,breath);who.wear?.(K,p);c.restore();
    turned(()=>drawPrintProfile(K,who,p,strands,world));
    return;
  }
  if(who.behind) head(()=>who.behind(K,p));
  if(hair?.back) head(()=>locks(hair.back,-1));
  c.save();moveTorso(c,p);c.translate(0,breath);who.wear?.(K,p);c.restore();
  const shape=faceShape(face.shape,p.open*46+(p.shout??0)*66),skin=face.skin??SKIN;
  head(()=>{
    if(!face.hideEars) drawEars(K,face,p);
    if(face.chins){
      const under=P('M392 860C410 962 480 1004 546 1004C614 1004 682 960 700 860Z');fill(under,skin);
      inside(under,()=>{fill('M640 850H720V1010H560C620 990 650 930 640 850Z',GOLD);K.glow(545,950,170,34,'#a8684e',.75);fill('M650 900C668 960 610 1000 560 1010H720V880Z',INK);
        for(let i=0;i<26;i++){const y=16*Math.sin(i/25*3);pen([436+i*8,958+y,438+i*8,966+y,441+i*8,973+y,445+i*8,982+y],1.4,'#8c5a48');}});
      line(under,3.2);
    }
    fill(shape.path,skin);
    inside(shape.path,()=>{shadeFace(K,face,shape);face.marks?.(K,p);});
    line(shape.path,2.8,'#1c0c0a');
    shift(17,()=>{for(const s of [0,1]) drawEye(K,s,face,p);
      const f=clamp(1-p.brow*1.2);if(f>.1){K.soft('M528 566C524 584 526 600 532 612L550 612C556 600 558 584 554 566Z','#a8705a',6,.45*f);pen([533,574,529,586,530,598,534,606],1.7*f,'#7c4a3a');pen([550,570,553,584,552,596,549,606],1.7*f,'#7c4a3a');}});
    shift(19,()=>drawMouth(K,face,p));
    if(hair?.beard) shift(12,()=>locks(hair.beard,0,1,{...hair,...hair.beardSet}));
    if(hair?.beard) shift(19,()=>drawMouth(K,face,p));
    if(hair?.tache) shift(19,()=>locks(hair.tache,0,1,{...hair,...hair.beardSet}));
    shift(27,()=>drawNose(K,face));
    shift(17,()=>{for(const s of [0,1]) drawBrow(K,s,face,p);});
    if(hair?.cap) shift(6,()=>{c.save();c.translate(540,0);c.scale(hair.wide??1,1);c.translate(-540,0);fill(hair.cap,hair.capCol??INK);c.restore();});
    if(hair?.front) locks(hair.front,1,hair.wide??1);
    who.over?.(K,p);
  });
}

/** Paper grain over the finished picture. The same speckle every frame, like printed stock. */
let grain=null;
export function drawPrintGrain(ctx,{W,H,strength=1}) {
  if(!grain){
    grain=document.createElement('canvas');grain.width=grain.height=512;
    // Kept in main memory like the stage: drawn from the graphics card, it can cost a heavy scene its whole canvas
    const g=grain.getContext('2d',{willReadFrequently:true}),img=g.createImageData(512,512),d=img.data;
    for(let i=0,n=1;i<d.length;i+=4){
      n^=n<<13;n^=n>>>17;n^=n<<5; // xorshift: no visible rows or columns
     
      const v=(((n^(n>>>9))>>12)&255)/255-.5,col=v>0?255:0;d[i]=d[i+1]=d[i+2]=col;d[i+3]=Math.abs(v)*46+(((n>>20)&63)===0?26:0);
    }
    g.putImageData(img,0,0);
  }
  ctx.save();ctx.globalAlpha=clamp(strength);
  for(let y=0;y<H;y+=512) for(let x=0;x<W;x+=512) ctx.drawImage(grain,x,y);
  ctx.restore();
}

/* Backgrounds. All fill W x H, stand on `ground` and are lit from the right. */
const PUFFS=new Map();
/** A billowing cloud, painted once per colour and shape. */
function puff(col,lit,deep,i) {
  const key=`${col}${lit}${deep}${i}`;if(PUFFS.has(key)) return PUFFS.get(key);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=300;
  const {c,fill,inside,glow,pen}=createPrintPen(canvas.getContext('2d',{willReadFrequently:true})),r=118,p=new Path2D();c.translate(150,150);
  for(let j=0;j<=90;j++){const a=j/90*6.2832,q=r*(.88+.1*Math.sin(a*3+i*2)+.09*Math.abs(Math.sin(a*2.5+i))+.05*Math.abs(Math.sin(a*6+i*3)));p[j?'lineTo':'moveTo'](q*Math.cos(a),q*.74*Math.sin(a));}
  fill(p,col);
  inside(p,()=>{glow(-r*.3,-r*.45,r*.85,r*.55,lit,.75);glow(r*.25,r*.55,r*1.15,r*.75,deep,.97);
    // Folds inside the smoke
    for(let k=0;k<3;k++){const x=(rnd(i*7+k)-.5)*r*1.1,y=(rnd(i*7+k+3)-.4)*r*.7;glow(x,y,r*.42,r*.3,k%2?deep:lit,.55);}
    for(let k=0;k<16;k++){const x=(k/16-.5)*r*1.5,y=r*(.16+rnd(k+i)*.22);pen([x,y,x+8,y+7,x+18,y+9,x+28,y+5],1.4,deep);}});
  PUFFS.set(key,canvas);return canvas;
}
const wrap=v=>v-Math.floor(v);
/** Smoke that travels: puffs cross the whole width and come round again off-screen. speed is widths per second. */
export function drawRollingSmoke(c,{W,y,count,seed=0,t,colors,size=1,spread=300,speed=.03,flat=.75,dip=0}) {
  for(let i=0;i<count;i++){
    const k=(.55+rnd(i+seed+80)*.75)*size,m=150*k,u=wrap(rnd(i+seed)+t*speed*(.75+.5*rnd(i+seed+20)));
    const x=-m+u*(W+2*m),yy=y+rnd(i+seed+40)*spread-Math.abs(u-.5)*2*dip+Math.sin(t*.7+i*1.7)*16*k,b=1+.09*Math.sin(t*1.1+i*2.3),[col,lit,deep]=colors[i%colors.length];
    c.save();c.translate(x,yy);c.rotate(.22*Math.sin(t*.55+i));c.drawImage(puff(col,lit,deep,i%5),-m*b,-m*flat/b,2*m*b,2*m*flat/b);c.restore();
  }
}
/** A column of smoke pouring up from (x,y) and leaning with the wind. It is born and ends out of sight. */
export function drawSmokePlume(c,{x,y,count=26,seed=0,t,colors,size=1,rate=.07,lean=.25}) {
  const all=Array.from({length:count},(_,i)=>({i,n:Math.floor(i/count+t*rate),u:wrap(i/count+t*rate)})).sort((a,b)=>b.u-a.u);
  for(const {i,n,u} of all){
    const v=rnd(i+seed+n*31),m=(46+190*u**.8)*size*(.8+.4*v),Y=y+m-u*(y+3*m),X=x+lean*(y-Y)*u+(v-.5)*150*size*(.3+u)+Math.sin(t*.9+i)*10,[col,lit,deep]=colors[i%colors.length];
    c.save();c.translate(X,Y);c.rotate((v-.5)*.5+.18*Math.sin(t*.8+i*1.4));c.drawImage(puff(col,lit,deep,i%5),-m,-m*.92,2*m,1.84*m);c.restore();
  }
}
/** Sparks carried up and across, each with a short glowing tail. size sets how near they are;
 * clear {x,y,rx,ry} is an oval they fade out of, to keep faces clean. */
export function drawEmbers(c,{W,H,t,count=50,seed=0,size=1,rate=.12,wind=.3,clear=null}) {
  const K=createPrintPen(c);
  for(let i=0;i<count;i++){
    const f=t*rate*(.7+.6*rnd(i+seed))+rnd(i+seed+60),n=Math.floor(f),u=f-n,v=rnd(i+seed+n*17),z=(1.6+3.6*rnd(i+seed+30)**2)*size;
    const at=q=>[W*(v*1.3-.3+wind*q)+Math.sin(q*9+i*2)*26*size,H*(1.02-(.5+.55*rnd(i+seed+90))*q)+Math.sin(q*14+i)*12*size],[x,y]=at(u),[a,b]=at(u-.022);
    const life=Math.min(1,u*7,(1-u)*3.2)*(.62+.38*Math.sin(t*(7+rnd(i)*6)+i*3))*fadeOut(clear,x,y);if(life<=.02) continue;
    c.save();c.globalAlpha*=life;K.glow(x,y,z*4.6,z*4.6,'#ff5a14',.75);K.line(`M${a} ${b}L${x} ${y}`,z,'#ff8a2a');c.fillStyle='#fff0b0';c.beginPath();c.arc(x,y,z*.72,0,7);c.fill();c.restore();
  }
}
const fadeOut=(clear,x,y)=>clear?Math.max(0,Math.min(1,(Math.hypot((x-clear.x)/clear.rx,(y-clear.y)/clear.ry)-1)*5)):1;
/** Flecks of ash sinking and turning. */
export function drawAsh(c,{W,H,t,count=40,seed=0,size=1,rate=.09,col='#cbb9a8',clear=null}) {
  for(let i=0;i<count;i++){
    const f=t*rate*(.7+.6*rnd(i+seed))+rnd(i+seed+60),n=Math.floor(f),u=f-n,v=rnd(i+seed+n*17),z=(2+4*rnd(i+seed+30)**2)*size,x=W*(v*1.2-.1+.12*u)+Math.sin(u*11+i)*34*size,y=H*(1.1*u-.05),a=fadeOut(clear,x,y)*Math.min(1,u*8,(1-u)*8);
    if(a<=0) continue;c.save();c.globalAlpha*=.75*a;c.translate(x,y);c.rotate(t*(.8+rnd(i))+i);c.fillStyle=i%3?col:'#6a5a58';c.beginPath();c.ellipse(0,0,z*1.5,z*(.25+.55*Math.abs(Math.sin(t*1.7+i))),0,0,7);c.fill();c.restore();
  }
}
/** Small lights that wander and blink. */
export function drawFireflies(c,{x=0,y=0,W,H,t,count=24,seed=0,size=1,clear=null}) {
  const K=createPrintPen(c);
  for(let i=0;i<count;i++){
    const X=x+W*rnd(i+seed)+Math.sin(t*(.5+rnd(i)*.5)+i*3)*46*size,Y=y+H*rnd(i+seed+40)+Math.cos(t*(.6+rnd(i+9)*.5)+i*5)*30*size,a=Math.max(0,Math.sin(t*(1.1+rnd(i+20))+i*2.4))**1.5*fadeOut(clear,X,Y);
    if(a<=.02) continue;c.save();c.globalAlpha*=a;K.glow(X,Y,26*size,26*size,'#d8f05a',.7);c.fillStyle='#fbffc8';c.beginPath();c.arc(X,Y,3.4*size,0,7);c.fill();c.restore();
  }
}
/** Birds gliding across on slow curves, flapping in bursts. */
export function drawBirds(c,{W,y,t,count=6,seed=0,size=1,speed=.05,spread=200,col='#fbf4e4',edge=INK}) {
  const K=createPrintPen(c);
  for(let i=0;i<count;i++){
    const d=i%3===2?-1:1,q=wrap(rnd(i+seed)+t*speed*(.8+.5*rnd(i+seed+5))),X=W*(d>0?q*1.2-.1:1.1-q*1.2),Y=y+spread*rnd(i+seed+9)+Math.sin(t*.8+i*2)*24*size,k=(18+16*rnd(i+seed+3))*size;
    const beat=.5+.5*Math.sin(t*.9+i*4),f=Math.sin(t*9+i*2)*beat*.8+.25*(1-beat),tip=-k*.9*f,mid=-k*(.45+.35*f),tilt=d*Math.cos(t*.8+i*2)*.14;
    c.save();c.translate(X,Y);c.rotate(tilt);const wing=`M${-k*1.6} ${tip}Q${-k*.8} ${mid} 0 0Q${k*.8} ${mid} ${k*1.6} ${tip}`;
    K.line(wing,k*.3,edge);K.line(`M${-d*k*.3} ${k*.05}L${d*k*.42} ${k*.02}`,k*.42,edge);K.line(wing,k*.15,col);K.line(`M${-d*k*.28} ${k*.05}L${d*k*.4} ${k*.02}`,k*.26,col);c.restore();
  }
}
/** A long pennant on a pole, rippling away from (x,y), the top of the pole. */
export function drawBanner(c,{x,y,pole=90,length=150,height=44,t,seed=0,col='#c4161c',trim=GOLD,dir=1}) {
  const K=createPrintPen(c),N=9,at=(u,v)=>{const a=8+u*length*.12;return [x+dir*u*length*(.96+.04*Math.sin(t*3+seed)),y+6+v*height*(1-.55*u)+height*.27*u+Math.sin(u*7-t*6+seed)*a*u+u*u*height*.35];};
  K.line(`M${x} ${y-8}V${y+pole}`,8,INK);const top=[],low=[];for(let i=0;i<=N;i++){top.push(at(i/N,0));low.unshift(at(i/N,1));}
  const notch=at(.8,.5),d='M'+[...top,notch,...low].map(q=>q.join(' ')).join('L')+'Z';K.fill(d,col);
  K.inside(d,()=>{for(let i=0;i<N;i++){const u=i/N,k=Math.cos(u*7-t*6+seed);if(k<0){const [a,b]=at(u,-.1),[e,f]=at(u+.11,-.1),[g,h]=at(u+.11,1.1),[m,n]=at(u,1.1);c.save();c.globalAlpha*=-k*.5;K.fill(`M${a} ${b}L${e} ${f}L${g} ${h}L${m} ${n}Z`,INK);c.restore();}}});
  K.line('M'+top.map(q=>q.join(' ')).join('L'),3.4,trim);K.line(d,4);c.fillStyle=trim;c.beginPath();c.arc(x,y-10,7,0,7);c.fill();
}
/** Thin smoke curling up from a chimney and fading. */
export function drawChimneySmoke(c,{x,y,height=420,size=1,t,seed=0,col='#d8e6d8'}) {
  const K=createPrintPen(c);
  for(let i=0;i<22;i++){const u=wrap(i/22+t*.075),X=x+u*height*.3+Math.sin(u*8-t*1.1+seed)*46*u*size;K.glow(X,y-u*height,(12+60*u)*size,(16+46*u)*size,col,.5*Math.min(1,u*9)*(1-u)**1.3);}
}
/** Where the Eye is looking: 0 high and far, 1 down across the land. It rests, then swings. */
export const eyeSweep=t=>{const f=wrap(t/7.2+.04)*2,q=f<1?f:2-f,v=Math.max(0,Math.min(1,(q-.12)/.76));return v*v*(3-2*v);};
const CRIMSON=[['#5c0713','#c43a2a','#160206'],['#8f0d1c','#ee5a3a','#1c0206'],['#b8151f','#f8804a','#2c040a']];
const ASH=[['#241016','#6a2024','#050204'],['#3a0f16','#a82c22','#0a0204'],['#14090d','#4a181c','#020102']];
function sky(K,W,H,stops,seed=0,mottle=[]) {
  const {c,glow,pen}=K,g=c.createLinearGradient(0,0,0,H);stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));c.fillStyle=g;c.fillRect(0,0,W,H);
  mottle.forEach((col,k)=>{for(let i=0;i<16;i++) glow(rnd(seed+i+k*50)*W,rnd(seed+i+k*50+20)*H*.8,W*(.08+rnd(i+k)*.16),H*(.02+rnd(i+9)*.05),col,.42,-.2);});
  for(let i=0;i<60;i++){const x=rnd(i+seed)*W,y=rnd(i+seed+60)*H*.7;pen([x-W*.2,y,x,y-20,x+W*.1,y+16,x+W*.28,y-8],5+rnd(i+7)*12,i%2?'#ffffff10':'#00000022');}
}
function rays(K,W,X,Y,t,col='#f7d64a') {
  const {fill,line}=K,R=W*2+1600;
  for(let i=0;i<14;i++){const a=i/14*6.283+t*.012,w=.075+.05*rnd(i+3)+.008*Math.sin(t*1.7+i),p=`M${X} ${Y}L${X+R*Math.cos(a-w)} ${Y+R*Math.sin(a-w)}L${X+R*Math.cos(a+w)} ${Y+R*Math.sin(a+w)}Z`;fill(p,col);line(p,2,'#a86f10');}
}
/** Square keep lit gold from the right, w wide, standing on y. */
function keep(K,x,y,w,h,seed=0) {
  const {fill,line,inside,pen}=K,a=w*.12,m=w/5,p=[`M${x} ${y}V${y-h}L${x-a} ${y-h-w*.2}V${y-h-w*.62}`];
  for(let i=0;i<5;i++){const X=x-a+(w+2*a)*i/5,n=(w+2*a)/5;p.push(`H${X+n*.62}V${y-h-w*.46}H${X+n}V${y-h-w*.62}`);}
  p.push(`H${x+w+a}V${y-h-w*.2}L${x+w} ${y-h}V${y}Z`);const d=p.join('');
  fill(d,'#d9a21b');inside(d,()=>{
    fill(`M${x-a} ${y-h-w}H${x+w*.38}L${x+w*.44} ${y}H${x-a}Z`,'#2a1408');
    for(let i=0;i<h/11;i++){const X=x+w*(.46+rnd(i+seed)*.4),Y=y-h+i*11;pen([X,Y,X+w*.08,Y+2,X+w*.16,Y+3,X+w*.24,Y+3],1.7,'#7a4a08');}
    for(let r=0;r<h/84-1;r++) for(let k=0;k<2;k++){const X=x+w*(.54+k*.22),Y=y-h+90+r*84;fill(`M${X} ${Y}v-34q${w*.06} -18 ${w*.12} 0v34z`,'#1a0a06');}
    fill(`M${x-a} ${y-h}H${x+w+a}V${y-h+13}H${x-a}Z`,'#5e3406');});
  line(d,4);
}
const contour=(K,d,col='#0d090b')=>{K.line(d,9,'#e8d2ae');K.fill(d,col);};
export const PRINT_BACKDROPS={
  fortress(K,{W,H,t,ground}){
    sky(K,W,H,['#0f1f6e','#1f3fae','#3a63cc'],0);rays(K,W,W*.52,ground*.4,t*4);K.glow(W*.52,ground*.4,W*.34,W*.34,'#fff0a0',.55+.15*Math.sin(t*1.4));
    const wide=W>H;drawRollingSmoke(K.c,{W,y:ground*(wide?.62:.52),count:Math.round(W/12),seed:11,t,colors:CRIMSON,size:1.5,spread:420,dip:170,flat:1,speed:.016});
    K.fill(`M0 ${ground*.86}H${W}V${H}H0Z`,'#1c0206');
    for(const [u,h,w] of [[.1,.5,.115],[.27,.3,.09],[.74,.34,.09],[.86,.58,.13]]){
      const X=W*u-(W>H?60:0),B=Math.min(170,W*w),h2=ground*h*(wide?1.3:1),k=B/150;
      drawBanner(K.c,{x:X+B*.5,y:ground-h2-B*.62-120*k,pole:150*k,length:190*k,height:58*k,t,seed:u*40,col:h>.4?PRINT.red:PRINT.cobalt,dir:u>.8?-1:1});keep(K,X,ground,B,h2,u*99);
    }
    drawBirds(K.c,{W,y:ground*.1,t,count:7,seed:20,size:1.1,spread:ground*.26,col:INK,edge:INK,speed:.045});
    drawRollingSmoke(K.c,{W,y:ground*(wide?.9:.76),count:Math.round(W/16),seed:700,t,colors:CRIMSON,size:1.9,spread:H-ground*.76,dip:60,flat:1,speed:.034});
  },
  harbor(K,{W,H,t,ground,black=false}){
    const {fill,line,pen,glow}=K,s=ground/1500;sky(K,W,H,['#8e1a10','#d8391a','#e8662a'],40,['#5c0a0a','#f08a3a']);
    drawRollingSmoke(K.c,{W,y:ground*.05,count:Math.round(W/110),seed:60,t,colors:[['#a8280f','#f08a3a','#6a1008'],['#c43a14','#ffb05a','#7c1408']],size:1.7,spread:ground*.42,speed:.02,flat:.26});
    glow(W*.5,ground*.62,W*.5,ground*.16,'#ffd07a',.9);
    // The sun going down in the West
    const sunX=W*(W>H?.33:.5),sun=new Path2D();sun.arc(sunX,ground*.84,ground*.12,0,7);glow(sunX,ground*.84,ground*.3,ground*.3,'#ffe07a',.6+.1*Math.sin(t*1.3));fill(sun,'#ffe9a0');
    drawBirds(K.c,{W,y:ground*.08,t,count:8,seed:44,size:1.25*Math.max(.7,s),spread:ground*.5,speed:.06});
    // White ships, as at the Grey Havens; black: the Corsairs' black-sailed fleet at Pelargir
    for(const [X,k,f] of [[W*.17,1,1],[W*.86,.8,-1]]){
      const b=ground*.93+11*s*Math.sin(t*1.1+k*5),x=v=>X+f*v*s*k,y=v=>b-v*s*k,air=26*Math.sin(t*1.5+k*4)+10*Math.sin(t*3.7+k);
      // Each ship rolls slowly about its waterline.
      K.c.save();K.c.translate(X,b);K.c.rotate(.026*Math.sin(t*.9+k*7));K.c.translate(-X,-b);
      drawBanner(K.c,{x:X,y:y(1330)-20*s,pole:40*s,length:170*s*k,height:46*s*k,t,seed:k*9,col:'#e8d2ae',trim:'#e8d2ae',dir:f});
      contour(K,`M${x(-230)} ${y(150)}Q${x(0)} ${y(70)} ${x(250)} ${y(190)}Q${x(190)} ${y(-40)} ${x(150)} ${y(-90)}H${x(-150)}Q${x(-220)} ${y(20)} ${x(-230)} ${y(150)}Z`,black?'#2a1a1c':'#ddd4c0');
      contour(K,`M${x(-14)} ${y(90)}L${x(-7)} ${y(1330)}H${x(7)}L${x(14)} ${y(90)}Z`);contour(K,`M${x(-210)} ${y(1010)}L${x(210)} ${y(1040)}V${y(1052)}L${x(-210)} ${y(1022)}Z`);contour(K,`M${x(-160)} ${y(640)}L${x(170)} ${y(664)}V${y(676)}L${x(-160)} ${y(652)}Z`);
      for(const [a,h,e,g] of [[0,1300,-225,150],[0,1300,245,180],[-205,1015,-228,150],[205,1040,245,180],[0,1010,-120,110],[0,1010,130,130]]) line(`M${x(a)} ${y(h)}L${x(e)} ${y(g)}`,3.4*k);
      for(let i=0;i<13;i++) line(`M${x(-14-i*16)} ${y(1230-i*82)}L${x(-60-i*12.6)} ${y(1000-i*62)}`,2);
      fill(`M${x(-190)} ${y(1008)}Q${x(-90+air)} ${y(860)} ${x(-160)} ${y(660)}Q${x(air)} ${y(640-air*.5)} ${x(165)} ${y(676)}Q${x(120+air*1.4)} ${y(880)} ${x(200)} ${y(1034)}Z`,black?'#1c1218':'#f1e8d2');
      for(let i=0;i<14;i++) pen([x(-150+i*24),y(990),x(-120+i*20+air),y(900),x(-126+i*20+air),y(790),x(-140+i*22),y(676)],2.4,black?'#c43a14':'#b08d62');
      K.c.restore();
    }
    // Sea: solid black cut with chalk light
    const swell=Array.from({length:25},(_,i)=>`L${W*i/24} ${ground*.9+Math.sin(i*1.3+t*1.4)*5+Math.sin(i*.7-t*.9)*5}`).join('');fill(`M0 ${H}${swell}L${W} ${H}Z`,'#0d090b');
    // The sun's path, broken by the swell
    for(let i=0;i<26;i++){const v=i/26,l=W*(.03+.09*v)*(.55+.45*Math.sin(t*2.6+i*1.9)),X=sunX+Math.sin(t*1.3+i*2.2)*W*.02*(1+v),y=ground*.912+v*(H-ground*.92);pen([X-l,y,X-l*.3,y-4,X+l*.3,y+4,X+l,y],3+v*9,i%2?'#ffd07a':'#e8662a');}
    for(let i=0;i<90;i++){const v=rnd(i+20),x=W*(wrap(rnd(i)+t*(.006+.02*v))*1.3-.15),y=ground*.905+v*(H-ground*.9)+Math.sin(t*1.5+i)*6*(.4+v),l=W*(.03+v*.09);pen([x-l,y,x-l*.3,y-5,x+l*.3,y+6,x+l,y],2+v*8,i%5?'#f1e2c4':'#e8662a');}
  },
  village(K,{W,H,t,ground}){
    const {fill,line,pen,glow,inside,c}=K;sky(K,W,H,['#0b1a33','#14424c','#3f7a5a'],80,['#0a1020','#5fae7a']);
    for(let i=0;i<70;i++){c.globalAlpha=.35+.65*Math.max(0,Math.sin(t*(1+rnd(i)*2)+i*3));c.fillStyle='#fbf4d6';c.beginPath();c.arc(W*rnd(i+900),ground*.62*rnd(i+970),1.4+2.6*rnd(i+940)**3,0,7);c.fill();}c.globalAlpha=1;
    c.fillStyle='#fbf4d6';c.beginPath();c.arc(W*.2,ground*.2,ground*.045,0,7);c.fill();glow(W*.2,ground*.2,ground*.16,ground*.16,'#fbf4d6',.5);
    drawRollingSmoke(c,{W,y:ground*.08,count:Math.round(W/90),seed:200,t,speed:.022,colors:[['#1f5a4c','#8fd0a0','#0a1c22'],['#2c6e58','#b0e0a8','#0c2428']],size:2.1,spread:ground*.3,flat:.42});
    // Chalk-yellow hill rising behind, then dark green folds with round doors
    const X=W*.76,h=ground*.5,hill=`M${X-W*.42} ${ground}C${X-W*.3} ${ground-h*.4} ${X-W*.2} ${ground-h*.5} ${X-W*.13} ${ground-h*.95}Q${X} ${ground-h*1.16} ${X+W*.11} ${ground-h*.92}C${X+W*.2} ${ground-h*.5} ${X+W*.34} ${ground-h*.34} ${X+W*.5} ${ground}Z`;
    fill(hill,'#efd86a');inside(hill,()=>{fill(`M${X-W*.5} ${ground}V${ground-h*1.3}H${X-W*.06}C${X-W*.12} ${ground-h*.7} ${X-W*.02} ${ground-h*.4} ${X-W*.08} ${ground}Z`,'#8a6a1c');
      for(let i=0;i<110;i++){const x=X+(rnd(i)-.5)*W*.8,y=ground-rnd(i+50)*h*1.05;pen([x,y,x+5,y+20,x+2,y+44,x+9,y+64+rnd(i)*40],2.4,i%3?'#8a6a1c':'#fff6c0');}});line(hill,4);
    for(const [u,v,r] of [[.1,.86,.42],[.95,.88,.4],[.5,.93,.7]]){
      const x=W*u,y=ground*v,R=Math.min(W*r,900),p=`M${x-R} ${H}C${x-R*.8} ${y+40} ${x-R*.4} ${y-R*.28} ${x} ${y-R*.28}S${x+R*.8} ${y+40} ${x+R} ${H}Z`;
      // Chimney behind the crest, with the evening fire going
      const q=u<.3?.24:u>.7?-.24:-.32,cx=x+R*q,cy=y-R*.28+R*q*q*.35,z=Math.min(1,R/420);
      drawChimneySmoke(c,{x:cx,y:cy-62*z,height:ground*.34,size:z,t:t+u*20,seed:u*9});contour(K,`M${cx-20*z} ${cy+60}V${cy-52*z}H${cx-27*z}V${cy-66*z}H${cx+27*z}V${cy-52*z}H${cx+20*z}V${cy+60}Z`,'#7c2a1c');
      fill(p,'#1f5a34');inside(p,()=>{glow(x+R*.4,y-R*.1,R*.5,R*.3,GOLD,.8);fill(`M${x-R} ${H}V${y-R*.3}H${x-R*.3}C${x-R*.4} ${y+60} ${x-R*.2} ${y+160} ${x-R*.3} ${H}Z`,'#071a12');
        for(let i=0;i<120;i++){const X=x+(rnd(i+u*70)-.5)*2*R,Y=y-R*.25+rnd(i+90)*(H-y+R*.2);pen([X,Y,X+3,Y-10,X+5+6*Math.sin(t*1.8+X*.012),Y-20,X+10+13*Math.sin(t*1.8+X*.012),Y-30],3,i%4?'#0b2a18':'#8fc46a');}});line(p,4);
      const D=Math.min(62,R*.13);c.fillStyle='#e8c860';c.beginPath();c.arc(x+R*.05,y-R*.05,D*1.22,0,7);c.fill();line((()=>{const q=new Path2D();q.arc(x+R*.05,y-R*.05,D*1.22,0,7);return q;})(),4);
      const door=new Path2D(),bagEnd=u===.5;door.arc(x+R*.05,y-R*.05,D,0,7);fill(door,bagEnd?'#2f8a3c':'#a81c1e');inside(door,()=>{for(let i=0;i<7;i++) line(`M${x+R*.05-D+i*D/3} ${y-R*.05-D}V${y-R*.05+D}`,3,bagEnd?'#0c3a1a':'#4a0a0e');});line(door,4);c.fillStyle=GOLD;c.beginPath();c.arc(x+R*.05,y-R*.05,D*.13,0,7);c.fill();
      // Firelight in a round window
      const wx=x+R*.05+(u>.7?-1:1)*D*2.5,wy=y-R*.03,lit=.8+.12*Math.sin(t*4.3+u*30)+.08*Math.sin(t*9.7+u*50),pane=new Path2D();pane.arc(wx,wy,D*.5,0,7);glow(wx,wy,D*1.7*lit,D*1.5*lit,'#ffb03a',.75*lit);fill(pane,'#ffd86a');line(`M${wx-D*.5} ${wy}H${wx+D*.5}M${wx} ${wy-D*.5}V${wy+D*.5}`,4,'#5e3406');line(pane,6);
    }
    drawFireflies(c,{y:ground*.6,W,H:H-ground*.6,t,count:Math.round(W/38),seed:810});
  },
  'dark tower'(K,{W,H,t,ground}){
    const {fill,line,pen,glow,inside,c}=K;sky(K,W,H,['#3a0a0c','#b8240f','#e8541c'],120,['#1c0406','#f07a2c']);
    const x=W*.8,w=Math.min(W*.13,190),top=ground*.275,L=v=>x+v*w;
    glow(x-w,ground*.27,w*4.4,ground*.2,'#ff8a2a',.6);
    // Far bank, then a plume from the fire beyond the ridge, then a nearer bank rolling faster.
    drawRollingSmoke(c,{W,y:ground*.1,count:Math.round(W/75),seed:300,t,colors:[ASH[0],ASH[1],CRIMSON[0]],size:1.9,spread:ground*.36,speed:.022});
    glow(W*.16,ground*.82,W*.3,ground*.2,'#ffb03a',.75+.15*Math.sin(t*2.3)+.08*Math.sin(t*5.1));
    drawSmokePlume(c,{x:W*.13,y:ground*.94,seed:500,t,colors:[ASH[1],ASH[0],ASH[2]],size:Math.min(1.35,W/1300+.25)});
    // The beam lies over the smoke it lights; the tower stands in front of it.
    const sw=eyeSweep(t),pulse=.82+.1*Math.sin(t*3.1)+.08*Math.sin(t*7.7),a=Math.PI-.24+.62*sw,R=W*1.35,wide=1+.35*Math.sin(Math.PI*sw);
    const B=(g,k=R)=>`${x+k*Math.cos(g)} ${top-k*Math.sin(g)}`;
    c.save();c.globalCompositeOperation='screen';
    for(const [half,alpha,col] of [[.125,.3,'#ff5a14'],[.07,.42,'#ff8a2a'],[.026,.8,'#ffe07a']]){
      const g=c.createLinearGradient(x,top,x+R*Math.cos(a),top-R*Math.sin(a));g.addColorStop(0,col);g.addColorStop(.45,col+'b0');g.addColorStop(1,col+'00');
      c.globalAlpha=alpha*pulse;c.fillStyle=g;c.fill(P(`M${x} ${top}L${B(a+half*wide)}L${B(a-half*wide)}Z`));
    }
    // Motes of lit smoke along the beam
    for(let i=0;i<16;i++){const k=wrap(rnd(i+610)+t*.05)*R*.9,g=a+(rnd(i+640)-.5)*.13*wide;glow(x+k*Math.cos(g),top-k*Math.sin(g),w*(.3+rnd(i)*.5),w*.16,'#ffd07a',.34*pulse*Math.sin(Math.PI*k/R/.9),-g);}
    c.restore();
    drawRollingSmoke(c,{W,y:ground*.64,count:Math.round(W/75),seed:340,t,colors:ASH,size:1.5,spread:ground*.24,speed:.05});
    const p=`M${L(-1)} ${ground+60}L${L(-.62)} ${ground*.52}L${L(-.8)} ${ground*.44}L${L(-.5)} ${ground*.4}L${L(-.42)} ${ground*.24}L${L(-.66)} ${ground*.21}L${L(-.6)} ${ground*.1}L${L(-.38)} ${ground*.17}L${L(-.27)} ${ground*.06}L${L(-.12)} ${ground*.15}L${L(0)} ${ground*.015}L${L(.12)} ${ground*.15}L${L(.27)} ${ground*.06}L${L(.38)} ${ground*.17}L${L(.6)} ${ground*.1}L${L(.66)} ${ground*.21}L${L(.42)} ${ground*.24}L${L(.5)} ${ground*.4}L${L(.8)} ${ground*.44}L${L(.62)} ${ground*.52}L${L(1)} ${ground+60}Z`;
    contour(K,p);inside(p,()=>{glow(L(.7),ground*.6,w*.5,ground*.5,'#c43a14',.8);for(let i=0;i<9;i++) pen([L(-.5+i*.12),ground*.28,L(-.56+i*.14),ground*.5,L(-.7+i*.17),ground*.8,L(-.9+i*.22),ground+40],5,'#3a1418');
      for(let i=0;i<24;i++){const y=ground*(.32+i*.027),X=L((i%3-1)*.28);fill(`M${X-4} ${y}v-20q4 -10 8 0v20z`,Math.sin(t*(1.6+rnd(i)*2)+i*5)>-.75?'#ff8a2a':'#7c2a1c');}});
    // The Window of the Eye: a red flame searching out from the topmost tower.
    glow(x,top,w*1.25,w*1.05,'#ff3a0c',pulse);glow(x-w*.1,top,w*.6,w*.5,'#ffb03a',.75*pulse);
    const win=`M${x-w*.17} ${top+w*.34}V${top-w*.05}Q${x-w*.14} ${top-w*.3} ${x} ${top-w*.46}Q${x+w*.14} ${top-w*.3} ${x+w*.17} ${top-w*.05}V${top+w*.34}Z`;
    fill(win,'#e0300c');inside(win,()=>{glow(x,top+w*.02,w*.2,w*.36,'#ffd21e',1);
      // Flames climb inside the window; the slit turns with the beam.
      for(let i=0;i<7;i++){const X=x+w*(i-3)*.055,h=w*(.2+.16*Math.sin(t*5.3+i*2.1)+.08*Math.sin(t*9.1+i));fill(`M${X-w*.045} ${top+w*.36}Q${X-w*.03} ${top+w*.3-h*.6} ${X+w*.02*Math.sin(t*6+i)} ${top+w*.3-h}Q${X+w*.03} ${top+w*.3-h*.6} ${X+w*.045} ${top+w*.36}Z`,i%2?'#ff8a2a':'#ffe07a');}
      const e=x-w*.035*(.4+sw),o=w*(.05+.02*Math.sin(t*3.1));fill(`M${e} ${top-w*.24}Q${e+o} ${top} ${e} ${top+w*.24}Q${e-o} ${top} ${e} ${top-w*.24}Z`,INK);});line(win,3);
    drawEmbers(c,{W,H:ground,t,count:Math.round(W/22),seed:700});
    peaks(K,W,H,ground,t,'#e8541c');
    // Where the beam comes down it runs along the ridge.
    const land=Math.max(0,sw-.55)/.45;if(land>0){c.save();c.globalCompositeOperation='screen';glow(x-W*(.62-.22*land),ground*.9,W*.3,ground*.05,'#ff9a3a',.6*land*pulse);c.restore();}
  },
  'black gate'(K,{W,H,t,ground}){
    const {fill,line,pen,glow,inside,c}=K;sky(K,W,H,['#070508','#1c0a10','#6a1014'],160,['#3a0c14']);
    drawRollingSmoke(c,{W,y:ground*.02,count:Math.round(W/26),seed:400,t,colors:CRIMSON,size:1.8,spread:ground*.5,speed:.028,flat:.95});
    // Fires burning behind the wall
    const fire=.8+.1*Math.sin(t*2.7)+.08*Math.sin(t*6.3);glow(W*.5,ground*.62,W*.55,ground*.24,'#ff8a2a',fire);
    for(const [u,q] of [[.04,900],[.9,960]]) drawSmokePlume(c,{x:W*u,y:ground*.8,seed:q,t,colors:[CRIMSON[0],ASH[1],ASH[0]],size:Math.min(1.1,W/1500+.2),rate:.08,lean:.12});
    // A winged shape passing far off
    {const q=wrap(t/13+.08),X=W*(1.1-q*1.2),Y=ground*(.2+.05*Math.sin(q*6)),k=Math.min(W,1500)*.05,f=Math.sin(t*4.2);
      contour(K,`M${X-k*.95} ${Y-k*.02}Q${X-k*.55} ${Y-k*.2} ${X-k*.25} ${Y-k*.06}Q${X-k*.1} ${Y-k*(.5+.6*f)} ${X+k*.35} ${Y-k*(.9*f+.25)}Q${X+k*.9} ${Y-k*(.8*f)} ${X+k*1.35} ${Y-k*(.5*f-.25)}Q${X+k*1.02} ${Y-k*(.3*f-.08)} ${X+k*.86} ${Y+k*.14}Q${X+k*.6} ${Y-k*.02} ${X+k*.42} ${Y+k*.14}L${X+k*1.3} ${Y+k*.3}L${X+k*.2} ${Y+k*.2}Q${X-k*.4} ${Y+k*.16} ${X-k*.95} ${Y-k*.02}Z`);}
    const g=ground,m=W/2,w=Math.min(W*.5,900),wall=`M${m-w} ${g+80}V${g*.6}l40 -40 30 40 40 -40 30 40H${m-w*.36}V${g*.5}L${m} ${g*.46}L${m+w*.36} ${g*.5}V${g*.6}H${m+w-140}l30 -40 40 40 30 -40 40 40V${g+80}Z`;
    contour(K,wall);inside(wall,()=>{glow(m+w*.5,g*.8,w*.5,g*.3,'#a8841c',.75);for(let i=0;i<26;i++) pen([m-w+i*w/13,g*.52,m-w+i*w/13+5,g*.7,m-w+i*w/13-4,g*.85,m-w+i*w/13,g+60],5,i%4?'#2c1a1c':'#c99a2a');
      for(let r=0;r<5;r++) pen([m-w*.36,g*(.6+r*.08),m-w*.1,g*(.592+r*.08),m+w*.1,g*(.592+r*.08),m+w*.36,g*(.6+r*.08)],9,'#c99a2a');line(`M${m} ${g*.46}V${g+60}`,8,'#050305');});
    // Watchmen's torches going to and fro along the wall
    for(let i=0;i<6;i++){const v=wrap(t*(.03+.012*rnd(i+4))+rnd(i+70))*2,q=v<1?v:2-v,X=m+(i%2?1:-1)*(w*.4+q*Math.max(0,w*.6-190)),Y=g*.598-10-3*Math.abs(Math.sin(t*5+i)),h=17+5*Math.sin(t*11+i*4);
      glow(X,Y-8,44,40,'#ff8a2a',.85);line(`M${X} ${Y+16}V${Y}`,5);fill(`M${X-7} ${Y}Q${X-6} ${Y-h*.6} ${X+3*Math.sin(t*8+i)} ${Y-h}Q${X+8} ${Y-h*.5} ${X+7} ${Y}Z`,'#ffe07a');}
    for(const s of [-1,1]){const X=v=>m+s*(w*.6+v),q=`M${X(-70)} ${g+80}L${X(-50)} ${g*.36}L${X(-84)} ${g*.31}L${X(-60)} ${g*.2}L${X(-20)} ${g*.29}L${X(0)} ${g*.13}L${X(20)} ${g*.29}L${X(60)} ${g*.2}L${X(84)} ${g*.31}L${X(50)} ${g*.36}L${X(70)} ${g+80}Z`;
      contour(K,q);inside(q,()=>{glow(m+s*w*.6+60,g*.6,50,g*.5,GOLD,.9);for(let i=0;i<14;i++){const y=g*(.4+i*.045);fill(`M${X(0)-6} ${y}v-24q6 -12 12 0v24z`,Math.sin(t*(1.4+rnd(i+s)*2)+i*5+s)>-.8?'#ff8a2a':'#6a1014');}});}
    drawEmbers(c,{W,H:g,t,count:Math.round(W/40),seed:730});peaks(K,W,H,ground,t,'#f1e2c4');
  },
  // Emyn Muil by moonlight: bare cliffs with a gully between them.
  'rocky hills'(K,{W,H,t,ground}){
    const {fill,line,pen,glow,inside,c}=K;sky(K,W,H,['#071030','#16407e','#5a9aa8'],240,['#040a20','#7fc0c0']);
    for(let i=0;i<60;i++){c.globalAlpha=.3+.7*Math.max(0,Math.sin(t*(1+rnd(i)*2)+i*3));c.fillStyle='#fbf4d6';c.beginPath();c.arc(W*rnd(i+500),ground*.5*rnd(i+570),1.4+2.8*rnd(i+540)**3,0,7);c.fill();}c.globalAlpha=1;
    const mx=W*.27,my=ground*.27,mr=Math.min(W*.2,ground*.15),moon=new Path2D();moon.arc(mx,my,mr,0,7);
    glow(mx,my,mr*2.7,mr*2.7,'#fbf4d6',.5+.06*Math.sin(t*1.3));fill(moon,'#fbf0c8');
    inside(moon,()=>{glow(mx-mr*.5,my+mr*.4,mr*1.1,mr,'#c9a24a',.6);for(let i=0;i<9;i++) glow(mx+(rnd(i+5)-.5)*mr*1.5,my+(rnd(i+25)-.5)*mr*1.5,mr*(.08+rnd(i)*.16),mr*(.06+rnd(i)*.12),'#b08a3a',.6);});line(moon,4);
    drawRollingSmoke(c,{W,y:ground*.2,count:Math.round(W/75),seed:820,t,colors:[['#1a3f78','#8fc4d4','#081634'],['#285a86','#b8dcd8','#0c1e42']],size:1.9,spread:ground*.36,speed:.03,flat:.36});
    for(const [k,[top,open,face,lit]] of [[.3,.1,'#2c5c86','#a8d8d4'],[.12,.3,'#16345e','#d8b450'],[.4,.5,'#0a1024',GOLD]].entries()) for(const s of [-1,1]){
      // Stepped cliffs climbing away from the gully
      const X=u=>W/2+s*W*(open*.5+u*(.62-open*.5)),Y=u=>ground*(.95-(.95-top)*u**.5)+30,n=9,pts=[[X(0),H]];
      for(let i=0;i<=n;i++){const u=i/n,j=(rnd(i+k*20+(s>0?50:0))-.5)*ground*.05;pts.push([X(u),Y(u)+j],[X(Math.min(1,u+.07)),Y(u)+j-ground*(.02+.03*rnd(i+k*9))]);}
      pts.push([X(1.1),H]);const p=`M${pts.map(q=>q.join(' ')).join('L')}Z`;
      line(p,k===2?9:5,k===2?'#e8d2ae':INK);fill(p,face);
      inside(p,()=>{for(let i=0;i<90;i++){const u=rnd(i+k*70+s*7),x=X(u),y=Y(u)+rnd(i+33)**1.6*ground*.5,l=ground*(.05+.13*rnd(i+12));
        pen([x,y,x+9,y+l*.3,x-7,y+l*.7,x+5,y+l],3+rnd(i)*(k+2)*2.4,i%3?INK:lit);}
        if(s<0) glow(X(.1),ground*.8,W*.1,ground*.3,lit,.35);});
    }
    drawRollingSmoke(c,{W,y:ground*.8,count:Math.round(W/70),seed:860,t,colors:[['#2c5c78','#a8d4d4','#0c2440'],['#20486c','#88bcc8','#081a34']],size:1.5,spread:ground*.12,speed:.045,flat:.24});
    peaks(K,W,H,ground,t,'#8fb8c0');
  },
  // The Dead Marshes: fog, black pools and the pale candles that burn over them.
  'dead marshes'(K,{W,H,t,ground}){
    const {fill,line,pen,glow,c}=K,FOG=[['#5c6a34','#d0cc80','#2a3418'],['#73803e','#e6e09a','#364220'],['#485628','#b0b468','#1e2812']];
    sky(K,W,H,['#1e2a1a','#6c7a34','#d6c86a'],620,['#121a10','#e8dc8a']);
    glow(W*.68,ground*.4,W*.34,ground*.2,'#fff4b0',.62+.06*Math.sin(t*1.1));
    drawRollingSmoke(c,{W,y:ground*.04,count:Math.round(W/60),seed:640,t,colors:FOG,size:2,spread:ground*.42,speed:.03,flat:.4});
    // Dead trees, far off
    for(const [u,h,s] of [[.08,.5,1],[.93,.58,-1],[.24,.24,-1]]){const x=W*u,b=ground*.8,l=ground*h,sway=8*Math.sin(t*.9+u*9);
      pen([x,b+40,x+s*12,b-l*.3,x-s*16,b-l*.6,x+s*26+sway,b-l],26*h+12,'#12160c',1,.05);
      for(let i=0;i<7;i++){const y=b-l*(.34+i*.09),d=i%2?s:-s,r=l*(.3-i*.022);pen([x-s*4,y,x+d*r*.3,y-r*.1,x+d*r*.6,y-r*.42,x+d*r+sway,y-r*(.36+rnd(i)*.3)],9,'#12160c',.8,.04);}}
    drawRollingSmoke(c,{W,y:ground*.62,count:Math.round(W/70),seed:680,t,colors:FOG,size:1.7,spread:ground*.12,speed:.05,flat:.26});
    // Black water, cut by the light
    fill(`M0 ${H}V${ground*.76}H${W}V${H}Z`,'#0b0f0a');
    for(let i=0;i<100;i++){const v=rnd(i+20),x=W*(wrap(rnd(i)+t*(.008+.02*v))*1.3-.15),y=ground*.765+v**1.5*(H-ground*.76)+4*Math.sin(t*1.7+i),l=W*(.02+v*.09);pen([x-l,y,x-l*.3,y-3,x+l*.3,y+4,x+l,y],2+v*8,i%4?'#b8b45c':'#4c5a28');}
    // Candles of corpses: pale flames standing on their own reflections
    for(let i=0;i<13;i++){const v=(i+.5)/13,q=rnd(i+44),x=W*wrap(i*.382+.06)+14*Math.sin(t*.8+i),y=ground*(.775+.2*v*q),k=.7+1.5*v*q+.5*v,h=58*k*(1+.16*Math.sin(t*5+i*2)+.1*Math.sin(t*11+i)),a=.72+.28*Math.sin(t*1.5+i*2.4);
      glow(x,y-h*.4,64*k,84*k,'#d8ffb0',.7*a);for(let r=0;r<4;r++) pen([x-20*k,y+(12+r*13)*k,x-4,y+(9+r*13)*k,x+6,y+(15+r*13)*k,x+20*k*(1-r*.18),y+(12+r*13)*k],5*k*(1-r*.18),'#c8f0a0');
      fill(`M${x-11*k} ${y}Q${x-13*k} ${y-h*.45} ${x+5*Math.sin(t*4+i)} ${y-h}Q${x+14*k} ${y-h*.4} ${x+11*k} ${y}Z`,'#f4ffd8');}
    // Tussocks and reeds
    for(const [u,v,r] of [[.03,1,.2],[.98,.98,.22],[.52,1.06,.3]]){const x=W*u,y=ground*v,R=W*r;
      contour(K,`M${x-R} ${H}Q${x-R*.6} ${y-20} ${x} ${y-34}T${x+R} ${H}Z`,'#0a0e08');
      for(let i=0;i<34;i++){const q=(rnd(i+u*90)-.5)*2,X=x+q*R*.86,Y=y+Math.abs(q)*60-10,l=ground*(.05+.1*rnd(i+7)),s=(rnd(i+17)-.5)*70+16*Math.sin(t*1.6+X*.01);pen([X,Y+30,X+s*.1,Y-l*.4,X+s*.4,Y-l*.8,X+s,Y-l],8,i%4?'#0a0e08':'#a8a24c',.9,.04);}}
  },
  // The hill of Erech at midnight, and the black stone Isildur set there: a globe as high as a man, half buried.
  // stone false leaves it out, for a drawing that places its own with drawErechStone.
  'stone of erech'(K,{W,H,t,ground,stone=true}){
    const {fill,line,pen,glow,inside,c}=K,V=[['#3a2a5c','#a08ac0','#120c26'],['#4c3468','#c8a4c0','#1a1030']];
    sky(K,W,H,['#0a0820','#33205a','#a05a78'],310,['#06041a','#c88ab0']);
    for(let i=0;i<80;i++){c.globalAlpha=.3+.7*Math.max(0,Math.sin(t*(1+rnd(i)*2)+i*3));c.fillStyle='#fbf4e4';c.beginPath();c.arc(W*rnd(i+300),ground*.55*rnd(i+370),1.4+2.8*rnd(i+340)**3,0,7);c.fill();}c.globalAlpha=1;
    drawRollingSmoke(c,{W,y:ground*.1,count:Math.round(W/80),seed:320,t,colors:V,size:1.9,spread:ground*.4,speed:.03,flat:.34});
    // The White Mountains, snow on their heads
    for(const [k,[top,face,lit]] of [[.42,'#4a3a70','#f3e4ee'],[.56,'#251a44','#d8a4b8']].entries()){
      const n=9,at=i=>[W*((i+(rnd(i+k*11)-.5)*.9)/n*1.3-.15),ground*(i%2?top+.2*rnd(i+k*20+3):top+.24+.08*rnd(i+k*30))],pts=Array.from({length:n+1},(_,i)=>at(i)),p=`M${-W*.2} ${H}L${pts.map(q=>q.join(' ')).join('L')}L${W*1.2} ${H}Z`;
      fill(p,face);inside(p,()=>pts.forEach(([x,y],i)=>{if(i%2) for(let j=0;j<16;j++){const q=rnd(i*9+j),l=ground*(.05+.13*rnd(j+i)),X=x+(q-.35)*W*.1;pen([X,y+Math.abs(q-.35)*ground*.14,X+10,y+l*.4,X+4,y+l*.8,X+22,y+l*1.3],3+7*rnd(j),j%3?lit:INK);}}));line(p,5);
    }
    drawRollingSmoke(c,{W,y:ground*.68,count:Math.round(W/60),seed:350,t,colors:V,size:1.6,spread:ground*.12,speed:.05,flat:.26});
    const hill=`M${-W*.1} ${H}V${ground*.94}Q${W*.3} ${ground*.8} ${W*.62} ${ground*.8}T${W*1.1} ${ground*.9}V${H}Z`;contour(K,hill,'#120c1c');
    inside(hill,()=>{for(let i=0;i<150;i++){const x=W*rnd(i+60),y=ground*(.83+.3*rnd(i+90)),s=9*Math.sin(t*1.7+x*.01);pen([x,y+20,x+s*.2,y,x+s*.6,y-14,x+s,y-28],4,i%4?'#3a2a50':'#c88ab0');}});
    if(stone) drawErechStone(c,{x:W*.76,y:ground*.86,r:Math.min(W*.2,ground*.13),t});
  },
  // The Dwimorberg: black pines, one standing stone, and the Dark Door. lit 0-1 is the cold light inside it.
  'haunted mountain'(K,{W,H,t,ground,lit=.6}){
    const {fill,line,pen,glow,inside,c}=K,G=[['#4a6a64','#c4dccc','#1c2c30'],['#3a5654','#a4c8b8','#142226']],m=W/2;
    sky(K,W,H,['#16242c','#4a7470','#c8d0a4'],510,['#0e181e','#dfe8c4']);
    drawRollingSmoke(c,{W,y:ground*.02,count:Math.round(W/70),seed:520,t,colors:G,size:2,spread:ground*.36,speed:.032,flat:.4});
    const R=Math.min(W*.62,ground*.95),p=`M${m-R*1.3} ${H}L${m-R*.98} ${ground*.62}L${m-R*.78} ${ground*.5}L${m-R*.5} ${ground*.4}L${m-R*.36} ${ground*.24}L${m-R*.14} ${ground*.17}L${m+R*.02} ${ground*.06}L${m+R*.16} ${ground*.19}L${m+R*.34} ${ground*.25}L${m+R*.46} ${ground*.42}L${m+R*.8} ${ground*.52}L${m+R*.96} ${ground*.66}L${m+R*1.3} ${H}Z`;
    contour(K,p,'#141b20');inside(p,()=>{for(let i=0;i<150;i++){const x=m+(rnd(i+5)-.5)*R*2,y=ground*(.1+.8*rnd(i+45)),l=ground*(.05+.12*rnd(i+12)),s=x>m?1:-1;pen([x,y,x+s*l*.2,y+l*.3,x+s*l*.1,y+l*.7,x+s*l*.4,y+l],3+rnd(i)*9,i%4?'#26343a':x>m?'#c8d0a4':'#5c8a84');}});
    drawRollingSmoke(c,{W,y:ground*.42,count:Math.round(W/90),seed:560,t,colors:G,size:1.4,spread:ground*.08,speed:.045,flat:.24});
    // The Dark Door
    const w=Math.min(W*.17,ground*.13),y=ground*.9,h=ground*.3,beat=lit*(.85+.15*Math.sin(t*2.3)),arch=(k,o)=>`M${m-w*k} ${y+o}V${y-h*.62}Q${m-w*k} ${y-h*k} ${m} ${y-h*(k+.06)}Q${m+w*k} ${y-h*k} ${m+w*k} ${y-h*.62}V${y+o}Z`;
    glow(m,y-h*.45,w*3,h*1.1,'#7fffd0',.5*beat);contour(K,arch(1.32,40),'#39474a');
    for(let i=0;i<15;i++){const a=Math.PI*(1+i/14),X=m+Math.cos(a)*w*1.16,Y=y-h*.62+Math.sin(a)*h*.5;pen([X-9,Y-9,X-3,Y-3,X+3,Y+3,X+9,Y+9],4,i%2?INK:'#a4c8b8');}
    const door=arch(1,40);fill(door,INK);inside(door,()=>{glow(m,y,w*1.1,h*.75,'#4fd6ae',.8*beat);for(let i=0;i<7;i++){const X=m+w*(.8*Math.sin(t*.7+i*2.3)),Y=y-h*wrap(i/7+t*.09);glow(X,Y,w*.5,h*.1,'#c8ffe8',.5*beat*Math.sin(Math.PI*wrap(i/7+t*.09)));}});line(door,6);
    // The standing stone before the door, like a warning finger
    const sx=m-Math.min(W*.33,w*2.7),q=`M${sx-w*.24} ${ground}L${sx-w*.18} ${ground*.63}L${sx+w*.04} ${ground*.585}L${sx+w*.2} ${ground*.65}L${sx+w*.26} ${ground}Z`;contour(K,q,'#1c262a');inside(q,()=>{for(let i=0;i<16;i++) pen([sx+w*(.02+.2*rnd(i)),ground*(.62+i*.02),sx+w*.14,ground*(.63+i*.02),sx+w*.1,ground*(.65+i*.02),sx+w*.18,ground*(.67+i*.02)],4,i%2?'#c8d0a4':INK);});
    // Black pines crowding in
    for(let i=0;i<12;i++){const s=i%2?1:-1,u=.3+.27*rnd(i+4)+(i>7?.12:0),x=m+s*W*u,b=ground*(.92+.06*rnd(i+14)),l=ground*(.26+.2*rnd(i+24)),k=Math.min(W*.075,l*.24),sw=7*Math.sin(t*1.2+i*2);let d=`M${x} ${b+30}`;
      for(const r of [-1,1]) for(let j=0;j<6;j++){const v=r<0?j/6:1-j/6,Y=b-l*v,hw=k*(1-v)*1.1+6;d+=r<0?`L${x-hw} ${Y}L${x-hw*.45+sw*v} ${Y-l*.07}`:`L${x+hw*.45+sw*v} ${Y-l*.07}L${x+hw} ${Y}`;if(r<0&&j===5) d+=`L${x+sw} ${b-l*1.08}`;}
      line(d+'Z',5,'#8fb4a4');fill(d+'Z','#0a1012');}
    drawRollingSmoke(c,{W,y:ground*.86,count:Math.round(W/55),seed:590,t,colors:G,size:1.5,spread:ground*.12,speed:.055,flat:.24});
  },
  // An old forest such as Fangorn: huge trunks, trailing moss, one shaft of light in the mist.
  'dark forest'(K,{W,H,t,ground}){
    const {fill,line,pen,glow,inside,c}=K,k=Math.min(W,ground*.62)/1080;
    sky(K,W,H,['#0f3a34','#3f8a62','#cfe08a'],820,['#0c2c28','#e8f0a4']);
    glow(W*.56,ground*.62,W*.55,ground*.42,'#f4ffb0',.8+.08*Math.sin(t*1.1));
    /** One trunk with spreading roots, its boughs lost in the leaves. */
    const tree=(x,w,b,col,rim,mark,seed)=>{const l=(rnd(seed)-.5)*w*1.4,p=`M${x-w*.5+l} -40C${x-w*.62} ${b*.4} ${x-w*.42} ${b*.72} ${x-w*.6} ${b*.88}Q${x-w*.9} ${b*.97} ${x-w*1.7} ${b+20}L${x-w*.4} ${b}L${x+w*.1} ${b+34}L${x+w*.5} ${b}L${x+w*1.6} ${b+24}Q${x+w*.8} ${b*.96} ${x+w*.55} ${b*.86}C${x+w*.4} ${b*.7} ${x+w*.66} ${b*.4} ${x+w*.5+l} -40Z`;
      for(const s of [-1,1]){const y=b*(.16+.22*rnd(seed+s+4)),r=w*(1.7+rnd(seed+7));for(const [g,q] of [[12,rim],[0,col]]) pen([x+s*w*.2,y+w*.5,x+s*r*.4,y,x+s*r*.8,y-w*.2,x+s*r*1.3,y-w*1.1],w*.42+g,q,.9,.1);}
      line(p,9,rim);fill(p,col);inside(p,()=>{for(let i=0;i<46;i++){const u=rnd(i+seed),X=x+(u-.5)*w*1.3,Y=b*rnd(i+seed+50),h=b*(.05+.12*rnd(i+seed+20));pen([X,Y,X+w*.05,Y+h*.3,X-w*.06,Y+h*.7,X+w*.04,Y+h],(2+7*rnd(i+3))*k+1,i%4?mark[0]:u>.45?mark[1]:mark[0]);}});};
    for(let i=0;i<9;i++) tree(W*(i+.5+.5*(rnd(i+61)-.5))/9,(46+34*rnd(i+71))*k,ground*(.8+.05*rnd(i)),'#4f8f6a','#cfe6a0',['#3a7058','#dcecA8'.toLowerCase()],i+830);
    // Low mist, in long soft bands
    for(let i=0;i<12;i++){const u=wrap(rnd(i+850)+t*(.035+.02*rnd(i+3)));glow(W*(1.5*u-.25),ground*(.6+.3*rnd(i+860)),W*(.2+.12*rnd(i)),ground*(.022+.03*rnd(i+5)),i%3?'#dff0a8':'#2f7258',.75*Math.sin(Math.PI*u));}
    // Light through the leaves
    for(let i=0;i<5;i++){const x=W*(.38+i*.15),a=.13+.1*Math.sin(t*.9+i*1.9),g=c.createLinearGradient(x,0,x-W*.3,ground);g.addColorStop(0,'#fbffc0');g.addColorStop(1,'#fbffc000');c.save();c.globalAlpha*=a;c.fillStyle=g;c.beginPath();c.moveTo(x,-20);c.lineTo(x+W*.05,-20);c.lineTo(x-W*.2,ground);c.lineTo(x-W*.36,ground);c.fill();c.restore();}
    for(const [u,w,i] of [[.24,110,1],[.8,124,2],[.52,64,3]]) tree(W*u,w*k,ground*.94,'#1f4a3e','#a8d08a',['#0e2a26','#7ab06a'],i*17+860);
    for(const [u,w,i] of [[-.01,210,1],[1.02,230,2]]) tree(W*u,w*k,ground*1.02,'#0b1412','#e8dfae',['#1f3a30','#c8b84a'],i*23+880);
    // Black leaves overhead, with moss trailing from them
    for(let i=0;i<30;i++){const x=W*(i+.5)/30,h=ground*(.05+.13*rnd(i+9)),s=9*Math.sin(t*1.4+i*.8);for(let j=0;j<3;j++) pen([x+j*9,h*.4,x+j*9+s*.3,h*1.1,x+j*9+s*.7,h*1.6,x+j*9+s,h*(1.7+.9*rnd(i*3+j))],7*k+2,j?'#6f9a5a':INK,.6,.02);}
    for(let i=0;i<150;i++){const x=W*rnd(i+12),y=ground*(.13*rnd(i+42)-.02)*(1+Math.abs(x/W-.55)*1.6),r=(26+30*rnd(i+82))*k+4,a=rnd(i)*6.28+.14*Math.sin(t*1.8+i),X=Math.cos(a)*r,Y=Math.sin(a)*r;fill(`M${x-X} ${y-Y}Q${x-Y*.7} ${y+X*.7} ${x+X} ${y+Y}Q${x+Y*.7} ${y-X*.7} ${x-X} ${y-Y}Z`,i%7===0?'#8fb04a':i%3?INK:'#12302a');}
    // Leaves drifting down
    for(let i=0;i<26;i++){const u=wrap(rnd(i+5)+t*(.05+.04*rnd(i+15))),x=W*wrap(rnd(i+25)-u*.2)+26*Math.sin(t*1.6+i*2),y=ground*u,r=(9+8*rnd(i+35))*k+3,a=t*1.4+i,X=Math.cos(a)*r,Y=Math.sin(a)*r;fill(`M${x-X} ${y-Y}Q${x-Y*.6} ${y+X*.6} ${x+X} ${y+Y}Q${x+Y*.6} ${y-X*.6} ${x-X} ${y-Y}Z`,i%3?'#e8d24a':'#a8c85a');}
    // Mossy ground, with roots and ferns
    const top=x=>ground*(.955+.018*Math.sin(x/W*9+1)+.012*Math.sin(x/W*23)),land=new Path2D();land.moveTo(-20,H+20);for(let i=0;i<=40;i++) land.lineTo(W*(i/40*1.04-.02),top(W*i/40));land.lineTo(W+20,H+20);land.closePath();
    line(land,9,'#e8dfae');fill(land,INK);inside(land,()=>{for(let i=0;i<130;i++){const v=rnd(i+30),x=W*rnd(i+8),y=ground*.95+v*(H-ground*.94),l=(20+80*v)*k+8;pen([x-l,y+l*.15,x-l*.3,y-l*.14,x+l*.4,y+l*.12,x+l,y],2+7*v*rnd(i),i%3?'#24463a':'#8fb06a');}});
    for(let i=0;i<22;i++){const x=W*(i+.5*rnd(i+3))/21,y=top(x)+8,s=5*Math.sin(t*1.7+i);for(let j=-2;j<=2;j++){const l=(46+40*rnd(i+j+9))*k+8;pen([x,y,x+j*l*.2,y-l*.6,x+j*l*.42+s,y-l*.8,x+j*l*.6+s,y-l*(.72-.12*Math.abs(j))],7*k+2,(i+j)%3?INK:'#8fb06a',.8,.02);}}
  },
  // Inside the mountain, at the Cracks of Doom.
  'mount doom'(K,{W,H,t,ground}){
    const {fill,line,pen,glow,inside,c}=K,beat=.86+.08*Math.sin(t*2.6)+.06*Math.sin(t*6.7);
    sky(K,W,H,['#4a0608','#d8340c','#ffb52e'],740,['#7a0c0a','#ff8a2a']);
    glow(W*.5,ground*.8,W*.62,ground*.55,'#ffe07a',.85*beat);
    drawRollingSmoke(c,{W,y:ground*.02,count:Math.round(W/60),seed:760,t,colors:[CRIMSON[2],CRIMSON[1],ASH[1]],size:1.8,spread:ground*.34,speed:.03});
    // Tongues of fire leaping from the chasm
    for(let i=0;i<19;i++){const x=W*(.12+.76*wrap(i*.382))+16*Math.sin(t*1.9+i),h=ground*(.16+.3*rnd(i+3)**1.5)*(1+.35*Math.sin(t*(3.2+rnd(i)*2)+i*2.1)),w=Math.min(W,1500)*(.045+.03*rnd(i+8)),s=w*.9*Math.sin(t*3+i);
      for(const [k,col] of [[1,'#c4200c'],[.72,'#ff8a1e'],[.42,'#ffe888']]) fill(`M${x-w*k} ${ground+20}Q${x-w*k*1.1} ${ground-h*k*.5} ${x+s*k} ${ground-h*k}Q${x+w*k*1.2} ${ground-h*k*.4} ${x+w*k} ${ground+20}Z`,col);}
    // Rock closing in from both sides, hot along its inner edge
    for(const [d,reach,face,rim] of [[0,.3,'#4a0c0c','#ff7a1e'],[1,.19,'#120608','#ffc24a']]) for(const s of [-1,1]){
      const edge=v=>W/2+s*W*(.5-reach*(.62+.5*Math.abs(v-.5)*2**1.2)+.05*(rnd(Math.round(v*13)+d*30+s*9)-.5)),pts=[];
      for(let i=0;i<=13;i++){const v=i/13;pts.push(`${edge(v)} ${v*H}`);}
      const p=`M${W/2+s*W*.6} 0L${pts.join('L')}L${W/2+s*W*.6} ${H}Z`;
      line(p,d?16:12,rim);line(p,d?7:5,INK);fill(p,face);
      inside(p,()=>{for(let i=0;i<54;i++){const v=rnd(i+d*60+s*5),x=edge(v)+s*W*rnd(i+21)*.2,y=v*H,l=H*(.03+.06*rnd(i+31));pen([x,y,x+s*8,y+l*.3,x-s*6,y+l*.7,x+s*10,y+l],3+8*rnd(i),i%3?INK:d?'#c43a14':'#ff8a2a');}
        for(let i=0;i<12;i++) glow(edge(i/12),i/12*H,W*.06,H*.07,'#ff6a14',.4*beat);});
    }
    // Teeth of stone hanging from the roof
    for(let i=0;i<13;i++){const x=W*(i+.5)/13,w=W*(.03+.03*rnd(i+2)),h=ground*(.05+.15*rnd(i+14)*(.5+Math.abs(i-6)/8));const p=`M${x-w} -20L${x+w} -20L${x+w*.3} ${h*.6}L${x+(rnd(i)-.5)*w} ${h}L${x-w*.4} ${h*.55}Z`;line(p,8,'#ff8a2a');fill(p,'#120608');}
    drawEmbers(c,{W,H:ground*1.05,t,count:Math.round(W/16),seed:790,rate:.2});
    peaks(K,W,H,ground*1.04,t,'#ff8a2a');
  },
};
/** The Stone of Erech. (x,y) is where it meets the ground, r its radius; oath 0-1 lights it from within. */
export function drawErechStone(c,{x,y,r,t=0,oath=0}) {
  const K=createPrintPen(c),{line,fill,inside,pen,glow}=K,p=new Path2D(),a=.42;p.arc(x,y-r*.42,r,Math.PI-a,a);p.closePath();
  if(oath) glow(x,y-r*.4,r*2.1,r*2,'#ffd86a',.75*oath);
  line(p,r*.08+5,'#f1dcc8');fill(p,'#0a080e');
  inside(p,()=>{glow(x+r*.55,y-r*.7,r*.6,r*.8,'#d88aa8',.7);glow(x-r*.4,y-r*.95,r*.42,r*.3,'#fff4e8',.75+.08*Math.sin(t*1.7));
    for(let i=0;i<26;i++){const v=i/26,q=Math.sin(Math.acos(1-2*v))*r,Y=y-r*1.42+v*r*2;pen([x+q*.35,Y,x+q*.6,Y+r*.03,x+q*.8,Y+r*.02,x+q*.97,Y-r*.02],2+r*.018,i%3?'#5a3a5c':'#f0b8c0');}
    if(oath){glow(x,y-r*.1,r*.95,r*.8,'#ffb52e',.9*oath);glow(x,y,r*.5,r*.5,'#fff6c8',.9*oath);}});
  line(`M${x-r*.94} ${y+4}H${x+r*.94}`,r*.09+8,INK);
  for(let i=0;i<34;i++){const X=x+(rnd(i+3)-.5)*r*2.3,s=r*.04*Math.sin(t*1.7+i);pen([X,y+r*.12,X+s,y-r*.02,X+s*2,y-r*.1,X+s*3,y-r*(.14+.12*rnd(i))],3+r*.012,i%4?INK:'#c88ab0');}
}
/** Ground for wide figure scenes, filled right down to the bottom edge: the lip they stand on at
 * height y, then shelves of rock with light on their edges and a stream running between them.
 * Colours: rim is the bright top edge, rock the stone from far to near, lit the light on it,
 * water the stream's two colours (fire works too). It stays darker where captions go. */
export function drawPrintGround(c,{W,H,y,t=0,seed=0,rim='#e8d2ae',rock=['#2a2436','#1e1a2a','#14111c'],lit=['#8a7aa8','#e0a0b0'],water=['#28406a','#bfe0f0']}) {
  const K=createPrintPen(c),{fill,line,pen,glow,inside}=K,D=H-y,u=Math.min(W,H)/1080,n=W>H?22:13;
  const edge=(k,at,rough)=>Array.from({length:n+1},(_,i)=>[W*(i+(rnd(i+k*31+seed)-.5)*.7)/n*1.16-W*.08,at+(rnd(i*3+k*17+seed)-.5)*rough]);
  const shelf=(k,pts,face)=>{const p=`M${-W} ${H*2}V${pts[0][1]}L${pts.map(q=>q.join(' ')).join('L')}L${W*2} ${pts.at(-1)[1]}V${H*2}Z`;
    line(p,(k?7:11)*u,k?lit[1]:rim);fill(p,face);
    // Broken faces of stone falling away from the edge, brighter toward the light on the right
    inside(p,()=>pts.forEach(([x,Y],i)=>{const w=W/n,h=D*(.12+.14*rnd(i+k*7+seed)),q=`M${x} ${Y}L${x+w*.9} ${Y+D*.012}L${x+w*.62} ${Y+h}L${x+w*.16} ${Y+h*.8}Z`;
      c.globalAlpha=.3+.4*rnd(i+k*5)*(.4+x/W);fill(q,lit[0]);c.globalAlpha=1;
      for(let j=0;j<4;j++){if(rnd(i*7+j+k)<.35) continue;const X=x+w*(.1+.22*j),l=h*(.25+1.3*rnd(i*5+j)**2);pen([X,Y+4*u,X+6*u,Y+l*.3,X-5*u,Y+l*.7,X+8*u,Y+l],(3+6*rnd(j+i))*u,j%2?INK:lit[i%3?0:1]);}}));};
  shelf(0,edge(0,y,D*.03),rock[0]);
  // The stream: it shines at the edges and runs quietly under the words.
  const top=y+D*.3,pts=edge(1,top,D*.02),bed=`M${-W} ${H*2}V${top}L${pts.map(q=>q.join(' ')).join('L')}L${W*2} ${top}V${H*2}Z`;
  line(bed,6*u,INK);fill(bed,water[0]);inside(bed,()=>{glow(W*.86,top+D*.12,W*.4,D*.2,water[1],.6);glow(W*.08,top+D*.2,W*.26,D*.16,water[1],.35);
    for(let i=0;i<70;i++){const v=rnd(i+seed+20),x=W*(wrap(rnd(i+seed)+t*(.03+.05*v))*1.3-.15),Y=top+D*(.02+.4*v)+3*u*Math.sin(t*2+i),l=W*(.02+.05*v);pen([x-l,Y,x-l*.3,Y-4*u,x+l*.3,Y+4*u,x+l,Y],(2+5*v)*u,i%3?water[1]:INK);}});
  shelf(2,edge(2,y+D*.62,D*.09),rock[1]);
  // Boulders in the near corners
  shelf(3,edge(3,H,0).map(([x],i)=>[x,H-D*(.03+.26*Math.abs(x/W-.5)**1.3*2+.07*rnd(i+seed+60))]),rock[2]);
}
/** Broken ground in stark black and one pale colour. */
function peaks(K,W,H,ground,t,col) {
  const {fill,pen,inside}=K,pts=Array.from({length:19},(_,i)=>`L${W*(i+(i%18?(rnd(i+40)-.5)*.8:0))/18} ${ground*(.91-(i%2?.09:0)*rnd(i+5)**1.5*1.5-.05*rnd(i))}`).join(''),p=`M0 ${H}${pts}L${W} ${H}Z`;
  contour(K,p);inside(p,()=>{for(let i=0;i<120;i++){const v=rnd(i+30),x=W*rnd(i+8),y=ground*.86+v*(H-ground*.84),l=14+v*70;pen([x-l,y+l*.2,x-l*.3,y-l*.12,x+l*.4,y+l*.16,x+l,y+l*.02],2+v*8*rnd(i),i%3?col:'#7c2a1c');}});
}
/** Anything more in the options goes to that place's own drawing, such as black for the harbor's ships. */
export function drawPrintBackdrop(ctx,name,{W,H,t=0,ground=H*.86,...own}) {
  if(!Object.hasOwn(PRINT_BACKDROPS,name)) throw new RangeError(`No print backdrop called ${name}`);
  ctx.save();PRINT_BACKDROPS[name](createPrintPen(ctx),{W,H,t,ground,...own});ctx.restore();
}
/** What drifts past in front of the figure. Places without anything there draw nothing. */
export function drawPrintForeground(ctx,name,{W,H,t=0}) {
  const clear={x:W/2,y:H*.36,rx:Math.min(W*.42,520),ry:H*.38},n=W+H;
  if(name==='dark tower') drawEmbers(ctx,{W,H,t,count:Math.round(n/220),seed:900,size:2.1,rate:.2,wind:.42,clear});
  if(name==='mount doom') drawEmbers(ctx,{W,H,t,count:Math.round(n/150),seed:960,size:2,rate:.26,wind:.2,clear});
  if(name==='black gate') drawAsh(ctx,{W,H,t,count:Math.round(n/90),seed:920,size:1.7,clear});
  if(name==='village') drawFireflies(ctx,{y:H*.42,W,H:H*.58,t,count:Math.round(n/190),seed:940,size:1.7,clear});
}
/** Crimson rule with stepped arcs in two corners, after old book covers. */
export function drawPrintFrame(ctx,{W,H,inset=26,col=PRINT.red}) {
  const {c,line}=createPrintPen(ctx);c.save();
  line(`M${inset} ${inset}H${W-inset}V${H-inset}H${inset}Z`,16,INK);line(`M${inset} ${inset}H${W-inset}V${H-inset}H${inset}Z`,7,col);
  for(const [x,y,a] of [[inset,inset,0],[W-inset,H-inset,Math.PI]]){
    c.fillStyle=INK;c.beginPath();c.moveTo(x,y);c.arc(x,y,150,a,a+Math.PI/2);c.fill();
    c.strokeStyle=col;c.lineWidth=13;for(let i=1;i<=5;i++){c.beginPath();c.arc(x,y,i*28,a,a+Math.PI/2);c.stroke();}
  }
  c.restore();
}
