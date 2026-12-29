/* The "woodblock print" look: the retro print cast and places in a few aged inks, with fire and clouds that curl,
 * a sky wiped dark at the top, and one held pose per short. inWoodblock() turns it on for whatever is drawn inside,
 * so nothing drawn in another style changes. Skin, hair and eyes keep their own colours. */
const INK='#0a070c',clamp=v=>Math.max(0,Math.min(1,v)),out=v=>1-(1-clamp(v))**3,both=v=>{v=clamp(v);return v*v*(3-2*v);};
export const BLOCK=Object.freeze({paper:'#ecdcb2',brick:'#b5402a',mustard:'#dc9f36',indigo:'#22304f',slate:'#4a5a7c',teal:'#2b4a4c',shine:'#f3cf74'});
const FIRE=[[BLOCK.brick,1],[BLOCK.mustard,.56,.12],[BLOCK.paper,.14,.2]];
export const CURLS=Object.freeze({fire:FIRE,smoke:[[BLOCK.indigo,1],[BLOCK.slate,.6,-.14],[BLOCK.indigo,.46,-.14]]});

const kept=new Set([INK,...Object.values(BLOCK)]),aged=new Map();
/** Colours to leave alone: every colour written anywhere inside these values. */
export function keepColours(...values) {
  const walk=v=>{if(typeof v==='string'){if(/^#[0-9a-f]{6}$/i.test(v)){kept.add(v.toLowerCase());aged.delete(v.toLowerCase());}}else if(v&&typeof v==='object') Object.values(v).forEach(walk);};values.forEach(walk);
}
/** The nearest old printing ink to a colour. Skin tones, browns and black stay as they are. */
export function agePrint(col) {
  const m=typeof col==='string'&&/^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(col);if(!m) return col;
  const key=`#${m[1].toLowerCase()}`;if(kept.has(key)) return col;
  if(!aged.has(key)) aged.set(key,shift(key));
  return aged.get(key)+(m[2]??'');
}
function shift(key) {
  const [r,g,b]=[1,3,5].map(i=>parseInt(key.slice(i,i+2),16)/255),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2,s=d?d/(1-Math.abs(2*l-1)):0;
  const h=d?60*(hi===r?((g-b)/d+6)%6:hi===g?(b-r)/d+2:(r-g)/d+4):0;
  if(l<.09) return key;
  if(s<.14||l>.93) return l>.8?hsl(45,.42,l*.93):hsl(l>.55?205:220,s*.6+.05,l*.92);
  if(h<14||h>=335) return hsl(10,Math.min(s,.62),l*.94);
  if(h<42) return s<.6?key:hsl(h<26?h:h+4,Math.min(s,.7),l*.96);
  if(h<70) return hsl(39,Math.min(s,.68),l*.95);
  if(h<150) return hsl(h*.35+42,s*.6,l*.86);
  if(h<196) return hsl(184,Math.min(s*.6,.32),l*.76);
  if(h<268) return hsl(221,Math.min(s,.42),l*.78);
  return hsl(228,Math.min(s*.7,.34),l*.86);
}
function hsl(h,s,l) {
  const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');};return `#${f(0)}${f(8)}${f(4)}`;
}

let depth=0,count=0;
export const isWoodblock=()=>depth>0;
/** Draws fn() in this look, on every canvas it touches. */
export function inWoodblock(fn) {
  const before=count;count=0;depth++;
  const undo=[];
  if(depth===1){
    const P=CanvasRenderingContext2D.prototype,G=CanvasGradient.prototype,stop=G.addColorStop;
    for(const name of ['fillStyle','strokeStyle']){const own=Object.getOwnPropertyDescriptor(P,name);Object.defineProperty(P,name,{...own,set(v){own.set.call(this,agePrint(v));}});undo.push(()=>Object.defineProperty(P,name,own));}
    G.addColorStop=function(at,col){stop.call(this,at,agePrint(col));};undo.push(()=>{G.addColorStop=stop;});
  }
  try{return fn();}finally{undo.forEach(f=>f());depth--;count=before;}
}

/** One tongue of fire, smoke or water: it climbs h from x,y, leans, then rolls up on itself. w is half its width at the
 * foot, side 1 rolls right, roll is how far round (2.5 a hook, 5.5 a full scroll). Move it with lean and roll, gently.
 * layers are [colour, share of the width, how far it sits to one side]. */
export function drawCurl({line,fill},{x,y,h,w,side=1,lean=0,roll=4.6,layers=FIRE,edge=9}) {
  const q=[],n=64;let X=x,Y=y;
  for(let i=0;i<=n;i++){
    const u=i/n,a=-1.571+lean*(1-u)-side*.5*Math.sin(u*3.6)*(1-u)+side*roll*Math.max(0,(u-.5)/.5)**1.5,s=h/n*(1.25-.75*u);
    q.push([X,Y,w*((1-u)**.9*(1+.35*Math.sin(u*3.1))+.012)]);X+=Math.cos(a)*s;Y+=Math.sin(a)*s;
  }
  const band=(k,dx=0,drop=0)=>{const L=[],R=[];q.forEach(([px,py,pw],i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d*pw*k,ny=(b[0]-a[0])/d*pw*k,cx=px+dx*pw*side,cy=py+(i<8?drop:0);L.push(`${(cx+nx).toFixed(1)} ${(cy+ny).toFixed(1)}`);R.unshift(`${(cx-nx).toFixed(1)} ${(cy-ny).toFixed(1)}`);});return `M${[...L,...R].join('L')}Z`;};
  if(edge) line(band(1),edge*2,INK);
  for(const [col,k,dx] of layers) fill(band(k,dx,(1-k)*w*.25),col);
}
/** A flame from the retro print drawings, as a curl. False when it is too small to read as one. */
export function curlFlame(K,x,y,w,h,sway,cols,edge) {
  if(!depth||h<150||w<14) return false;
  const i=count++,side=i%2?1:-1,warm=/^#[c-f]/i.test(cols[0])&&parseInt(cols[0].slice(3,5),16)<150;
  drawCurl(K,{x,y,h:h*1.25,w:w*.82,side,lean:.1*side+.22*clamp(Math.abs(sway)/w)*Math.sign(sway),roll:2.6+2.4*((i*.618)%1)+.35*sway/w,layers:warm?FIRE:cols.map((col,j)=>[col,1-j*.42,j*.1]),edge:Math.max(3,edge*1.3)});
  return true;
}
/** The curling lines inside a cloud, one scroll in each puff. tops are [left, right, height] of the puffs. */
export function cloudScrolls(K,y,tops) {
  tops.forEach(([a,b,h],j)=>{const r=Math.min((b-a)*.3,h*.42),cx=(a+b)/2,cy=y-h*.52,s=j%2?1:-1;if(r<5) return;let d='';
    for(let i=0;i<=34;i++){const u=i/34,v=2.2+u*8.2,q=r*(1-u*.86);d+=`${i?'L':'M'}${(cx+s*Math.cos(v)*q).toFixed(1)} ${(cy+Math.sin(v)*q*.86).toFixed(1)}`;}K.line(d,Math.max(2.4,r*.13),INK);});
}
/** The top of the sky wiped dark, as a printer does by hand. */
export function wipeSky(c,{W,H}) {
  const g=c.createLinearGradient(0,0,0,H*.3);g.addColorStop(0,BLOCK.indigo);g.addColorStop(.35,BLOCK.indigo+'b0');g.addColorStop(1,BLOCK.indigo+'00');c.fillStyle=g;c.fillRect(0,0,W,H*.3);
}

/** One great plain ring in the sky, in place of rays: rays round a disc in these colours would look like a war flag. */
export function greatRing({line},{x,y,r,w=r*.2}) {
  const p=new Path2D();p.arc(x,y,r,0,7);line(p,w+r*.045,INK);line(p,w,BLOCK.mustard);const q=new Path2D();q.arc(x-w*.05,y-w*.08,r-w*.18,0,7);line(q,w*.12,BLOCK.shine);
}

const MOVE=.2;
/** The held pose, for hand-drawn scenes: he gathers himself, strikes in one fast move that lands at `at` seconds, then
 * holds quite still while the fire goes on. dip 0-1 is the wind-up, go 0-1 the move, hold is go with a small overshoot,
 * and still is the time to draw the person at, so nothing in them moves afterwards. */
export function heldPose(t,at) {
  const from=at-MOVE,after=t-at,go=out((t-from)/MOVE);
  return {dip:both(t/Math.max(.1,from*.75))*(1-both((t-from)/(MOVE*.6))),go,hold:go+(after>0&&after<.5?.05*Math.exp(-after*9)*Math.sin(after*26)*(1-both((after-.3)/.2)):0),still:Math.min(t,at+.5),held:after>=0};
}
/** The same, for people the engine moves: which moment of their action to draw at time t. done is when the action has landed. */
export function heldTime(t,at,done) {
  const from=Math.max(.05,at-MOVE),lift=done*.14;return t<from?lift*t/from:lift+(done-lift)*out((t-from)/(at-from));
}
