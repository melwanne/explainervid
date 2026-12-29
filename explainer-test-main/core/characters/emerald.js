import {drawInkMaterial} from '../runtime/taisho-materials.js';

import {createCast} from '../runtime/taisho-cast.js';
import {inkTools} from '../runtime/taisho-ink-tools.js';

export function createEmeraldCast(purposes={}) {
  const actor=(id,role,draw,royal=false)=>({role,purpose:purposes[id]??role,draw,royal});
  return createCast({
    sentinel:actor('sentinel','Spectral sentry',drawSpectral),
    sovereign:actor('sovereign','Crowned spectral commander',drawSpectral,true),
    raider:actor('raider','Armoured infantry',drawRaider),
    skyRider:actor('skyRider','Mounted winged scout',drawSkyRider),
  });
}

// Ground anchor. Weapon 0: none, 1: spear, 2: sword. Attack in radians.
export function drawSpectral(c,{x,y,scale=1,royal=false,stride=0,turn=0,weapon=0,attack=0,wind=0,tPose=false}) {
  c.save(); c.translate(x,y); const k=scale*(royal?1.25:1); c.scale(k,k);
  const ink='#071417',gold=royal?'#e4ba6d':'#719b8c',jade='#8dffce';
  const plate=c.createLinearGradient(-85,0,85,0);
  ['#4b8c79','#152e32','#41685d','#102528','#347768'].forEach((col,i)=>plate.addColorStop(i/4,col));
  function path(d,fill,edge=ink,w=2,bounds){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(bounds){const [x,y,w,h]=bounds;drawInkMaterial(c,p,{x,y,w,h},'steel',{strength:.65,seed:12,rim:jade})}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
  }
  function pair(fn){for(const sign of [-1,1]){c.save();c.scale(sign,1);fn(sign);c.restore()}}
  function jewel(x,y,r){c.save();c.translate(x,y);c.scale(r,r);path('M0 -1.5L1 0 0 1.5 -1 0Z','#118574',gold,.18);path('M0 -1.2L.08 .6 -.74 0Z',jade,null);c.restore()}
  const glow=c.createRadialGradient(0,-320,10,0,-320,182);
  glow.addColorStop(0,'#4affbf73');glow.addColorStop(1,'#14c7a000');c.fillStyle=glow;c.fillRect(-190,-510,380,380);
  if(royal) pair(()=>{
    path('M14 -456 A83 83 0 0 1 61 -317 L68 -339 A77 77 0 0 0 23 -446Z','#bf9251',gold,1);
    for(let j=0;j<9;j++){c.save();c.translate(0,-374);c.rotate(.26+j*.16);path('M0 -87V-92',null,gold,1);c.restore()}
  });
  const hem=c.createLinearGradient(0,-160,0,0);hem.addColorStop(0,'#10292b');hem.addColorStop(.8,'#196453');hem.addColorStop(1,'#31ffb800');
  pair(sign=>{
    c.save();c.translate(0,-310);c.rotate(sign*wind);c.translate(0,310);c.scale(royal?1.18:.84,1);
    path('M0 -311 L67 -337 Q95 -222 110 -97 L135 -12 93 -52 111 0 48 -33 0 -7Z',hem,null);
    for(let i=0;i<5;i++)path(`M${45+i*5} -292 Q${56+i*6} -103 ${78+i*11} ${-16-i*5} L${69+i*11} -47Z`,'#07111766',null);
    path('M69 -299 Q90 -112 121 -40',null,gold,1.6);c.restore();
    c.save();c.translate(0,-170);c.rotate(sign*stride*.18);c.translate(0,170+Math.min(0,sign*stride*23));
    path('M7 -179 L49 -178 50 -119 43 -34 63 -15 62 -8 14 -8 16 -38Z',plate,ink,3);
    path('M9 -120L31 -138 51 -119 33 -55Z','#152e32',gold,1.5);
    path('M33 -55L31 -127 41 -112Z','#588b78',null);
    c.restore();c.save();c.translate(70,-288);c.rotate(tPose?-Math.PI/2:-sign*stride*.19-(sign===1?attack:0));c.translate(-70,288);
    path('M46 -290 L83 -290 96 -217 89 -172 69 -171 64 -229Z',plate,ink,3);
    for(let i=0;i<4;i++){c.save();c.translate(0,i*14);path('M63 -266L90 -275 95 -253 68 -240Z',plate,ink);path('M69 -244L93 -256',null,gold,1);c.restore()}
    if(sign===1 && weapon){
      c.save();c.translate(81,-160);c.rotate(.23+attack*2.03);
      path('M-4 43V-270H4V43Z','#544032',gold,2);
      path(weapon===1?'M0 -234L-16 -284 0 -346 16 -284Z':'M-12 -37L-7 -220 10 -256 13 -37 35 -42 30 -30 -33 -30 -38 -42Z','#75c8ac',jade,3);
      path('M0 -41V-225',null,ink,2);c.restore();
    }
    path('M70 -178L90 -180 96 -160 86 -146 68 -154 65 -166Z','#294a44');
    for(let i=0;i<4;i++)path(`M${70+i*6} -166l2 13`,null,ink,2);
    c.restore();
  });
  path('M-44 -215 L44 -215 64 -109 0 -62 -64 -109Z','#122629',gold,2);
  path('M0 -71L-18 -157 0 -193 18 -157Z','#235047',gold,1.5);
  for(let i=0;i<5;i++){c.save();c.translate(0,-i*19);path('M-48 -194 L0 -170 48 -194 44 -218 0 -199 -44 -218Z',plate,ink,2);path('M-45 -198L0 -175 45 -198',null,gold,1);c.restore()}
  path('M-68 -300 L-30 -327 30 -327 68 -300 44 -249 0 -225 -44 -249Z',plate,ink,3,[-70,-328,140,104]);
  pair(()=>{
    if(royal)path('M0 -292L87 -364 68 -294 0 -260Z','#193633',gold,2);
    c.save();c.scale(royal?1.18:.95,1);
    for(let i=2;i>=0;i--){c.save();c.translate(0,i*12);path('M32 -310 Q70 -333 104 -285 Q65 -287 49 -267Z',plate,ink,2,[32,-322,74,56]);path('M52 -273Q68 -291 98 -287',null,gold,1.4);c.restore()}
    if(royal)jewel(66,-300,7);c.restore();
    path('M3 -251Q23 -254 50 -281L14 -252Z',gold,null);
    if(royal)for(let i=0;i<3;i++)path(`M0 ${-271+i*7}Q30 ${-271+i*6} 75 -295`,null,gold,1.5);
  });
  jewel(0,-273,royal?15:8);
  c.translate(13*turn,-350);c.transform(1-.16*Math.abs(turn),0,.08*turn,1,0,0);c.translate(0,350);
  path('M-44 -362 Q-42 -412 0 -413 Q42 -412 44 -362 L33 -309 0 -289 -33 -309Z','#071f20',ink,3);
  pair(()=>{
    path('M0 -383 L36 -378 34 -341 21 -333 18 -312 0 -302Z',plate,ink,1.8);
    path('M2 -349 L28 -369 32 -354 11 -341Z',ink,null);
    c.shadowColor=jade;c.shadowBlur=10;path('M7 -351L27 -361 21 -352 11 -349Z',jade,null);c.shadowBlur=0;
    path('M5 -340L27 -347 13 -335 7 -313Z','#102829',null);
    for(let i=0;i<3;i++)path(`M${4+i*5} -327l1 ${19-i*3}`,null,gold,1);
    path('M0 -371L0 -413Q47 -405 45 -355L40 -307 28 -296 34 -371Z',plate,ink,2,[0,-413,47,115]);
    path('M0 -371L34 -377 41 -314',null,gold,2);
    if(royal){
      path('M0 -371L0 -447 17 -402 33 -432 37 -396 57 -409 42 -372Z','#976d39',gold,2);
      path('M3 -378L3 -426 17 -393 30 -416 31 -390 47 -399 39 -379Z','#18322c',null);
      jewel(30,-395,4);
    }
  });
  if(royal)jewel(0,-393,13);
  c.restore();
}
const ink='#110b14',bone='#b89a72';
// Ground anchor; turn by mirroring the caller's coordinate space.
export function drawRaider(c,{x,y,scale=1,angle=0,strike=0,tPose=false}) {
  const {at,p}=inkTools(c);
  at(x,y,scale,angle,()=>{
    for(const s of [-1,1])at(34*s,-107,1,-s*.19,()=>p('M-23 -17H21L19 98 30 128 -43 125 -22 93Z','#291c21',ink,6));
    p('M-72 -270Q0 -334 88 -237L52 -93 -45 -95Z','#533438',ink,7);
    for(let j=0;j<5;j++)p(`M-53 ${-226+j*27}l86 19 27 -16 -6 20 -25 14 -77 -15Z`,'#36242b',ink,3);
    p('M-68 -319L-81 -287 -63 -279 -67 -251 -15 -249 7 -282 42 -313 -6 -308 -26 -346Z','#887348',ink,5);
    p('M-65 -320Q-42 -390 9 -341L18 -310 -12 -288 -44 -312 -87 -297Z','#442c2d',ink,4);
    p('M-69 -301L-42 -295 -56 -290Z','#ff762e',null);p('M-72 -258L-78 -280 -60 -257 -43 -261 -37 -277 -35 -254Z',bone);
    p('M-9 -269L18 -313 25 -287 56 -330 54 -290 94 -307 84 -258 110 -213 43 -208Z','#553e41',ink,5);
    if(tPose) p('M42 -242H182V-211H42Z','#563930',ink,5);
    at(36,-220,1,tPose?0:1.26-1.76*strike,()=>{
     p('M3 -26L-126 -13 -134 14 0 30Z','#563930',ink,6);
     at(-116,0,1,tPose?0:-.6-1.6*strike,()=>{
      p('M-5 49V-40L-23 -53 -16 -211 22 -239 9 -35 6 49Z','#a68b77',ink,5);
      p('M-20 -14L15 -20 22 8 -12 17Z','#703f31',ink,4);
     });
    });
  });
}

// Saddle anchor; bank 0..1, flap -1..1. Use spread wings for the model sheet.
export function drawSkyRider(c,{x,y,scale=1,angle=0,bank=0,flap=0}) {
  const {at,p}=inkTools(c);
  at(x,y,scale,angle,()=>{
    c.scale((bank<.5?1:-1)*(.29+.71*Math.abs(1-2*bank)),1);
      const wing=(side)=>at(13,-3,1,side*.14+.3*flap,()=>{
       c.scale(side,1);p('M0 10L98 -154 228 -192 305 -148Q247 -157 232 -72Q179 -106 162 -33Q110 -80 52 27Z','#361823',ink,6);
       p('M0 10L98 -154 228 -192 305 -148 M98 -154L162 -33 M98 -154L232 -72 M98 -154L52 24',null,bone,5);
      });wing(-1);
      p('M-44 -4Q70 25 118 70T272 39Q200 134 88 68L-75 17 -120 -39 -173 -33 -142 -58 -93 -64Z','#241625',bone,5);
      for(let i=0;i<7;i++)p(`M${-61+i*19} ${-9+i*6}q-14 33 3 55`,null,bone,6);
      p('M-183 -37L-137 -79 -76 -89 -109 -48 -158 -18 -131 -40Z','#e3c695',ink,3);p('M-145 -58L-118 -68 -127 -51Z',ink,null);
      p(`M-51 6L-34 -63Q-21 -126 9 -89L31 -43 117 ${-28+flap*18} 54 6 -9 34Z`,'#381526',ink,5);
      p('M-33 -62L-12 -89 4 -53 -17 -42Z',ink,null);p('M-27 -67L-8 -65 -21 -61Z','#ffa052',null);wing(1);
  });
}
