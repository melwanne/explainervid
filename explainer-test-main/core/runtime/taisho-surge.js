import {smoothstep} from './motion.js';
import {drawPrintPerson,createPrintPen,scatter as rnd} from './taisho-print.js';
import {SURGE,surgeClock} from './taisho-acting.js';
import {drawInkPlace} from './taisho-ink-places.js';
import {drawDreadSky,drawInkBank,drawInkGround,drawInkFlank,drawInkNear,drawFromBelow,drawPlaceFromBelow} from './taisho-ink-shots.js';
import {INK_BODIES,dressInkBody,swingSword,plantedSword,inHand,feetOf} from '../characters/lotr-ink-bodies.js';
import {INK_CAST} from '../characters/lotr-ink.js';

/* One big move over two scenes. "surges up": someone kneels under a terrible weight, opens their eyes and bursts
 * upward. "raises sword": the cut lands while they are still rising, and the low angle finishes the same move.
 * Both run on one clock (SURGE), so the cut always meets. */
const {eyes:EYES,wake:WAKE,coil:COIL,rise:RISE,cut:CUT,top:HIT}=SURGE;
const lerp=(a,b,v)=>a+(b-a)*v,clamp=v=>Math.max(0,Math.min(1,v));
const out=v=>1-(1-clamp(v))**3,into=v=>clamp(v)**3,both=v=>smoothstep(0,1,v);
/** Overshoots and settles, like a weight on a spring. */
const settle=(t,hz=2.2,calm=5)=>t<=0?0:1-Math.exp(-calm*t)*Math.cos(6.283*hz*t);
/** A value through keys [time, value(s), ease]. Values may be objects of numbers. */
function through(keys,t) {
  let i=keys.findLastIndex(k=>k[0]<=t);if(i<0) return keys[0][1];if(i===keys.length-1) return keys[i][1];
  const [a,x]=keys[i],[b,y,ease=both]=keys[i+1],v=ease((t-a)/(b-a));
  return typeof x==='number'?lerp(x,y,v):Object.fromEntries(Object.keys(x).map(k=>[k,lerp(x[k],y[k],v)]));
}
/** The face and shoulders at each moment on the surge's clock. sy squashes or stretches the whole person. */
const FACE=[
  [0,{y:58,x:0,tilt:.09,lid:.55,gazeY:.9,brow:.1,worry:.8,open:.06,smile:-.3,shrug:6,roll:.02,turn:.08,sy:1,look:.05}],
  [1.62,{y:64,x:0,tilt:.1,lid:.5,gazeY:.9,brow:.1,worry:.9,open:.1,smile:-.4,shrug:10,roll:.02,turn:.08,sy:1,look:.05}],
  // The blow lands on him
  [1.76,{y:150,x:-14,tilt:.2,lid:.02,gazeY:.9,brow:-.5,worry:1,open:.72,smile:-1,shrug:-46,roll:.07,turn:-.25,sy:.9,look:-.2},into],
  [2.0,{y:128,x:-8,tilt:.16,lid:.04,gazeY:.9,brow:-.4,worry:1,open:.45,smile:-1,shrug:-26,roll:.05,turn:-.18,sy:.935,look:-.15},out],
  [WAKE,{y:132,x:-6,tilt:.13,lid:.05,gazeY:.6,brow:-.4,worry:1,open:.3,smile:-1,shrug:-20,roll:.04,turn:-.1,sy:.93,look:-.1}],
  [WAKE+.1,{y:112,x:0,tilt:.03,lid:1.1,gazeY:-.8,brow:-.8,worry:.1,open:.06,smile:-.6,shrug:0,roll:0,turn:0,sy:.95,look:0},out],
  [COIL,{y:112,x:0,tilt:.03,lid:1.05,gazeY:-.8,brow:-.8,worry:.1,open:.06,smile:-.6,shrug:4,roll:0,turn:0,sy:.95,look:0}],
  // Down before up
  [COIL+.17,{y:172,x:6,tilt:.12,lid:.5,gazeY:-.4,brow:-1,worry:0,open:.16,smile:-1,shrug:-60,roll:-.03,turn:.2,sy:.8,look:0},out],
  [RISE,{y:178,x:6,tilt:.13,lid:.45,gazeY:-.3,brow:-1,worry:0,open:.2,smile:-1,shrug:-64,roll:-.03,turn:.2,sy:.785,look:0}],
  [CUT,{y:-70,x:0,tilt:-.08,lid:1.15,gazeY:-.6,brow:-1,worry:0,open:1,shout:.7,smile:-.6,shrug:80,roll:.02,turn:-.2,sy:1.34,look:0},both],
  [HIT,{y:-30,x:0,tilt:-.07,lid:1.1,gazeY:0,brow:-1,worry:0,open:1,shout:1.05,smile:-.5,shrug:56,roll:-.05,turn:-.3,sy:1.07,look:-.1},out],
  [HIT+.5,{y:20,x:0,tilt:.03,lid:.95,gazeY:.55,brow:-.85,worry:0,open:.8,shout:.75,smile:-.5,shrug:0,roll:-.02,turn:-.12,sy:.985,look:0}],
  [HIT+.9,{y:14,x:0,tilt:.02,lid:.9,gazeY:.6,brow:-.7,worry:0,open:.04,smile:-.3,shrug:8,roll:-.02,turn:-.1,sy:1,look:0}],
  [6,{y:12,x:0,tilt:.015,lid:.86,gazeY:.65,brow:-.7,worry:0,open:.02,smile:-.3,shrug:10,roll:-.02,turn:-.08,sy:1,look:0}],
].map(([t,face,ease])=>[t,{shout:0,...face},ease]);
/** Heights of the soles are written for Aragorn, whose hips are at 2600 and soles at 4600. */
const sole=(name,y)=>{const S=feetOf(name),hip=S<4600?2150:2600;return hip+(y-2600)*(S-hip)/2000;};
/** The person with their feet at 0,0 in their own units. t is the clock, now the real time that trembling runs on. wind is how the cloak blows. */
function figure(c,name,t,now,{pose,wind,w}) {
  const who=INK_CAST[name],{sy,...f}=through(FACE,t),breath=Math.sin(now*(t<COIL?9:3.6)),strain=t>1.76&&t<RISE?1:0;
  const p={t:now,view:0,alive:false,wind:.9,gust:-.9*wind,...f,x:f.x+strain*4*Math.sin(now*53),tilt:f.tilt+strain*.012*Math.sin(now*47),shrug:f.shrug+8*breath};
  c.save();c.scale(1/Math.sqrt(sy),sy);const feet=pose.feet??feetOf(name,true);c.translate(-545,-feet);
  const feetAt=c.getTransform(),body=dressInkBody(name,who,{action:'stays still',value:0,t:now,drag:-.5*wind+.3,breath,wind,w,feetAt,pose});
  drawPrintPerson(c,{...who,wear:body.wear},p);c.restore();
}
/** Tapered speed lines in flat colours. */
function streaks(K,n,seed,at) {for(let i=0;i<n;i++){const {q,w,col}=at(i,k=>rnd(i*7+k+seed));K.pen(q,w,col,.6,.02);}}

/** First half: down from Sauron's eyes to the man under them, and in. */
function crushed(c,{t,f,now,held},{W,H,scene}) {
  const name=scene.character;
  const tall=H>W,u=tall?W/1080:H/1500,FLOOR=1400,place=scene.background;
  const cam=through([[0,{y:400,z:1.75,x:540}],[.28,{y:410,z:1.7,x:540}],[1.18,{y:1010,z:1.03,x:540}],[1.62,{y:1015,z:1.06,x:540},both],[1.82,{y:1090,z:1.75,x:540},out],[2.5,{y:1130,z:2.0,x:536}],[COIL,{y:1140,z:2.08,x:536}],[RISE,{y:1190,z:2.3,x:540},out],[CUT,{y:640,z:1.75,x:548},into]],t);
  if(!tall) cam.z=1+(cam.z-1)*.72;
  const jolt=t>1.76?26*Math.exp(-7*(t-1.76)):0,sx=jolt*Math.sin(now*140),sy=jolt*Math.cos(now*117)+(t>COIL&&t<RISE?3*Math.sin(now*160):0);
  const layer=(p,fn)=>{const z=1+(cam.z-1)*p,x=540+(cam.x-540)*p,y=960+(cam.y-960)*p;c.save();c.translate(W/2+sx*p*u,H/2+sy*p*u);c.scale(z*u,z*u);c.translate(-x,-y);fn();c.restore();};
  // Someone looming fills the sky; with no one there, the place itself does
  const loom=scene.with;
  layer(.35,()=>{if(loom) drawDreadSky(c,{x:540,y:560,r:3600,t:now});else{const w=tall?1500:3400,h=tall?2500:2100;c.translate(540-w/2,960-h/2);drawInkPlace(c,place,{W:w,H:h,t:now,ground:h*.68});}});
  // He leans down out of the sky as the blow falls
  const lean=through([[0,0],[1.45,.02],[1.62,-.1],[1.78,1,into],[3.4,1.12]],t);
  if(loom) layer(.75,()=>{const s=1.15+.32*Math.max(0,lean)+.03*Math.min(0,lean);c.translate(540,560+130*lean);c.scale(s,s);c.translate(-540,-640);
    drawPrintPerson(c,INK_CAST[loom],{t:held,wind:.5,tilt:-.03+.05*lean,gazeY:.55+.35*lean,brow:-.3-.6*Math.max(0,lean),lid:1-.12*lean,look:0.04*Math.sin(now)});});
  const K=createPrintPen(c);
  if(loom) layer(.82,()=>{c.translate(-1360,0);drawInkBank(c,{W:3800,y:1180,bottom:3200,r:170,col:'#8f3a36',t:now,seed:3});});
  if(loom) layer(.88,()=>{for(const [x,y,w,flag,seed,dir] of [[40,900,190,'#b0332c',4,1],[1055,1010,170,'#3560b4',9,-1],...(tall?[]:[[-560,820,230,'#3560b4',2,1],[1650,860,220,'#b0332c',6,-1]])]) drawInkFlank(c,place,{x,y,base:2600,w,t:now,flag,seed,dir});});
  if(loom) layer(.93,()=>{c.translate(-1240,0);drawInkBank(c,{W:3600,y:1330,bottom:3200,r:140,col:'#b9574a',t:now,seed:21});});
  layer(1,()=>{
    c.save();c.translate(-1200,0);drawInkGround(c,place,{W:3480,H:3000,y:FLOOR,u:1,t:now});c.restore();
    // Force coming down on him
    if(t>1.66&&t<RISE) streaks(K,26,Math.round(held*30)*3,(i,r)=>{const x=250+580*r(1),y=300+900*r(2),l=(t<2?420:170)*(.4+r(3));return {q:[x,y,x,y+l*.3,x,y+l*.7,x,y+l],w:7+8*r(4),col:i%3?'#f6ead0':'#0a070c'};});
    const wind=through([[0,.85],[1.62,.95],[1.8,-.35,out],[2.2,.25],[COIL,.4],[RISE,-.2],[CUT,.1]],f),rise=clamp((f-RISE)/(CUT-RISE));
    c.save();c.translate(540,FLOOR+14);c.scale(.158,.158);
    if(rise>0){
      // The smear: his colours drawn out behind him, and the body stretched off the ground
      streaks(K,16,40,(i,r)=>{const s=i%2?1:-1,x=s*(560+620*r(1)),h=-(700+3600*rise*(.4+.6*r(2)));return {q:[x,40,x*.92,h*.3,x*.8,h*.7,x*.62,h],w:90+130*r(3),col:INK_BODIES[scene.character].smear[i%5]};});
      const g=swingSword(.35+.3*rise,{bend:.18,body:name});figure(c,scene.character,f,held,{wind:-.35,w:15,pose:{stance:'crouch',feet:sole(name,lerp(3800,4450,out(rise))),arms:[{...swingSword(.3,{body:name}).arm,side:1,grip:null},g.arm],...inHand(name,g)}});
    }else figure(c,scene.character,f,held,{wind,w:lerp(17,11,clamp(cam.z-1)),pose:{stance:'kneel',...plantedSword(name)}});
    // Dust where he pushed off
    if(rise>0) {const puffs=[];for(const s of [-1,1]) for(const [d,r,y] of [[700,330,.3],[1080,240,.9],[1330,190,.2],[1640,130,1.1],[1850,80,2.6]]){const q=new Path2D();q.arc(s*d*(.62+.6*rise),-r*y*(.6+.7*rise),r*(1.1-.35*rise)*(s>0?1:.86),0,7);puffs.push(q);}for(const q of puffs) K.line(q,60,'#0a070c');for(const q of puffs) K.fill(q,'#d8cba8');}
    c.restore();
  });
  // Something close to us, sliding by as the camera comes down
  layer(1.7,()=>drawInkNear(c,place,{x:-1500,y:1800,w:4200,bottom:3400}));
}

/** His eyes, slammed across the picture: shut, then open. */
function eyes(c,{t,f,now,held},{W,H,scene}) {
  if(t<EYES||t>=COIL) return;
  const tall=H>W,u=tall?W/1080:H/1300,K=createPrintPen(c),v=out((t-EYES)/.13),gone=into((t-COIL+.13)/.13),h=(tall?H*.17:H*.21)*v*(1-gone),mid=H*(tall?.43:.36),x=W*1.1*(1-v),X=tall?-40:W*.17,R=tall?W+40:W*.83,s=(tall?2.3:1.9)*u*(1+.07*settle(t-WAKE,3,7)+.03*(t-EYES));
  const d=`M${X+x} ${mid-h+34*u}L${R} ${mid-h-34*u}V${mid+h-30*u}L${X-x*.2} ${mid+h+38*u}Z`;K.line(d,46*u,'#0a070c');K.line(d,26*u,'#f3e6c8');K.fill(d,t<WAKE?'#5a1f2a':'#c8502c');K.line(d,8*u,'#0a070c');
  c.save();c.clip(new Path2D(d));c.translate(W/2-541*s+x*.5,mid-645*s);c.scale(s,s);const {sy,...p}=through(FACE,f);drawPrintPerson(c,INK_CAST[scene.character],{t:held,...p,y:0,x:4*Math.sin(now*53),shrug:0,roll:0,turn:0,tilt:.02,open:0,gazeY:t<WAKE?.5:-.25,wind:1});c.restore();
}

const spares=[];const spare=i=>spares[i]??=document.createElement('canvas');
/** Second half, from the ground: the same rise, finished. */
function risen(c,{t,f},{W,H,scene,loomed}) {
  const name=scene.character,body=INK_BODIES[name],full=4600/feetOf(name);
  const tall=H>W,place=scene.background,u=H/1920,K=createPrintPen(c),after=t-HIT,push=1+.035*clamp((t-CUT)/.3)+.02*Math.max(0,after),jolt=after>0?22*Math.exp(-6*after):0;
  // Afterwards the camera climbs towards his face and the blade
  const climb=both((t-HIT-.55)/1.35),z=push+.42*climb,fx=W*.5,fy=lerp(H*.6,H*.26,climb),sy=lerp(H*.6,H*.36,climb);
  c.save();c.translate(W/2+jolt*Math.sin(t*150),sy+jolt*Math.cos(t*121));c.scale(z,z);c.translate(-fx,-fy);
  // Under someone looming, the sky is still theirs until the sword reaches the top; then the day breaks out from the blade
  const X=W/2-49*u,Y=H*.13;if(loomed) drawDreadSky(c,{x:X,y:Y,r:W+H,t});else drawPlaceFromBelow(c,spare(5),place,{W,H,t});
  // With no one there, the light only sweeps across the place
  if(after>0&&(loomed||after<.9)){const r=(W+H)*out(after/.32),q=new Path2D();q.arc(X,Y,r,0,7);if(!loomed) q.arc(X,Y,(W+H)*clamp((after-.12)/.6)**1.5,0,7);K.line(q,40*u,'#f6ead0');c.save();c.clip(q,'evenodd');drawDreadSky(c,{x:X,y:Y,r:W+H,t:t*2.2,cols:['#2f5a9a','#e9cf7c'],n:16});c.restore();}
  if(loomed) drawInkBank(c,{W,y:H*.52,bottom:H,r:170*u,col:'#a8483f',t,seed:3});
  if(loomed) for(const [i,x,h,flag,d] of [[0,W/2-455*u,2300,'#b0332c',1],[1,W/2+475*u,2700,'#3560b4',-1],...(tall?[]:[[3,W/2-1250*u,2900,'#3560b4',1],[4,W/2+1280*u,2200,'#b0332c',-1]])]) drawFromBelow(c,spare(i),{x,foot:H*1.04,w:760,h:h+420,near:1.25*u,far:.36*u,res:.8*u,draw:o=>drawInkFlank(o,place,{x:380,y:700,base:h+440,w:430,t,flag,seed:i*7+2,dir:d})});
  if(loomed) drawInkBank(c,{W,y:H*.74,bottom:H*1.1,r:190*u,col:'#b9574a',t,seed:12});drawInkGround(c,place,{W,H,y:H*.925,u:1.5*u,t});
  // One long arc from hip to sky, a little past the top, then back
  const up=out((f-CUT)/(HIT-CUT)),A=f<HIT?lerp(.62,3.2,up):3.2-.2*settle(f-HIT-.1,1.5,4.2),g=swingSword(A,{size:1.5,body:name}),B=Math.max(.62,A-1.7*(1-up)**.8);
  const feet=sole(name,f<HIT?lerp(4050,4640,up):4640-40*settle(f-HIT-.1,2,5)),wind=f<HIT?lerp(-.5,.1,up):.1+.85*settle(f-HIT-.05,.75,2.6)+.05*Math.sin(t*2.2);
  const ow=6600,oh=7000;drawFromBelow(c,spare(2),{x:W/2+54*u,foot:H*1.05,w:ow,h:oh,near:.8*u,far:.129*u,res:.44*u,draw:o=>{const k=createPrintPen(o);o.translate(ow/2,oh-40);o.scale(full,full);
    if(f<HIT+.05&&A-B>.09){
      // The blade's path, as one flat crescent
      const {sy:st}=through(FACE,f);k.c.save();k.c.scale(1/Math.sqrt(st),st);const at0=body.fit?.({x:950,y:1440})??{x:950,y:1440},q=(1218*(body.long??1)+1477*(body.blade??1))/2695,cx=1080-at0.x-545,cy=at0.y-feet,at=(a,r)=>[cx-Math.sin(a)*r,cy+Math.cos(a)*r].join(' '),n=18,ring=(r0,r1,col)=>{let d='';for(let i=0;i<=n;i++){const v=i/n;d+=`${i?'L':'M'}${at(lerp(B,A+.05,v),r1)}`;}for(let i=n;i>=0;i--){const v=i/n;d+=`L${at(lerp(B,A+.05,v),lerp(r1,r0+(r1-r0)*Math.min(1,up**5),v**1.6))}`;}k.fill(d+'Z',col);};
      ring(1050*q,2860*q,'#0a070c');ring(1130*q,2800*q,'#f6ead0');ring(1700*q,2600*q,'#b7c4cc');k.c.restore();}
    // A glint runs up a blade; a staff lights at the tip
    const held=inHand(name,g);if(held.sword&&after>.5) held.sword={...held.sword,shine:after<1.2?(after-.5)/.7:null};if(held.staff) held.staff.glow=clamp(after/.25);
    if(f<HIT) streaks(k,18,90,(i,r)=>{const x=-900+1800*r(1),y=-5200*r(2),l=1300*(1-up*.6);return {q:[x,y,x,y+l*.3,x,y+l*.7,x,y+l],w:50*r(3)+16,col:i%2?'#f6ead0':'#0a070c'};});
    figure(o,scene.character,f,f,{wind,w:9.5,pose:{stance:'crouch',feet,arms:[{...swingSword(.24+.2*(1-up),{side:1,body:name}).arm,grip:null},g.arm],...held}});
  }});
  c.restore();
}

/** Returns t => draw one frame of "surges up", "raises sword" or "raises staff". */
export function createSurgePage({scene,stage,loomed=false}) {
  const first=scene.action==='surges up',clock=first?surgeClock(scene.length):null;
  return now=>{
    const {ctx:c,W,H}=stage,F=Math.floor(now*30+.01);c.save();
    if(first){
      const at=clock.at,t=Math.min(at(now),CUT-.001),n=t<COIL-.02?3:t<RISE-.02?2:1,held=(F-F%n)/30,s={t,f:Math.min(at(held),CUT-.001),now,held};
      crushed(c,s,{W,H,scene});eyes(c,s,{W,H,scene});
    }else{
      // With an impact, the picture freezes on it for five frames
      const n=F-11,t=CUT+(scene.impact&&n>=0?n<5?11/30+.001:now-4/30:now),G=Math.floor((t-CUT)*30+.01);
      risen(c,{t,f:CUT+(t<HIT+.16?G:G-G%3)/30},{W,H,scene,loomed});
    }
    c.restore();
  };
}
