/* Manga pages for the "rough brush" style: crooked panels, ruled by hand with a brush and pushed in over one big picture.
 * Shapes and at are fractions of the frame, tall for 9:16 and wide for 16:9.
 * main moves the big picture so nothing important is covered: eye (where the eyes go), size, and up (a wide shot's ground,
 * raised by that much of the frame). panels: show is eye, eyes, face or view (the place's landmark, close up); by 1 is the
 * second person. card: the place sits inside this shape on bare paper, and the person steps out of it.
 * Tall pages leave .68 to .8 of the height for the captions. ROUGH_PAGES in story-file.js says which suit each shot. */
import {INK,noise,closed,tools,rnd,clamp} from './rough-brush.js';
export const ROUGH_LAYOUTS={
  'full page':{tall:{main:{}},wide:{main:{}}},
  'eye strip':{tall:{main:{eye:[.54,.47],size:.86},panels:[{show:'eyes',shape:[[0,0],[1,0],[1,.17],[0,.225]],at:[.56,.1]}]},wide:{main:{eye:[.5,.56],size:.82},panels:[{show:'eyes',shape:[[0,0],[1,0],[1,.22],[0,.3]],at:[.52,.14]}]}},
  'low strip':{tall:{main:{eye:[.54,.37],size:.9},panels:[{show:'eyes',shape:[[0,.86],[1,.81],[1,1],[0,1]],at:[.56,.92]}]},wide:{main:{eye:[.36,.4]},panels:[{show:'eyes',shape:[[.66,0],[1,0],[1,1],[.6,1]],at:[.84,.42]}]}},
  'middle strip':{tall:{main:{up:.13},panels:[{show:'eyes',shape:[[0,.6],[1,.555],[1,.675],[0,.7]],at:[.56,.635]}]},wide:{main:{},panels:[{show:'face',shape:[[.68,0],[1,0],[1,1],[.62,1]],at:[.84,.42]}]}},
  'side column':{tall:{main:{eye:[.72,.42],size:.8},panels:[{show:'view',shape:[[0,0],[.3,0],[.34,.31],[0,.34]]},{show:'eye',shape:[[0,.34],[.34,.31],[.37,.64],[0,.67]],at:[.17,.49]}]},wide:{main:{eye:[.66,.42],size:.92},panels:[{show:'view',shape:[[0,0],[.27,0],[.31,.48],[0,.53]]},{show:'eye',shape:[[0,.53],[.31,.48],[.35,1],[0,1]],at:[.16,.76]}]}},
  'corner inset':{tall:{main:{eye:[.57,.46],size:.88},panels:[{show:'view',shape:[[.05,.03],[.62,.045],[.6,.215],[.07,.2]]}]},wide:{main:{eye:[.62,.42]},panels:[{show:'view',shape:[[.04,.06],[.34,.04],[.35,.42],[.05,.46]]}]}},
  'three steps':{tall:{main:{eye:[.56,.52],size:.74},panels:[{show:'view',shape:[[0,0],[1,0],[1,.17],[0,.12]]},{show:'eyes',shape:[[0,.12],[1,.17],[1,.31],[0,.345]],at:[.55,.235]}]},wide:{main:{eye:[.76,.42]},panels:[{show:'view',shape:[[0,0],[.24,0],[.28,1],[0,1]]},{show:'eyes',shape:[[.24,0],[.5,0],[.54,1],[.28,1]],at:[.4,.42]}]}},
  'broken frame':{tall:{main:{eye:[.52,.4],size:.86},card:[[.09,.13],[.93,.09],[.89,.6],[.06,.64]]},wide:{main:{eye:[.5,.4],size:.9},card:[[.14,.16],[.85,.1],[.82,.74],[.12,.8]]}},
  shards:{tall:{main:{eye:[.55,.45],size:.84},panels:[{show:'eye',shape:[[0,0],[.56,0],[0,.31]],at:[.18,.09]},{show:'view',shape:[[.6,0],[1,0],[1,.25]]},{show:'eye',shape:[[1,.8],[1,1],[.42,1]],at:[.84,.94]}]},wide:{main:{eye:[.53,.42],size:.9},panels:[{show:'eye',shape:[[0,0],[.34,0],[0,.7]],at:[.1,.2]},{show:'view',shape:[[.7,0],[1,0],[1,.6]]}]}},
  'eye duel':{tall:{main:{size:.7},panels:[{show:'eyes',shape:[[0,0],[1,0],[1,.115],[0,.15]],at:[.42,.068]},{show:'eyes',by:1,shape:[[0,.15],[1,.115],[1,.26],[0,.235]],at:[.58,.19]}]},wide:{main:{size:.66},panels:[{show:'eyes',shape:[[0,0],[.52,0],[.48,.27],[0,.27]],at:[.26,.14]},{show:'eyes',by:1,shape:[[.52,0],[1,0],[1,.27],[.48,.27]],at:[.75,.14]}]}},
  'diagonal duel':{tall:{main:{solo:true,eye:[.46,.23],size:.72},panels:[{show:'face',by:1,shape:[[0,.52],[1,.41],[1,1],[0,1]],at:[.56,.585]}]},wide:{main:{solo:true,eye:[.24,.42],size:.86},panels:[{show:'face',by:1,shape:[[.58,0],[1,0],[1,1],[.44,1]],at:[.74,.42]}]}},
  'reply inset':{tall:{main:{solo:true,eye:[.45,.47],size:.86},panels:[{show:'face',by:1,shape:[[.44,.03],[.95,.05],[.94,.27],[.42,.25]],at:[.63,.13],k:.72}]},wide:{main:{solo:true,eye:[.3,.42]},panels:[{show:'face',by:1,shape:[[.62,.07],[.95,.09],[.94,.66],[.6,.63]],at:[.74,.32],k:.8}]}},
};
const PAPER='#e2d6b9',SIZES={eye:15,eyes:9,face:3.8},TONES={fortress:['#7f8f9a','#a7794a'],harbor:['#8a7f8c','#4f6c7a'],'dark tower':['#7d2c22','#38303a'],'black gate':['#8a6a3a','#4a3f3c'],'stone of erech':['#3f5668','#5d6a5c'],'haunted mountain':['#48606a','#3a4048'],'dark forest':['#5f6f45','#3c4f42'],village:['#8f4a3c','#43506a'],'rocky hills':['#5b6a72','#a08a5c'],'dead marshes':['#6f7448','#31504b'],'mount doom':['#8e3426','#4a3236']};

/** A panel's outline as a hand would rule it: nearly straight. Sides on the edge of the frame run off it. */
function ruled(shape,W,H,k) {
  const out=v=>v<=0?-.05:v>=1?1.05:v,p=shape.map(([x,y])=>[out(x)*W,out(y)*H]),q=[];
  p.forEach(([x,y],i)=>{const [X,Y]=p[(i+1)%p.length],n=Math.max(2,Math.round(Math.hypot(X-x,Y-y)/(W*.06)));for(let j=0;j<n;j++){const u=j/n;q.push([x+(X-x)*u+(j?W*.0032*noise(j*.8,k+i):0),y+(Y-y)*u+(j?W*.0032*noise(j*.8,k+i+9):0)]);}});return q;
}
/** The gutter: bare paper between two uneven brush lines. */
function gutter(T,q,u) {const d=closed([...q,q[0]]);T.line(d,34*u,INK);T.line(d,21*u,PAPER);for(let i=0;i<q.length;i+=5) T.ink([0,1,2,3].map(j=>{const [x,y]=q[(i+j)%q.length];return [x+11*u*noise(i+j,1),y+12*u];}),7*u,INK,{dry:.5,k:i});}

/** The bare page behind a broken frame. scene() paints the place inside the card. */
export function drawRoughCard(c,{W,H,shape,scene,seed=0}) {
  const T=tools(c),u=Math.min(W,H)/1080,q=ruled(shape,W,H,seed);c.fillStyle=PAPER;c.fillRect(0,0,W,H);T.stain(0,0,W,H,.5);for(let i=0;i<70;i++){const x=W*rnd(i+seed),y=H*rnd(i+40),l=(50+170*rnd(i+3))*u;T.ink([[x,y],[x+l*.3,y-l*.5],[x+l*.55,y-l]],2.6*u,'#a08e6c',{dry:.9});}
  c.save();c.clip(new Path2D(closed(q)));scene();c.restore();gutter(T,q,u);
}
/** Pushes the panels in over the finished picture, one after another, each in two or three drawings.
 * person(by,x,y,size) draws someone with an eye at x,y in pixels; view(box) paints the landmark across that box. */
export function drawRoughPanels(c,{W,H,panels=[],t,seed=0,place,scale=[1,1],person,view}) {
  const u=Math.min(W,H)/1080,T=tools(c);
  panels.forEach(({show,by=0,shape,at,k=1},i)=>{
    const v=clamp((t-.05-.22*i)/.2+.001);if(v<=0) return;
    const q=ruled(shape,W,H,seed+i*5),xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]),wide=Math.max(...xs)-Math.min(...xs)>.9,from=wide?(i+seed)%2?1:-1:Math.min(...xs)>.35?1:-1;
    c.save();c.translate(from*(1-v)*(1-v)*W*1.05,0);c.save();c.clip(new Path2D(closed(q)));const x0=Math.min(...xs)*W,y0=Math.min(...ys)*H,w=Math.max(...xs)*W-x0,h=Math.max(...ys)*H-y0;
    if(show==='view') view({x:x0,y:y0,w,h});
    else{
      c.fillStyle=TONES[place][(i+by)%2];c.fillRect(x0-60,y0-60,w+120,h+120);T.stain(x0-60,y0-60,w+120,h+120,.9);
      // Brush strokes behind the face, pulled the way they look
      const s=by?-1:1;for(let j=0;j<Math.round(h/(20*u));j++){const y=y0+h*rnd(j+seed+i),l=w*(.2+.5*rnd(j+5)),x=x0+w*rnd(j+9)-l/2;T.ink([[x,y],[x+s*l*.5,y+7*u*noise(j,i)],[x+s*l,y-6*u*noise(j,2)]],(3+7*rnd(j+2))*u,j%3?'#1f1b20':'#d9c79c',{dry:.9});}
      person(by,at[0]*W+(by?-1:1)*4*u*t,at[1]*H,SIZES[show]*scale[by]*k*(W<H?W/1080:H/1080*(show==='eyes'&&w<W*.6?.8:1)));
    }
    c.restore();gutter(T,q,u);c.restore();
  });
}
