/** The Ents of Fangorn in flat ink: Treebeard at full height, other Ents from the front, back, side and above, the walking
 * trees, and Orthanc. Treebeard's face is the one in lotr-ink.js. Feet follow footAt in ink-moves.js, so they never slide. */
import {drawPrintPerson,scatter as rnd} from '../runtime/taisho-print.js';
import {INK,mix,shapes,bough,supple,footAt,bodyAt} from '../runtime/ink-moves.js';
import {INK_CAST} from './lotr-ink.js';
const oval=(x,y,rx,ry=rx)=>{const e=new Path2D();e.ellipse(x,y,rx,ry,0,0,7);return e;};
/** Treebeard from crown to roots, about 4700 tall, soles at 0,0. step runs 1 for each stride. feet can give each foot its place
 * on the ground, {1:[x,y,size],'-1':[x,y,size]} from his own soles, so that it stays there while he passes over it. */
export function treebeard(c,{t,step=null,face={},feet=null}) {
  const {shape,inside,pen}=shapes(c),sw=step===null?0:Math.sin(step*Math.PI);
  c.save();c.translate(-545,-4700-20*Math.abs(sw));
  // His weight goes over the planted foot; the other knee comes up and forward, with the foot hanging under it
  const hx=-120*sw,leg=s=>{const up=Math.max(0,sw*s),hip=[545+hx+s*185,2640],knee=[545+hx*.5+s*(225+130*up),3560-250*up],P=feet?.[s]??[s*235,0,1],big=P[2]*(1+.24*up),ank=[545+P[0]+s*50*up,4690+20*Math.abs(sw)*(feet?1:0)+P[1]-300*big-450*up],F=ank[1]+300*big,k=shapes(c);
    const d=bough(supple([[545+hx+s*120,2380,150],[...hip,208],[mix(hip[0],knee[0],.6),mix(hip[1],knee[1],.6),182+20*up],[...knee,164+44*up],[mix(knee[0],ank[0],.45),mix(knee[1],ank[1],.45),134+10*up],[...ank,122*big]]));
    // Seven root-like toes
    const T=v=>ank[0]+v*big;let f=`M${T(-118)} ${ank[1]-40}C${T(-130)} ${ank[1]+90} ${T(-210)} ${ank[1]+150} ${T(-292)} ${F-70}`;
    for(let n=0;n<7;n++){const x=-292+n*83.4,m=1-Math.abs(n-3)/3.6;f+=`C${T(x-14)} ${F+14+46*m} ${T(x+84)} ${F+20+46*m} ${T(x+83.4)} ${F-70+34*(1-Math.abs(n-2.5)/3.5)}`;}
    f+=`C${T(210)} ${ank[1]+150} ${T(130)} ${ank[1]+90} ${T(118)} ${ank[1]-40}Z`;
    for(const p of [f,d]) k.line(p,20,INK);for(const p of [f,d]) k.fill(p,'#8f9870');
    inside(f,()=>{for(let n=1;n<7;n++){const x=-292+n*83.4;pen([T(x),F-30,T(x*.9),F-80,T(x*.72),F-140,T(x*.5),F-190],10,INK,.8,.02);}});
    inside(d,()=>{for(let i=0;i<24;i++){const v=rnd(i*3+s),A=v<.55?[mix(hip[0],knee[0],v/.55),mix(hip[1],knee[1],v/.55)]:[mix(knee[0],ank[0],(v-.55)/.45),mix(knee[1],ank[1],(v-.55)/.45)],x=A[0]+(rnd(i+s*9)-.5)*250,y=A[1];pen([x,y,x-6,y+60,x+5,y+130,x-2,y+190],9,i%3?'#5f6848':'#c4cba2',.2,.05);}
      if(up>.03){const a=Math.min(1,up*1.6);for(const v of [-1,1]) pen([knee[0]+v*158,knee[1]+30,knee[0]+v*140,knee[1]+110,knee[0]+v*100,knee[1]+150,knee[0]+v*44,knee[1]+168],15*a,INK,.1,.02);pen([knee[0]-70,knee[1]-60,knee[0]-30,knee[1]-100,knee[0]+30,knee[1]-100,knee[0]+70,knee[1]-60],11*a,'#5f6848',.1,.1);}});};
  // Above the hips: over the planted foot, shoulders dropping towards it, and down as each foot lands
  const upper=()=>{c.translate(545,2960+46*(1-Math.abs(sw)));c.rotate(-.075*sw);c.transform(1,-.06*sw,0,1,0,0);c.translate(-545+hx,-2960);};
  c.save();upper();shapes(c).line('M158 2540C150 2620 150 2700 196 2930M931 2540C940 2620 940 2700 894 2930',18,INK);c.restore();
  if(sw>0){leg(-1);leg(1);}else{leg(1);leg(-1);}
  // Hips and shoulders turn against each other; the arm opposite the leading leg comes forward, bent at the elbow
  upper();
  const tops={},limb=s=>{const f=-s*sw,g=Math.max(0,f),b=Math.max(0,-f),X=v=>545+s*v,at=(u,v)=>[X(u),v];
    // Forward: elbow out, forearm across and up. Back: long, straight and further out
    const S=[250,1210],E=[mix(505,430,b)+110*g,mix(2010,2030,b)-60*g],Wr=[mix(500,570,b)+10*g,mix(2700,2770,b)-420*g],a=Math.atan2(Wr[1]-E[1],Wr[0]-E[0]);
    const q=[[...at(S[0]-70,S[1]-20),70],[...at(S[0]+90,S[1]+70),150],[...at(mix(S[0]+130,E[0],.45),mix(S[1],E[1],.45)),128],[...at(mix(S[0]+60,E[0],.86),mix(S[1],E[1],.86)),104],[...at(E[0]+16,E[1]+40),116],[...at(mix(E[0]+16,Wr[0],.4),mix(E[1],Wr[1],.4)),112],[...at(Wr[0],Wr[1]),70]];
    const smooth=supple(q),arm=tops[s]=bough(smooth),dx=Math.cos(a),dy=Math.sin(a),hand=(along,side)=>at(Wr[0]+dx*along-dy*side,Wr[1]+dy*along+dx*side);
    // Six fingers, loosely curled and spread, and the thumb toward the body
    const palm=bough([[...hand(-40,0),66],[...hand(60,0),104],[...hand(170,0),118],[...hand(250,0),88]]);
    const finger=(side,spread,l,w)=>{const curl=(.34+.5*g)*l;return bough([[...hand(190,side*.8),w],[...hand(230+l*.4,side+spread*.5),w*.86],[...hand(230+l*.46,side+spread*.56),w*.98],[...hand(230+l*.8,side+spread*.75+curl*.12),w*.7],[...hand(230+l,side+spread*.6+curl*.3),w*.24]]);};
    shape(bough([[...hand(70,80),38],[...hand(190,190),34],[...hand(300,230),27],[...hand(390,210),8]]),'#7a5030',8);
    for(const [n,l] of [[0,300],[5,250],[1,370],[4,330],[2,410],[3,400]]){const side=(n-2.5)*38;shape(finger(side,(n-2.5)*34,l,25),n%2?'#8a5c38':'#80542f',8);}
    const k=shapes(c);k.line(arm,20,INK);k.line(palm,20,INK);k.fill(arm,'#8a5c38');k.fill(palm,'#8a5c38');
    inside(arm,()=>{for(let i=0;i<30;i++){const v=i/30*(smooth.length-1),[x,y,w]=smooth[Math.floor(v)],r=rnd(i+s*5);pen([x-w*.8+30*r,y,x-w*.2,y+16,x+w*.3,y+14,x+w*.8,y-6],7,i%3?'#5c381d':'#b98858',.2,.05);}});
    inside(palm,()=>{for(let i=0;i<5;i++){const [x,y]=hand(40+i*44,0);pen([x-70,y,x-20,y+12,x+20,y+12,x+70,y],6,'#5c381d',.2,.05);}});};
  const back=sw>0?1:-1;
  {const k=shapes(c);k.fill('M158 2560C150 2620 150 2700 196 2930Q300 3090 470 3000Q545 2900 620 3000Q790 3090 894 2930C940 2700 940 2620 931 2560Z','#8f9870');}
  c.save();c.beginPath();c.rect(-2000,-1500,5000,4094);c.clip();drawPrintPerson(c,INK_CAST.Treebeard,{t,alive:true,...face,arms:false});c.restore();
  inside('M162 2540H927V2960H150Z',()=>{shapes(c).fill('M166 2570H924V2640H166Z','#8f9870');for(let i=0;i<20;i++){const x=200+700*rnd(i+70),y=2300+520*rnd(i+30);pen([x,y,x-5,y+50,x+5,y+110,x,y+170],8,i%3?'#5f6848':'#c4cba2',.2,.05);}});
  limb(back);limb(-back);
  // His beard and a ragged edge of chest bark lie over the tops of the arms, so they grow out from under it
  const edge=[[340,880],[312,1030],[290,1110],[296,1190],[268,1250],[272,1330],[236,1392],[238,1470],[196,1540],[150,1640]],side=v=>edge.map(([a,b])=>[545+v*a,b]);
  c.save();c.clip(new Path2D(`M${[...side(1),...side(-1).reverse()].map(p=>p.join(' ')).join('L')}Z`));drawPrintPerson(c,INK_CAST.Treebeard,{t,alive:true,...face,arms:false});c.restore();
  for(const s of [-1,1]) inside(tops[s],()=>shapes(c).line(`M${side(s).map(p=>p.join(' ')).join('L')}`,11,INK));
  c.restore();
}
export const KINDS=[
  {bark:'#a08763',dark:'#5e4730',lit:'#c4ab84',leaf:['#c8862c','#e0a63c'],moss:'#b8b39a'},   // beech
  {bark:'#7a614a',dark:'#443224',lit:'#a08466',leaf:['#4f7a3a','#6d9a48'],moss:'#9fae86'},   // oak
  {bark:'#62605a',dark:'#33322f',lit:'#8b897f',leaf:['#2c5a48','#3f7a60'],moss:'#8fa392'},   // fir
  {bark:'#d3ccba',dark:'#4e4944',lit:'#f1ecdd',leaf:['#a8b84a','#c6d468'],moss:'#c9ccb8'},   // birch
  {bark:'#8a6a58',dark:'#4a3329',lit:'#b08d78',leaf:['#8c3a2c','#b9553c'],moss:'#b3a596'},   // rowan
];
const poly=(c,q)=>`M${q.map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
/** One leg of an Ent, from the outside of the hip round the foot to the inside. up is how high the foot is lifted, gx and gy how
 * far it is ahead or behind. Shin and knee rise with the foot, so the leg bends and never folds through itself. From behind (back) we see a round heel, with one toe past its outer side. */
export function entLeg(s,{up=0,gx=0,gy=0,back=false}={}) {
  const rise=up-gy,part=(x,y,v)=>[s*(x+.12*up*v)+gx*v,y-rise*v];
  return [part(140,-640,.12),part(148,-480,.5),part(140,-300,.85),...(back?[[146,-150],[158,-84],[196,-52],[192,-36],[156,-36],[150,-12],[130,6],[104,10],[78,4],[62,-16],[60,-60],[74,-150]]:[[150,-150],[178,-46],[232,-4],[186,-14],[170,8],[140,-18],[112,10],[90,-18],[60,8],[56,-40],[74,-150]]).map(([x,y])=>[s*(x+.12*up)+gx,y-rise]),part(56,-330,.8),part(22,-500,.12)];
}
/** Another Ent, about 1500 tall with soles at x,y. When it travels, by is how far it goes in one stride, [across, down],
 * and its planted foot stays put. arms 0 hang, 1 raised; mouth 0 to 1; flat draws one colour. */
export function ent(c,{x,y,size=1,i=0,t,step=null,arms=0,mouth=0,look=0,flat=null,back=false,lift=80,gait=1,by=[0,0]}) {
  const k=shapes(c),{shape,fill,inside,pen}=k,kind=KINDS[i%KINDS.length],F=v=>flat??v,sw=step===null?0:Math.sin(step*Math.PI),r=n=>rnd(n+i*13),wide=.88+.26*r(3),tall=.9+.2*r(8);
  c.save();c.translate(x,y-8*Math.abs(sw)*size);c.scale(size*wide,size*tall);c.rotate(.018*Math.sin(t*1.1+i)+.02*sw*gait);
  // Boughs of the crown, sparse and crooked, with leaves at their ends
  for(let n=0;n<7;n++){const u=n/6-.5,a=u*1.9+.12*(r(n)-.5)+.02*Math.sin(t*1.6+n+i),l=170+90*r(n+20)-120*Math.abs(u),x0=u*150,y0=-1400+30*Math.abs(u),x1=x0+Math.sin(a)*l*.5+16*(r(n+5)-.5),y1=y0-Math.cos(a)*l*.55,x2=x0+Math.sin(a*1.25)*l,y2=y0-Math.cos(a*1.1)*l;
    shape(bough([[x0,y0+40,15],[x1,y1,10],[x2,y2,4]]),F(kind.bark),5);
    for(let m=0;m<6;m++){const v=.45+.6*m/5,s=m%2?1:-1,X=mix(x1,x2,v*1.2-.2),Y=mix(y1,y2,v*1.2-.2),b=a+s*(.9+.3*r(m+n)),q=kind===KINDS[2]?44:38;c.save();c.translate(X,Y);c.rotate(b);shape(kind===KINDS[2]?`M-6 0L0 ${-q-12}L6 0Z`:`M0 4Q-17 ${-q*.5} 0 ${-q}Q17 ${-q*.5} 0 4Z`,F(kind.leaf[m%2]),4);c.restore();}}
  // Arm behind, legs and trunk in one piece, arm in front
  const upper=[],arm=s=>{const wave=.05*Math.sin(t*(arms>.5?9:1.2)+i+s),sg=s*sw*.16*gait,E=[s*mix(196+20*(gait-1),250,arms),mix(-770+30*r(s+4)-(gait-1)*60*Math.max(0,sg*6),-1190,arms)],W=[s*(mix(176,236,arms)+60*wave)+sg*260/gait**1.6,mix(-480,-1520,arms)+30*sg-(gait-1)*170*Math.max(0,sg*3)];
    for(let n=0;n<5;n++){const dir=arms>.5?-1:1,a=(n-2)*.26*s,l=120-14*Math.abs(n-1);const kx=W[0]+Math.sin(a)*l*.55,ky=W[1]+dir*Math.cos(a)*l*.55;shape(bough([[W[0]+(n-2)*7,W[1]-dir*14,11],[kx+5*s,ky,8],[W[0]+Math.sin(a*1.3)*l,W[1]+dir*Math.cos(a*.8)*l,2.5]]),F(kind.bark),4);}
    const drop=s*sw*26*(gait-1),d=bough(supple([[s*40,-1010+drop,58],[s*112,-1000+drop,54],[mix(s*128,E[0],.45),mix(-960+drop,E[1],.45),36],[E[0],E[1],27],[mix(E[0],W[0],.5)+s*7,mix(E[1],W[1],.5),29],[W[0],W[1],19]]));upper.push(d);shape(d,F(kind.bark),6);
    if(!flat) inside(d,()=>{for(let n=0;n<9;n++){const v=r(n+s*3),X=mix(E[0],W[0],v)-16+32*r(n+7),Y=mix(E[1],W[1],v);pen([X,Y,X-3,Y+16,X+3,Y+34,X,Y+50],4,n%3?kind.dark:kind.lit,.2,.05);}});};
  const f=s=>Math.max(0,sw*s)*lift,foot=s=>{const u=f(s),go=step===null?0:footAt(s,step)-bodyAt(step),gx=go*by[0]/(size*wide),gy=go*by[1]/(size*tall);return entLeg(s,{up:u,gx,gy,back});};
  const right=[[104,-1090],[124,-980],[128,-800]],left=[[-130,-800],[-122,-980],[-104,-1090]];
  const top=[[-86,-1180],[-90,-1300],[-78,-1392],[-60,-1356],[-44,-1440],[-20,-1380],[4,-1462],[26,-1384],[52,-1430],[62,-1364],[84,-1400],[88,-1290],[84,-1180]];
  const body=poly(null,[...right,...foot(1),[-6,-560],...foot(-1).reverse(),...left,...top]);
  arm(-1);arm(1);shape(body,F(kind.bark),7);
  // No line where a shoulder grows out of the trunk
  if(flat) for(const d of [...upper,body]) fill(d,flat);
  if(!flat) {
    inside(body,()=>{
      // Deep fissures and a lit edge down the bark
      for(let n=0;n<54;n++){const X=-150+300*r(n+30),Y=-1090+1000*r(n*3+2),l=50+90*r(n+60);if(i%5===3) pen([X,Y,X+18,Y+4,X+36,Y+3,X+58,Y-2],7+6*r(n),kind.dark,.3,.1);else pen([X,Y,X-7,Y+l*.3,X+6,Y+l*.7,X-2,Y+l],n%4?5.5:7,n%4===1?kind.lit:kind.dark,.2,.04);}
      for(let n=0;n<16;n++){const X=-80+160*r(n+90),Y=-1390+100*r(n+44);pen([X,Y,X-3,Y+20,X+3,Y+44,X,Y+66],4.5,kind.dark,.2,.05);}
      if(back) return;const [kx,ky]=[(r(71)>.5?1:-1)*(62+16*r(73)),-1000+130*r(72)];for(const q of [30,18,8]){k.line(oval(kx,ky,q*.8,q),4,kind.dark);}});
    if(back){
      // Long cracks from crown to hip, never curves that could pass for a chest
      inside(body,()=>{for(let n=0;n<9;n++){const X=-104+26*n+10*(r(n+50)-.5),Y=-1330+130*r(n+52),l=300+240*r(n+54);pen([X*.8,Y,X-6,Y+l*.35,X+7,Y+l*.7,X,Y+l],n%3===1?7:9,n%3===1?kind.lit:kind.dark,.1,.03);pen([X+4,Y+l+60,X-4,Y+l+150,X+3,Y+l+260],7,kind.dark,.1,.05);}});
      c.restore();return;}
    // Deep-set eyes under a ridge of bark, a long split nose, and moss for a beard
    const o=mouth;for(const s of [-1,1]){const X=v=>s*v;
      fill(`M${X(8)} -1270Q${X(36)} -1292 ${X(74)} -1272Q${X(76)} -1222 ${X(42)} -1212Q${X(14)} -1218 ${X(8)} -1270Z`,kind.dark);
      const e=`M${X(17)} -1244Q${X(38)} ${-1262-5*o} ${X(62)} -1246Q${X(42)} ${-1230+4*o} ${X(17)} -1244Z`;shape(e,'#e9e6c4',3);inside(e,()=>{fill(oval(X(39)+look*8,-1246,11,12),'#7da32c');fill(oval(X(39)+look*8,-1246,4.5,8),INK);});
      shape(`M${X(6)} ${-1262}L${X(20)} ${-1280-10*o}L${X(58)} ${-1290+4*o}L${X(90)} ${-1268+6*o}L${X(74)} ${-1262}L${X(40)} ${-1266}Z`,kind.bark,4);}
    shape('M-9 -1262L-15 -1190L-24 -1160L-8 -1150L0 -1158L10 -1150L25 -1162L14 -1192L9 -1262Z',kind.lit,4);
    const m=44*o;
    if(i%3!==1) shape(`M-70 -1160Q-34 -1146 0 -1140Q34 -1146 70 -1160Q78 ${-1080+m} 54 ${-1000+m}L44 ${-1040+m}L30 ${-930+m}L16 ${-1010+m}L0 ${-890+m}L-14 ${-1008+m}L-30 ${-940+m}L-42 ${-1036+m}L-58 ${-990+m}Q-80 ${-1080+m} -70 -1160Z`,kind.moss,5);
    if(i%3!==1) for(let n=0;n<12;n++){const X=-54+n*10;pen([X,-1110+m*.6,X-3,-1070+m,X+3,-1030+m,X*.8,-985+m-Math.abs(X)*.5],3.5,kind.dark,.2,.04);}
    shape(`M-34 -1122Q0 ${-1136-4*o} 34 -1122Q${32+4*o} ${-1112+m*1.3} 0 ${-1108+m*1.6}Q${-32-4*o} ${-1112+m*1.3} -34 -1122Z`,'#1c0c0a',4);
  }
  c.restore();
}
/** An Ent in outline from the side, striding to the right, about 1500 tall. Its planted foot stays put when it
 * travels strideSpeed(size) a second. slope is how far the ground rises for each step to the right. */
const REACH=250,PACE=.62;
export const strideSpeed=size=>4*REACH*PACE*size;
export function strider(c,{x,y,size=1,i=0,t,slope=0,col}) {
  const {fill}=shapes(c),r=n=>rnd(n+i*13),ph=t*PACE+i*.37,tall=.92+.16*r(8);c.save();c.translate(x,y);c.scale(size,size*tall);
  const foot=o=>{const p=(ph+o)%1,s=p<.5?0:(p-.5)*2,e=s*s*(3-2*s),fx=p<.5?REACH*(1-4*p):REACH*(2*e-1);return [fx,-slope*fx-150*Math.sin(s*Math.PI),p<.5?0:Math.sin(s*Math.PI)];};
  const bob=26*Math.cos(ph*4*Math.PI),hip=[-10,-640+bob],at=(u,v)=>{const a=.17+.02*Math.sin(ph*4*Math.PI);return [hip[0]+u*Math.cos(a)-v*Math.sin(a),hip[1]+u*Math.sin(a)+v*Math.cos(a)];};
  const leg=o=>{const [fx,fy,up]=foot(o),kx=(hip[0]+fx)/2+70+90*up,ky=(hip[1]+fy)/2-20-60*up;fill(bough(supple([[...hip,96],[kx,ky,72],[fx-14,fy-90,54]])),col);
    fill(`M${fx-70} ${fy-110}L${fx-110} ${fy+4+60*slope}L${fx-40} ${fy-14}L${fx+20} ${fy+10}L${fx+90} ${fy-10}L${fx+170} ${fy+6-170*slope*.8}L${fx+60} ${fy-70}L${fx+34} ${fy-120}Z`,col);};
  const arm=o=>{const w=Math.sin((ph+o)*2*Math.PI),S=at(6,-440),E=at(-40+170*w,-170-20*Math.abs(w)),W=at(60+330*w,40-150*Math.max(0,w));fill(bough(supple([[...S,54],[...E,38],[...W,30]])),col);
    for(let n=0;n<4;n++){const a=.5-.9*w+(n-1.5)*.3;fill(bough([[...W,15],[W[0]+Math.sin(a)*70,W[1]+Math.cos(a)*70,10],[W[0]+Math.sin(a+.25)*140,W[1]+Math.cos(a+.25)*140,2]]),col);}};
  leg(.5);arm(0);leg(0);
  const P=(q)=>`M${q.map(([u,v])=>at(u,v).map(z=>z.toFixed(1)).join(' ')).join('L')}Z`;
  // Trunk, brow, long nose and a jutting beard
  fill(P([[-104,60],[-128,-200],[-120,-420],[-92,-560],[-84,-760],[-60,-820],[-30,-790],[0,-846],[34,-786],[70,-800],[84,-716],[78,-690],[132,-610],[84,-596],[92,-570],[150,-420],[96,-470],[100,-360],[126,-200],[104,60]]),col);
  for(let n=0;n<7;n++){const u=n/6-.5,a=u*1.9-.2+.05*Math.sin(t*3+n+i),l=190+80*r(n+20),b=at(u*140,-770),m=[b[0]+Math.sin(a)*l*.55,b[1]-Math.cos(a)*l*.55],e=[b[0]+Math.sin(a*1.2)*l,b[1]-Math.cos(a*1.2)*l];fill(bough([[...b,16],[...m,10],[...e,4]]),col);
    for(let k=0;k<5;k++){c.save();c.translate(mix(m[0],e[0],k/4),mix(m[1],e[1],k/4));c.rotate(a+(k%2?1:-1)*(1+.3*r(k+n)));fill('M0 6Q-20 -24 0 -52Q20 -24 0 6Z',col);c.restore();}}
  arm(.5);c.restore();
}
/** An Ent seen from straight above, facing angle a. say, 0 to 1, is a gesture: it turns, throws an arm out and leans in. */
export function entAbove(c,{x,y,size=1,i=0,t,a=0,say=0}) {
  const k=shapes(c),{shape,pen}=k,kind=KINDS[i%KINDS.length],r=n=>rnd(n+i*17);c.save();c.translate(x,y);c.scale(size,size);c.rotate(a+.05*Math.sin(t*2+i)+.42*say*(i%2?1:-1));c.translate(0,-34*say);
  for(const s of [-1,1]){const g=.12*Math.sin(t*5+i*2+s),far=say*(s===(i%2?1:-1)?1:.3);c.save();c.translate(s*70,0);c.rotate(s*.32*far);c.scale(1+.12*far,1+.32*far);c.translate(-s*70,0);shape(bough([[s*70,0,34],[s*128,-46,26],[s*(104+40*g),-150,17]]),kind.bark,6);for(let n=0;n<5;n++) shape(bough([[s*(104+40*g)+(n-2)*7,-142,9],[s*(100+40*g)+(n-2)*17,-184-10*(2-Math.abs(n-2)),6],[s*(98+40*g)+(n-2)*22,-222-12*(2-Math.abs(n-2)),2]]),kind.bark,4);c.restore();}
  shape('M-122 6C-126 -50 -60 -74 0 -74C60 -74 126 -50 122 6C116 62 60 78 0 78C-60 78 -116 62 -122 6Z',kind.bark,7);
  shape('M-26 -58L-12 -132L4 -138L20 -128L28 -58Z',kind.lit,5);
  for(let n=0;n<9;n++){const b=n/9*6.283+.3*r(n),l=74+34*r(n+9);shape(bough([[0,0,14],[Math.cos(b)*l*.5,Math.sin(b)*l*.5,9],[Math.cos(b+.12)*l,Math.sin(b+.12)*l,3]]),kind.bark,4);
    for(let m=0;m<4;m++){const v=.55+.15*m;c.save();c.translate(Math.cos(b+.05)*l*v,Math.sin(b+.05)*l*v);c.rotate(b+1.57+(m%2?.8:-.8));shape('M0 5Q-15 -17 0 -36Q15 -17 0 5Z',kind.leaf[(m+n)%2],4);c.restore();}}
  k.fill(oval(0,0,30,30),kind.dark);for(const q of [22,13,5]) k.line(oval(0,0,q),3.5,kind.lit);c.restore();
}
/** A walking tree: no face, only a leaning trunk, clutching boughs and roots that creep. */
export function huorn(c,{x,y,size=1,i=0,t,col='#1f2f2c',leaf='#2c4a3e',edge='#3d6654',cut=null}) {
  const {shape,fill,pen}=shapes(c),s=Math.sin(t*1.5+i*1.7);c.save();c.translate(x,y);c.scale(size,size);c.rotate(.05*s);
  let d='M-60 -640C-50 -400 -56 -200 -74 -90';for(let n=0;n<6;n++){const X=-190+n*76;d+=`Q${X+20} -50 ${X+10*Math.sin(t*4+n+i)} ${n%2?14:-2}Q${X+44} -40 ${X+62} -56`;}d+='C70 -200 50 -420 64 -640Z';if(cut!==null) d='M-60 -640C-50 -400 -58 -200 -76 0H76C62 -200 50 -420 64 -640Z';
  const K=shapes(c),parts=[d,...[-1,1].map(q=>bough([[q*6,-330,40],[q*46,-470,42],[q*120,-590,34],[q*(190+12*s),-740,22]]))];for(const p of parts) K.line(p,16,INK);for(const p of parts) K.fill(p,col);
  if(cut>.2) for(const [m,co] of [[1,'#d8a868'],[.62,'#b98048'],[.28,'#d8a868']]) shape(oval(0,0,76*m,(6+24*cut)*m),co,m===1?7:3);
  const p=[[-210,-800,140],[200,-820,150],[0,-760,150],[-110,-960,150],[120,-980,150],[0,-1090,120]];for(const [X,Y,r] of p) fill(oval(X+12*s,Y,r+9,r*.84+9),INK);for(const [X,Y,r] of p) fill(oval(X+12*s,Y,r,r*.84),leaf);
  for(let n=0;n<16;n++){const X=-280+560*rnd(n+i*7),Y=-1120+400*rnd(n*3+i);pen([X,Y,X+18,Y-18,X+40,Y-18,X+58,Y],7,n%3?INK:edge,.4,.1);}c.restore();
}
/** Orthanc inside its ring of stone. */
export function orthanc(c,{x,y,size=1,t}) {
  const {shape,line}=shapes(c);c.save();c.translate(x,y);c.scale(size,size);
  shape('M-120 0L-92 -640L-150 -860L-70 -760L-46 -940L-14 -770L14 -770L46 -940L70 -760L150 -860L92 -640L120 0Z','#17131d',8);for(const v of [-44,0,44]) line(`M${v} -20L${v*.8} -700`,5,'#3c3448');
  for(const [a,b] of [[-24,-560],[28,-420],[-20,-250]]) shape(`M${a} ${b}v-34q9 -16 18 0v34z`,'#e8943c',4);
  shape('M-520 60V-90H-440V-130H-390V-90H390V-130H440V-90H520V60Z','#2c2634',8);shape('M-60 60V-60Q0 -120 60 -60V60Z','#120e16',7);c.restore();
}
