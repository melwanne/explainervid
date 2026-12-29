import {smoothstep} from './motion.js';

/* Manga pages for the retro print style. The page is one full picture; panels are laid over it,
 * so nothing is ever blank while they arrive. tall is 9:16, wide is 16:9.
 * main: where the person stands, in the player's bust units ({x,y,size}).
 * panels: {show, by, shape, at, zoom}. shape corners and at are fractions of the frame.
 *   show: eyes, eye (just one), mouth, face, place (the scene behind, tinted) or view (the
 *   place's landmark up close: the moon, the tower's window, a round door).
 *   by: 0 the scene's person, 1 the second person. A page with by:1 needs two people.
 * card: the scene sits in this shape on a flat page and the person breaks out of it.
 * both: the main picture has both people in it.
 * Tall pages keep main.y at 1080 or less, so the captions never cover the person's mouth. */
/** A circle as a panel shape. r is a fraction of the frame's width; ratio is width over height. */
const round=(x,y,r,ratio)=>Array.from({length:40},(_,i)=>[x+r*Math.cos(i*Math.PI/20),y+r*ratio*Math.sin(i*Math.PI/20)]);
const TALL=9/16,WIDE=16/9;
export const PRINT_PAGES={
  'full page':{tall:{main:{}},wide:{main:{}}},
  'eye strip':{
    tall:{main:{y:960,size:.94},panels:[{show:'eyes',shape:[[0,0],[1,0],[1,.15],[0,.21]],at:[.5,.092],zoom:2.1}]},
    wide:{main:{y:960,size:.94},panels:[{show:'eyes',shape:[[0,0],[1,0],[1,.17],[0,.25]],at:[.5,.1],zoom:2.1}]}},
  'low strip':{
    tall:{main:{y:760},panels:[{show:'eyes',shape:[[0,.86],[1,.81],[1,1],[0,1]],at:[.5,.92],zoom:2.1}]},
    wide:{main:{y:690,size:.92},panels:[{show:'eyes',shape:[[0,.89],[1,.86],[1,1],[0,1]],at:[.5,.94],zoom:1.5}]}},
  // For wide shots, where the face is small: the eyes between the person and the captions
  'middle strip':{
    tall:{main:{},panels:[{show:'eyes',shape:[[0,.6],[1,.56],[1,.69],[0,.72]],at:[.5,.642],zoom:2.1}]},
    wide:{main:{},panels:[{show:'face',shape:[[.7,0],[1,0],[1,1],[.64,1]],at:[.84,.36],zoom:1.25}]}},
  'side column':{
    tall:{main:{x:640,y:860,size:.9},panels:[{show:'place',shape:[[0,0],[.27,0],[.3,.3],[0,.33]]},{show:'eye',shape:[[0,.33],[.3,.3],[.33,.62],[0,.66]],at:[.17,.47],zoom:2.9}]},
    wide:{main:{x:980},panels:[{show:'place',shape:[[0,0],[.26,0],[.3,.48],[0,.52]]},{show:'eye',shape:[[0,.52],[.3,.48],[.34,1],[0,1]],at:[.17,.75],zoom:3.2}]}},
  'corner inset':{
    tall:{main:{x:520,y:1010,size:.92},panels:[{show:'eyes',shape:[[.05,.04],[.6,.025],[.62,.175],[.04,.195]],at:[.33,.11],zoom:1.45}]},
    wide:{main:{x:860,y:800},panels:[{show:'eyes',shape:[[.05,.07],[.4,.04],[.41,.36],[.04,.4]],at:[.225,.21],zoom:1.7}]}},
  'three steps':{
    tall:{main:{y:1050,size:.88},panels:[{show:'place',shape:[[0,0],[1,0],[1,.13],[0,.09]]},{show:'eyes',shape:[[0,.09],[1,.13],[1,.27],[0,.31]],at:[.5,.2],zoom:2.1}]},
    wide:{main:{x:1180},panels:[{show:'place',shape:[[0,0],[.17,0],[.21,1],[0,1]]},{show:'face',shape:[[.17,0],[.43,0],[.47,1],[.21,1]],at:[.32,.4],zoom:1.5}]}},
  'broken frame':{
    tall:{main:{y:800,size:.98},card:[[.08,.1],[.94,.05],[.9,.62],[.05,.67]]},
    wide:{main:{y:800,size:.98},card:[[.2,.1],[.83,.05],[.8,.72],[.17,.78]]}},
  'two beats':{
    tall:{main:{x:500,y:1075,size:.84},panels:[{show:'face',shape:[[0,0],[1,0],[1,.27],[0,.35]],at:[.5,.14],zoom:.9}]},
    wide:{main:{x:1160},panels:[{show:'face',shape:[[0,0],[.5,0],[.4,1],[0,1]],at:[.22,.4],zoom:1.7}]}},
  'diagonal duel':{
    tall:{main:{x:480,y:510,size:.84},panels:[{show:'face',by:1,shape:[[0,.5],[1,.4],[1,1],[0,1]],at:[.55,.565],zoom:.82}]},
    wide:{main:{x:-240,y:800},panels:[{show:'face',by:1,shape:[[.56,0],[1,0],[1,1],[.42,1]],at:[.75,.38],zoom:1}]}},
  'side by side':{
    tall:{main:{x:205,y:800,size:.66},panels:[{show:'face',by:1,shape:[[.5,0],[1,0],[1,1],[.5,1]],at:[.76,.33],zoom:.8}]},
    wide:{main:{x:-260,y:800,size:.96},panels:[{show:'face',by:1,shape:[[.5,0],[1,0],[1,1],[.5,1]],at:[.75,.38],zoom:1.1}]}},
  'eye duel':{
    tall:{both:true,main:{y:230},panels:[{show:'eyes',shape:[[0,0],[1,0],[1,.1],[0,.13]],at:[.45,.057],zoom:1.7},{show:'eyes',by:1,shape:[[0,.13],[1,.1],[1,.235],[0,.21]],at:[.55,.17],zoom:1.7}]},
    wide:{both:true,main:{y:270},panels:[{show:'eyes',shape:[[0,0],[.52,0],[.48,.24],[0,.24]],at:[.25,.12],zoom:1.7},{show:'eyes',by:1,shape:[[.52,0],[1,0],[1,.24],[.48,.24]],at:[.75,.12],zoom:1.7}]}},
  'cross cut':{
    tall:{main:{x:480,y:850,size:.88},panels:[{show:'eyes',by:1,shape:[[0,0],[1,0],[1,.17],[0,.11]],at:[.5,.07],zoom:1.9},{show:'eyes',shape:[[0,.87],[.56,.835],[.52,1],[0,1]],at:[.27,.925],zoom:1.3},{show:'face',by:1,shape:[[.56,.835],[1,.81],[1,1],[.52,1]],at:[.77,.905],zoom:.62}]},
    wide:{main:{x:540,y:780,size:.95},panels:[{show:'face',by:1,shape:[[0,0],[.3,0],[.25,.55],[0,.6]],at:[.14,.3],zoom:1.15},{show:'eye',shape:[[0,.6],[.25,.55],[.21,1],[0,1]],at:[.12,.8],zoom:2.4},{show:'place',shape:[[.78,0],[1,0],[1,1],[.73,1]]}]}},
  trio:{
    tall:{main:{x:500,y:1080,size:.86},panels:[{show:'face',by:1,shape:[[0,0],[.6,0],[.52,.3],[0,.34]],at:[.28,.15],zoom:.95},{show:'eye',shape:[[.6,0],[1,0],[1,.13],[.565,.15]],at:[.79,.07],zoom:1.7},{show:'place',shape:[[.565,.15],[1,.13],[1,.265],[.52,.3]]}]},
    wide:{main:{x:1130,y:780},panels:[{show:'face',by:1,shape:[[0,0],[.48,0],[.44,.58],[0,.64]],at:[.23,.3],zoom:1.15},{show:'eye',shape:[[0,.64],[.23,.61],[.2,1],[0,1]],at:[.11,.82],zoom:2.2},{show:'place',shape:[[.23,.61],[.44,.58],[.41,1],[.2,1]]}]}},
  'reply inset':{
    tall:{main:{x:430,y:1040,size:.9},panels:[{show:'face',by:1,shape:[[.5,.03],[.96,.045],[.95,.25],[.48,.235]],at:[.72,.135],zoom:.72}]},
    wide:{main:{x:180},panels:[{show:'face',by:1,shape:[[.62,.06],[.95,.08],[.94,.62],[.6,.6]],at:[.78,.32],zoom:.95}]}},
  // Pages of three to five parts
  'five cells':{
    tall:{main:{x:490,y:890,size:.86},panels:[{show:'view',shape:[[0,0],[.46,0],[.42,.19],[0,.215]]},{show:'eyes',shape:[[.46,0],[1,0],[1,.165],[.42,.19]],at:[.72,.09],zoom:1.25},{show:'mouth',shape:[[0,.87],[.4,.85],[.44,1],[0,1]],at:[.2,.93],zoom:1.3},{show:'eye',shape:[[.4,.85],[1,.82],[1,1],[.44,1]],at:[.72,.915],zoom:2}]},
    wide:{main:{x:540,y:790,size:.95},panels:[{show:'view',shape:[[0,0],[.26,0],[.23,.5],[0,.53]]},{show:'eye',shape:[[0,.53],[.23,.5],[.2,1],[0,1]],at:[.11,.77],zoom:2.3},{show:'eyes',shape:[[.76,0],[1,0],[1,.46],[.79,.5]],at:[.885,.24],zoom:1},{show:'mouth',shape:[[.79,.5],[1,.46],[1,1],[.82,1]],at:[.91,.75],zoom:1.5}]}},
  shards:{
    tall:{main:{y:860,size:.88},panels:[{show:'eye',shape:[[0,0],[.52,0],[0,.29]],at:[.17,.09],zoom:2},{show:'view',shape:[[.52,0],[1,0],[1,.3]]},{show:'mouth',shape:[[0,.79],[.5,1],[0,1]],at:[.15,.945],zoom:1.3},{show:'eye',shape:[[1,.79],[1,1],[.5,1]],at:[.86,.94],zoom:1.5}]},
    wide:{main:{y:790,size:.95},panels:[{show:'eye',shape:[[0,0],[.36,0],[0,.64]],at:[.11,.2],zoom:2.4},{show:'view',shape:[[.64,0],[1,0],[1,.64]]},{show:'mouth',shape:[[0,.66],[.22,1],[0,1]],at:[.06,.9],zoom:1.3},{show:'eye',shape:[[1,.66],[1,1],[.78,1]],at:[.94,.89],zoom:1.5}]}},
  'film strip':{
    tall:{main:{x:655,y:850,size:.88},panels:[{show:'view',shape:[[.035,.03],[.3,.03],[.3,.17],[.035,.17]]},{show:'eye',shape:[[.035,.185],[.3,.185],[.3,.325],[.035,.325]],at:[.167,.255],zoom:1.5},{show:'mouth',shape:[[.035,.34],[.3,.34],[.3,.48],[.035,.48]],at:[.167,.41],zoom:1},{show:'face',shape:[[.035,.495],[.3,.495],[.3,.635],[.035,.635]],at:[.167,.555],zoom:.42}]},
    wide:{main:{x:780},panels:[{show:'view',shape:[[.04,.03],[.24,.03],[.24,.25],[.04,.25]]},{show:'eye',shape:[[.04,.27],[.24,.27],[.24,.49],[.04,.49]],at:[.14,.38],zoom:2.1},{show:'mouth',shape:[[.04,.51],[.24,.51],[.24,.73],[.04,.73]],at:[.14,.62],zoom:1.5},{show:'eyes',shape:[[.04,.75],[.24,.75],[.24,.97],[.04,.97]],at:[.14,.86],zoom:.85}]}},
  'round insets':{
    tall:{main:{x:470,y:1050,size:.9},panels:[{show:'eyes',shape:round(.3,.14,.25,TALL),at:[.3,.14],zoom:.92},{show:'view',shape:round(.78,.115,.17,TALL)},{show:'eye',shape:round(.63,.245,.1,TALL),at:[.63,.245],zoom:.95}]},
    wide:{main:{x:800},panels:[{show:'eyes',shape:round(.17,.31,.13,WIDE),at:[.17,.31],zoom:1.1},{show:'view',shape:round(.36,.19,.075,WIDE)},{show:'mouth',shape:round(.11,.77,.08,WIDE),at:[.11,.77],zoom:1.2}]}},
  lightning:{
    tall:{main:{x:560,y:1040,size:.88},panels:[{show:'view',shape:[[0,0],[.62,0],[.44,.13],[.58,.15],[.3,.3],[0,.34]]},{show:'eye',shape:[[.62,0],[1,0],[1,.13],[.74,.17],[.78,.12],[.58,.15],[.44,.13]],at:[.79,.062],zoom:1.6},{show:'eyes',shape:[[0,.88],[.36,.835],[.32,.885],[.7,.835],[.66,.88],[1,.82],[1,1],[0,1]],at:[.5,.945],zoom:1.9}]},
    wide:{main:{x:620},panels:[{show:'view',shape:[[0,0],[.34,0],[.24,.4],[.33,.42],[.2,.62],[0,.66]]},{show:'eye',shape:[[0,.66],[.2,.62],[.26,.7],[.16,1],[0,1]],at:[.09,.84],zoom:2.2},{show:'mouth',shape:[[.8,0],[1,0],[1,1],[.86,1],[.9,.6],[.82,.56],[.88,.3]],at:[.94,.45],zoom:1.5}]}},
  'three way':{
    tall:{main:{x:500,y:1070,size:.84},panels:[{show:'face',by:1,shape:[[0,0],[.5,0],[.5,.26],[0,.37]],at:[.25,.145],zoom:.74},{show:'view',shape:[[.5,0],[1,0],[1,.37],[.5,.26]]}]},
    wide:{main:{x:1000,y:930,size:.9},panels:[{show:'face',by:1,shape:[[0,0],[.5,0],[.46,.3],[.32,1],[0,1]],at:[.2,.4],zoom:1.4},{show:'view',shape:[[.5,0],[1,0],[1,.38],[.46,.3]]}]}},
  'scattered cards':{
    tall:{main:{x:440,y:1035,size:.86},panels:[{show:'face',by:1,shape:[[.05,.05],[.49,.02],[.55,.24],[.1,.27]],at:[.3,.125],zoom:.68},{show:'view',shape:[[.58,.16],[.93,.185],[.88,.325],[.54,.295]]},{show:'eyes',shape:[[.49,.04],[.96,.075],[.93,.17],[.46,.135]],at:[.71,.103],zoom:1.05}]},
    wide:{main:{x:120},panels:[{show:'view',shape:[[.7,.5],[.95,.42],[.98,.8],[.74,.88]]},{show:'face',by:1,shape:[[.53,.08],[.75,.03],[.79,.55],[.57,.6]],at:[.66,.29],zoom:.95},{show:'eyes',shape:[[.75,.1],[.98,.16],[.96,.38],[.73,.32]],at:[.855,.24],zoom:.95}]}},
};

const outline=(shape,W,H)=>{const p=new Path2D();shape.forEach(([x,y],i)=>p[i?'lineTo':'moveTo'](x*W,y*H));p.closePath();return p;};
/** Thick ink gutter with a cream hairline, like the frames on an old cover. */
function rule(c,p,k) {
  c.lineJoin='miter';c.strokeStyle='#0d0910';c.lineWidth=20*k;c.stroke(p);
  c.strokeStyle='#f3e2bd';c.lineWidth=4*k;c.stroke(p);
}
/** Flat ink ground with lines bursting from a point. */
export function drawPanelGround(c,{x,y,r,col,line='#0d0910',seed=0}) {
  c.save();c.fillStyle=col;c.fillRect(x-r,y-r,r*2,r*2);c.fillStyle=line;c.globalAlpha=.5;
  for(let i=0;i<64;i++){
    const v=Math.sin(i*12.9898+seed*7.1)*43758.5453,n=v-Math.floor(v),a=(i+n*.7)/64*Math.PI*2,from=r*(.17+n*.2),w=.006+.018*n;
    c.beginPath();c.moveTo(x+Math.cos(a)*from,y+Math.sin(a)*from);
    c.lineTo(x+Math.cos(a-w)*r*1.5,y+Math.sin(a-w)*r*1.5);c.lineTo(x+Math.cos(a+w)*r*1.5,y+Math.sin(a+w)*r*1.5);c.fill();
  }
  c.restore();
}
const COLOURS=['#c8321f','#1f4f9c','#e0a81c','#1f6b57'];

/** The flat page behind a broken frame; scene() draws the picture inside it. */
export function drawPageCard(c,{W,H,shape,seed=0,scene}) {
  drawPanelGround(c,{x:W/2,y:H*.38,r:Math.max(W,H),col:COLOURS[seed%4],seed});
  const p=outline(shape,W,H);c.save();c.clip(p);scene();c.restore();rule(c,p,1.4);
}
/** The ending turns the page back to the opening picture, so a looping short has no visible seam.
 * u runs 0-1; at 1 only the opening shows. */
export function drawPageTurn(c,{W,H,u,opening}) {
  if(u<=0) return;
  if(u>=1) return opening();
  const x=1.2-1.4*u,p=outline([[x+.1,-.05],[2.5,-.05],[2.5,1.05],[x-.1,1.05]],W,H);
  c.save();c.clip(p);opening();c.restore();rule(c,p,W<H?1.25:.75);
}
/** Slides the panels in over the finished picture. person(by,{x,y,zoom}) draws someone with
 * their eyes at x,y in pixels; view({x,y,w,h}) paints the landmark across that box. */
export function drawPanels(c,{W,H,panels=[],t,seed=0,person,view}) {
  const unit=W<H?1:.6;
  panels.forEach(({show,by=0,shape,at,zoom},i)=>{
    const u=smoothstep(.04+.1*i,.24+.1*i,t);if(u<=0) return;
    // Each comes in from its nearest side, across or down.
    const xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]),wide=Math.max(...xs)-Math.min(...xs)>.9;
    const dx=(wide?(i+seed)%2?1:-1:Math.min(...xs)>.4?1:-1)*(1-u)*W*1.02;
    const p=outline(shape,W,H);
    c.save();c.translate(dx,0);c.save();c.clip(p);
    if(show==='view'){
      const x=Math.min(...xs)*W,y=Math.min(...ys)*H;view({x,y,w:Math.max(...xs)*W-x,h:Math.max(...ys)*H-y});
    }else if(show==='place'){
      c.globalCompositeOperation='multiply';c.fillStyle=['#ff9a66','#7fb0ff','#ffd25e','#7fd0b0'][(seed+i)%4];c.fillRect(0,0,W,H);
    }else{
      const x=at[0]*W,y=at[1]*H,drift=(i%2?-1:1)*7*unit*t;
      drawPanelGround(c,{x,y,r:Math.max(W,H),col:COLOURS[(seed+i+by*2+1)%4],seed:seed+i});
      person(by,{x:x+drift,y,zoom:zoom*unit*(1+.012*t),eye:show==='eye',mouth:show==='mouth'});
    }
    c.restore();rule(c,p,unit*1.25);c.restore();
  });
}
