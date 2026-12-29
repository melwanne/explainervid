import {createCast,drawActor} from '../runtime/taisho-rig.js';
export function createMarchCast(p={}) {
 return createCast({
  orcHerald:{role:'Orc herald',purpose:p.orcHerald||'Threatens a conquered town',skin:'#626344',hair:'#17121b',tunic:'#231b29',cloak:'#841d22',eyeCol:'#ffb12b'},
  mason:{role:'Hill mason',purpose:p.mason||'Lifts stone',skin:'#d59565',hair:'#673221',hairHi:'#eeb75c',tunic:'#42614c',cloak:'#1b4340',eyeCol:'#528377',anatomy:{jawWidth:1.15,browDepth:.8}},
  herald:{role:'Imperial herald',purpose:p.herald||'Dictates an ultimatum',skin:'#cab093',hair:'#181421',hairHi:'#664044',tunic:'#292034',cloak:'#9f2525',eyeCol:'#9e432a',anatomy:{jawWidth:.87,browDepth:1,noseLength:1.22}}
 });
}
// Same anchors and pose controls as drawActor. Herald wears a fan collar and garnet clasp.
export function drawMarch(c,id,pose){
 const a=drawActor(c,id,pose),portrait=pose.shot==='portrait',k=(pose.scale||1)*(portrait?1:.53);
 c.save();c.translate(a.head.x,a.head.y);c.scale(k,k);
 function paint(d,col,s='#22131f',w=1.2){const path=new Path2D(d);if(col){c.fillStyle=col;c.fill(path)}c.strokeStyle=s;c.lineWidth=w;c.stroke(path)}
 if(id.id==='herald'||id.id==='orcHerald'){
  for(const side of [-1,1]){c.save();c.scale(side,1);
   paint('M0 102L48 51 70 6 68 85 102 106 50 123 0 116Z','#5b1427');
   for(let i=0;i<4;i++){c.save();c.translate(i*4,i*3);paint('M1 101L46 62 62 24 55 72 4 111Z',i%2?'#32172a':'#952735','#d38648',.8);c.restore()}
   paint('M8 113L62 84 111 107 58 111 23 130Z','#302135','#e7a960');
   paint('M11 116L72 98 96 107',null,'#c57549',.65);c.restore()}
  paint('M0 85L17 102 0 132 -17 102Z','#b42b26','#ffd985',2);
  paint('M0 92L8 102 0 115 -6 103Z','#ffe292');
  paint('M-47 -29L0 -45 47 -29 42 -19 0 -29 -42 -19Z','#62212d','#efb559');
  paint('M0 -51L10 -35 0 -20 -10 -35Z','#f2b557');
 }else{
  paint('M-44 -32Q0 -49 45 -32L44 -22Q0 -37 -44 -22Z','#205348','#d4a85d');
  paint('M-50 66Q0 101 49 67L36 99 7 127 -41 96Z','#17433f');
  paint('M-43 78Q0 109 43 77M-30 96L3 114 24 102',null,'#dfa153',1.4);
  for(let i=0;i<6;i++)paint(`M${-31+i*3} ${28+i}l-3 6`,null,'#7c4430',.8);
 }
 if(id.id==='orcHerald')drawOrcHead(c,paint,pose);
 c.restore();return a;
}

function drawOrcHead(c,p,{turn=0,gazeX=0,gazeY=0,acting={},t=0}){
 const ink='#130e18',rim='#edac58',deep='#32302a';
 const skin=c.createLinearGradient(-46,0,49,-20);
 ['#24202a','#50503c','#898252','#c39858'].forEach((v,i)=>skin.addColorStop(i/3,v));
 const blink=(acting.blinks||[]).some(b=>Math.abs(t-b)<.052);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  p('M38 -13L88 -39 77 -13 69 -10 71 -5Q61 25 37 21Z',skin,ink,2);
  p('M46 3L80 -31 61 2 56 -3 50 15Z','#552d28');
  p('M65 1Q75 11 63 19Q54 19 58 10',null,rim,2.2);c.restore();
 }
 p('M-51 -35Q-58 -81 -19 -89L4 -96 1 -88 29 -85Q63 -68 50 -14L56 3 46 20 40 50 18 66 -17 67 -40 51 -47 23 -56 4Z',skin,ink,2.4);
 p('M-52 -30L-58 -63 -45 -54 -39 -83 -22 -74 -10 -98 7 -82 31 -93 34 -78 52 -77 48 -59 61 -64 51 -28 9 -39Z','#241e29');
 for(let i=-3;i<=3;i++)p(`M${i*14} -49l${i*2} -24 8 19`,null,'#67423a',1);
 p('M-55 -54L0 -65 55 -54 52 -37 0 -44 -52 -37Z','#511d26','#c48442',1.6);
 p('M0 -72L12 -54 0 -35 -12 -54Z','#ac241b',rim,2);p('M0 -67L4 -54 0 -44 -5 -54Z',rim);
 p('M-50 -35L-6 -41 -16 -23 -5 -11 -10 9 3 17 -5 59 -28 52 -39 30 -33 21 -54 5Z','#241d25a6',null);
 c.translate(turn*12,gazeY*4);
 for(const s of [-1,1]){
  c.save();c.scale(s,1);
  p('M3 -11L18 -25 45 -28 40 -8 24 2 9 0Z',ink);
  if(!blink){
   p('M10 -10L36 -19Q30 -3 10 -10Z','#ffc741','#a02b13',.7);
   const x=24+gazeX*s*4;p(`M${x} -15l2 5 -2 4 -2 -5Z`,ink,ink,.6);
   p(`M${x+2} -13l2 1`,null,'#fff3a4',1.7);
  }
  p('M2 -26L7 -19 32 -34 48 -30 23 -21 6 -12Z',s===1?'#abaab66b':deep,ink,1.6);
  p('M15 5L45 -5 30 9 40 6 29 24 19 13Z',deep);
  p('M11 -3L30 -4 40 -10M20 8L33 4M22 48L37 40',null,ink,1);
  for(let i=0;i<7;i++)p(`M${11+i*3} ${52-i}l-4 7M${18+i*3} ${-29-i}l-2 4`,null,ink,.65);
  c.restore();
 }
 p('M-6 -15L-10 0 -17 7 -13 13 1 15 15 12 17 6 9 1 5 -16',skin,ink,1.4);
 p('M-14 10L-10 6 -3 12ZM14 10L10 6 3 12Z',ink);
 p('M-36 21Q-7 27 15 20L34 14 28 32 9 38 -21 36Z',ink,ink,2);
 // Stagger the chipped tips, keeping both rows inside the lip line.
 p('M-31 23L-24 24 -26 29Z M-24 24L-16 24 -19 32Z M-16 24L-9 24 -13 30Z M-9 24L0 23 -4 32Z M0 23L7 22 4 29Z M7 22L15 20 12 30Z M15 20L23 18 20 26Z M23 18L30 16 26 24Z','#f2d393',ink,.75);
 p('M-21 35L-16 31 -14 36Z M-13 36L-9 30 -6 36Z M-5 36L1 31 3 37Z M4 37L8 29 11 36Z M12 36L16 30 19 34Z M20 34L24 26 27 31Z','#bd995f',ink,.7);
 p('M-21 39Q-6 44 17 38L5 46 -12 45Z',deep);
 p('M-36 -40L-29 -21 -31 -18 -25 -17 -19 9 -26 1 -33 -18 -36 -19Z','#9c4833','#361522',.85);
 p('M-33 -36L-29 -25M-24 -9L-20 5M12 0L9 -11M19 -24L38 -33',null,'#ffd47a',.85);
}