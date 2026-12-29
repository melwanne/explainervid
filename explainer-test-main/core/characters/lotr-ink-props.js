import {curlFlame} from '../runtime/taisho-woodblock.js';
import {createPrintPen,scatter as rnd} from '../runtime/taisho-print.js';
import {INK,BONE} from '../runtime/taisho-ink.js';
import {INK_CAST} from './lotr-ink.js';

/* Things people hold, in the cast's flat ink look. They depend only on what is passed in. */
const shape=(K,p,col,w=5)=>{K.line(p,w,INK);K.fill(p,col);};
const disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p;};
/** Flat tongues of fire, each colour inside the last. */
export function drawInkFlame(K,x,y,w,h,sway,cols=['#cf4a2c','#ee8a3c','#f8dc78'],edge=5) {
  if(curlFlame(K,x,y,w,h,sway,cols,edge)) return;
  cols.forEach((col,i)=>{const k=1-i*.3,a=w*k,b=h*k*(i?.9:1),q=sway*k,p=`M${x-a} ${y}C${x-a*1.7} ${y-b*.4} ${x-a*.2-q*.5} ${y-b*.55} ${x+q} ${y-b}C${x+a*.15+q*.3} ${y-b*.66} ${x+a*1.9} ${y-b*.5} ${x+a} ${y}Z`;if(!i&&edge) K.line(p,edge*2,INK);K.fill(p,col);});
}
/** Anduril, the sword reforged from the shards of Narsil. (x,y) is the middle of the grip, angle 0 points
 * straight up, size 1 has a blade 900 long. As in the book, the blade bears seven stars between a
 * crescent moon and a rayed sun. shine 0-1 runs a glint up the blade. The hilt's shape is invented. */
export function drawAnduril(ctx,{x,y,angle=0,size=1,shine=null}) {
  const K=createPrintPen(ctx),{c,fill,line,inside,pen}=K;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
  const blade='M-36 -92L-31 -860L0 -985L31 -860L36 -92Z';
  shape(K,blade,'#e3e9ec',12);inside(blade,()=>{
    fill('M4 -80L4 -985H60V-80Z','#b7c4cc');pen([0,-985,1,-900,-1,-780,0,-700],4,INK,.2,.1);pen([0,-260,1,-200,-1,-150,0,-95],5,INK,.1,.6);
    // Sun by the hilt, seven stars, moon toward the point
    const sun=-300;for(let i=0;i<12;i++){const a=i/12*6.283;line(`M${Math.cos(a)*15} ${sun+Math.sin(a)*15}L${Math.cos(a)*24} ${sun+Math.sin(a)*24}`,3.4,'#6d5a34');}fill(disc(0,sun,11),'#6d5a34');
    for(let i=0;i<7;i++){const Y=-362-i*42;let d='';for(let j=0;j<10;j++){const a=j/10*6.283-1.571,r=j%2?5:12.5;d+=`${j?'L':'M'}${Math.cos(a)*r} ${Y+Math.sin(a)*r}`;}fill(d+'Z','#4d5b6a');}
    fill('M10 -662A19 19 0 1 0 10 -628A14 14 0 1 1 10 -662Z','#4d5b6a');
    if(shine!=null){const Y=-60-shine*1060;fill(`M-60 ${Y+70}L60 ${Y-10}V${Y-120}L-60 ${Y-40}Z`,'#ffffff');}
  });
  shape(K,'M-19 -84H19L16 92H-16Z','#5a3527',10);inside('M-19 -84H19L16 92H-16Z',()=>{for(let i=0;i<9;i++) line(`M-24 ${-70+i*21}L24 ${-84+i*21}`,3.4,INK);});
  const guard='M-150 -112C-120 -84 -60 -98 0 -98C60 -98 120 -84 150 -112C158 -92 146 -62 118 -60C70 -58 40 -66 0 -66C-40 -66 -70 -58 -118 -60C-146 -62 -158 -92 -150 -112Z';
  shape(K,guard,'#d2a84c',10);pen([-120,-88,-60,-86,60,-86,120,-88],4,'#f6e3a0',.1,.1);shape(K,disc(0,-82,17),'#dfe8ec',7);
  shape(K,disc(0,112,30),'#d2a84c',10);line(disc(0,112,17),4,INK);c.restore();
}
/** Any other blade, held like Anduril: (x,y) is the middle of the grip and angle 0 points straight up. length is the
 * blade at size 1. leaf swells it toward the point, as the barrow-blades are, and marks(K) draws on it. */
export function drawInkBlade(ctx,{x,y,angle=0,size=1,shine=null},{length=640,wide=34,leaf=0,col='#e3e9ec',shade='#b7c4cc',grip='#4a3428',metal='#d2a84c',marks}={}) {
  const K=createPrintPen(ctx),{c,fill,inside,pen}=K,L=length,w=wide;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
  const blade=`M${-w} -86C${-w*(1-leaf*.5)} ${-86-L*.3} ${-w*(1+leaf)} ${-86-L*.5} ${-w*(1+leaf*.8)} ${-86-L*.7}L0 ${-86-L}L${w*(1+leaf*.8)} ${-86-L*.7}C${w*(1+leaf)} ${-86-L*.5} ${w*(1-leaf*.5)} ${-86-L*.3} ${w} -86Z`;
  shape(K,blade,col,12);inside(blade,()=>{fill(`M3 -80V${-86-L}H90V-80Z`,shade);pen([0,-86-L,1,-86-L*.7,-1,-86-L*.4,0,-90],4,INK,.2,.4);marks?.(K);if(shine!=null){const Y=-60-shine*(L+150);fill(`M-90 ${Y+70}L90 ${Y-10}V${Y-110}L-90 ${Y-40}Z`,'#ffffff');}});
  shape(K,'M-19 -84H19L16 82H-16Z',grip,10);inside('M-19 -84H19L16 82H-16Z',()=>{for(let i=0;i<8;i++) K.line(`M-24 ${-70+i*21}L24 ${-84+i*21}`,3.4,INK);});
  shape(K,'M-92 -100C-60 -84 -30 -92 0 -92C30 -92 60 -84 92 -100C98 -80 84 -58 60 -60C30 -62 20 -66 0 -66C-20 -66 -30 -62 -60 -60C-84 -58 -98 -80 -92 -100Z',metal,10);shape(K,disc(0,98,24),metal,9);c.restore();
}
/** Gandalf's staff: a plain length of wood. (x,y) is where he grips it, up and down how far it runs each way.
 * glow 0-1 lights the tip, as he did in Moria. */
export function drawInkStaff(ctx,{x,y,angle=0,up=1100,down=2600,glow=0,t=0}) {
  const K=createPrintPen(ctx),{c,fill,inside,pen}=K;c.save();c.translate(x,y);c.rotate(angle);
  if(glow>.01){const r=(230+16*Math.sin(t*7))*glow;for(let i=0;i<14;i++){const a=i/14*6.283+t*.4,l=r*(i%2?1.9:1.45);fill(`M${Math.cos(a-.09)*r*.8} ${-up+Math.sin(a-.09)*r*.8}L${Math.cos(a)*l} ${-up+Math.sin(a)*l}L${Math.cos(a+.09)*r*.8} ${-up+Math.sin(a+.09)*r*.8}Z`,'#fff6d6');}shape(K,disc(0,-up,r),'#fff6d6',12);fill(disc(0,-up,r*.62),'#ffffff');}
  const d=`M-30 ${-up+60}C-52 ${-up+20} -40 ${-up-34} 4 ${-up-40}C46 ${-up-36} 54 ${-up+24} 32 ${-up+64}C22 ${-up+300} 36 ${-up*.3} 28 0C22 ${down*.4} 34 ${down*.7} 20 ${down}H-18C-30 ${down*.7} -20 ${down*.4} -28 0C-36 ${-up*.3} -20 ${-up+300} -30 ${-up+60}Z`;
  shape(K,d,'#8a6238',13);inside(d,()=>{for(let i=0;i<9;i++){const Y=-up+90+i*(up+down)/9;pen([-10+i%3*9,Y,-14+i%3*9,Y+70,-6+i%3*9,Y+150,-10+i%3*9,Y+230],5,INK,.2,.05);}pen([20,-up+90,14,-up*.4,18,down*.3,12,down*.8],7,'#c99a5e',.1,.05);});c.restore();
}
/** Fingers closed round a grip at (x,y), three for Sauron: draw them after what is held. */
export function drawInkGrip(ctx,{x,y,angle=0,scale=13,skin=BONE,shade='#d9b49a',nail='#fbe9e0',ink='#8a5a48',fingers=4}) {
  const K=createPrintPen(ctx),{c}=K;c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  for(let i=fingers-1;i>=0;i--){const Y=-4.9+i*3.3,r=1.85-(i===3?.25:0),l=i===3?3.4:4.6,p=`M4 ${Y-r}H${-l+r}A${r} ${r} 0 0 0 ${-l+r} ${Y+r}H4A${r} ${r} 0 0 0 4 ${Y-r}Z`;
    K.line(p,.95,INK);K.fill(p,skin);K.inside(p,()=>K.fill(`M-9 ${Y+r*.35}H9V${Y+r+1}H-9Z`,shade));
    const n=new Path2D();n.ellipse(-l+1.5,Y-.1,1,.95,0,0,7);K.fill(n,nail);K.line(n,.2,ink);}
  c.restore();
}
/** A palantir: a dark crystal globe with fire at its heart. inner(c) draws what is seen in it, and wake 0-1 lights it. */
export function drawSeeingStone(ctx,{x,y,r,t=0,wake=1},inner) {
  const K=createPrintPen(ctx),{c,fill,line,inside,pen}=K,ball=disc(x,y,r);
  line(ball,20,INK);fill(ball,'#241c2c');
  inside(ball,()=>{
    c.globalAlpha=wake;fill(disc(x,y+r*.25,r*(.92+.02*Math.sin(t*3))),'#5a2430');fill(disc(x,y+r*.4,r*(.74+.02*Math.sin(t*3+1))),'#9a3a2c');fill(disc(x,y+r*.55,r*(.52+.02*Math.sin(t*3+2))),'#d8662e');c.globalAlpha=1;
    for(let i=0;i<9;i++){const u=(i*4%9)/8,h=r*(.7+.55*rnd(i+3))*wake*(1+.14*Math.sin(t*(4+rnd(i))+i*2));drawInkFlame(K,x+(u-.5)*r*1.9,y+r*1.02,r*.17,h,r*.1*Math.sin(t*2.6+i));}
    inner?.(c);
    for(let i=0;i<4;i++){const u=(i*2+1)/8,h=r*(.34+.2*rnd(i+13))*wake*(1+.16*Math.sin(t*5+i*2));drawInkFlame(K,x+(u-.5)*r*1.8,y+r*1.02,r*.15,h,r*.08*Math.sin(t*3+i));}
  });
  // Light on the crystal
  const arc=(a,b,q,w,col)=>{const p=new Path2D();p.arc(x,y,r*q,a,b);c.lineCap='round';line(p,w,col);};
  arc(3.5,4.35,.9,r*.045,'#d8cfe0');arc(4.5,4.62,.9,r*.045,'#d8cfe0');arc(.2,1,.93,r*.018,'#8d7f9c');
}
/** One of a person's own arms, seen through their eyes. It always comes in from its own side of the picture, never up
 * the middle: side 1 is their right, -1 their left. Draw in a space 1080 wide, with y about 760 at eye level.
 * With holding(ctx,{x,y,angle}) the hand closes round that thing at (x,y), leaning by angle; without it the open hand
 * rests on something, its wrist at (x,y). Keep what is held upright and beside any face behind it, clear of the eyes. */
export function drawOwnArm(ctx,name,{side=1,x,y,angle=0,holding=null,hand={}}) {
  const {arm,skin,shade,grip,build}=INK_CAST[name],X=side>0?x:1080-x,lean=side>0?angle:-angle,hold=lean*.6;
  const own=fn=>{ctx.save();if(side>0){ctx.translate(1080,0);ctx.scale(-1,1);}fn();ctx.restore();};
  // Drawn as the left arm and mirrored for the right, so fingertips come round the grip towards the viewer
  const gx=1080-X,edge=Math.min(70,gx-40);
  if(!holding){own(()=>arm(ctx,{wrist:{x:gx,y},elbow:{x:edge,y:y+610},hand:{pose:name==='Sauron'?'gauntlet':'cover',build,angle:-1.0916,scale:15,back:true,curl:.12,...hand},width:96}));return;}
  own(()=>arm(ctx,{wrist:{x:gx-100*Math.cos(hold)+30*Math.sin(hold),y:y+100*Math.sin(hold)+30*Math.cos(hold)},elbow:{x:Math.min(gx-190,edge),y:y+800},hand:{fist:true,angle:-.12-hold,scale:15,...hand},width:98}));
  holding(ctx,{x,y,angle});
  own(()=>drawInkGrip(ctx,{x:gx+4,y,angle:-lean*.85,scale:15,...(skin?{skin}:{}),...(shade?{shade:shade[0],nail:skin,ink:shade[1]}:{}),...grip}));
}
