import {smoothstep} from './motion.js';
import {createPrintPen,drawBanner,scatter as rnd} from './taisho-print.js';
import {INK} from './taisho-ink.js';
import {drawInkPlace} from './taisho-ink-places.js';
import {isWoodblock,greatRing} from './taisho-woodblock.js';

/* Ground and camera for the shots that show people head to foot: wide, medium and low angle. */
const shape=(K,p,col,w=5)=>{K.line(p,w*1.6,INK);K.fill(p,col);};
/** What people stand on in each place: [kind, colour, marks, bright edge]. Keeps them clear of the captions. */
const GROUND={
  fortress:['wall','#8d8069','#5d5344','#d8cba8'],harbor:['wall','#9a8a78','#665849','#e2d2b4'],'dark tower':['wall','#4a4152','#2c2634','#756a80'],'black gate':['rock','#54484c','#332a30','#7d6d6e'],
  village:['grass','#4f8a4c','#2f5f38','#8fbf6a'],'rocky hills':['rock','#857a6c','#565046','#b3a68f'],'dead marshes':['grass','#5f6b4a','#3d4833','#8d9868'],'stone of erech':['grass','#4a6450','#2e4538','#7b9678'],
  'haunted mountain':['rock','#5c6370','#3a404c','#8b93a0'],'dark forest':['grass','#3b5240','#243629','#64805f'],'mount doom':['rock','#5a3a3c','#38242a','#8d5a50'],
};
/** The ground from y down to the bottom of the picture. u is the size of its stones and grass. */
export function drawInkGround(ctx,name,{W,H,y,u=1,t=0}) {
  const K=createPrintPen(ctx),[kind,col,mark,edge]=GROUND[name],X=-40,R=W+40;
  if(kind==='wall'){
    const d=`M${X} ${y}H${R}V${H+40}H${X}Z`,h=96*u;shape(K,d,col);
    K.inside(d,()=>{for(let r=0;y+r*h<H+40;r++){K.pen([X,y+r*h,W*.3,y+r*h+4,W*.7,y+r*h-3,R,y+r*h],4.4*u,mark,.9,.9);for(let i=-1;i<W/(210*u)+2;i++){const q=i*210*u+(r%2?105*u:0)+40*u*(rnd(r*7+i+2)-.5);K.pen([q,y+r*h,q+2,y+r*h+h*.3,q-2,y+r*h+h*.7,q,y+r*h+h],4.2*u,mark,.8,.8);}}});
    K.fill(`M${X} ${y}H${R}V${y+22*u}H${X}Z`,edge);K.line(`M${X} ${y+22*u}H${R}M${X} ${y}H${R}`,5*u,INK);return;
  }
  // A gentle rise, highest in the middle where people stand
  const n=kind==='rock'?14:24,top=i=>y+u*(kind==='rock'?34*rnd(i+5):10*rnd(i+5))+70*u*((i/n-.5)*2)**2,at=i=>[X+(R-X)*i/n,top(i)];
  let d=`M${X} ${H+40}`;for(let i=0;i<=n;i++) d+=`L${at(i).join(' ')}`;d+=`L${R} ${H+40}Z`;shape(K,d,col);
  K.inside(d,()=>{
    for(let i=0;i<n;i++){const [a,b]=at(i),[e,f]=at(i+1);K.pen([a,b+13*u,(a*2+e)/3,(b*2+f)/3+15*u,(a+2*e)/3,(b+2*f)/3+15*u,e,f+13*u],9*u,edge,.3,.3);}
    const rows=Math.ceil((H-y)/(80*u));
    for(let r=0;r<rows;r++) for(let i=0;i<W/(150*u);i++){const q=(i+rnd(r*13+i))*150*u,v=y+(r+.9+.5*rnd(r+i*9))*80*u,l=(26+30*rnd(i+r*5))*u;
      if(kind==='rock') K.pen([q,v,q+l*.8,v-8*u,q+l*1.4,v+12*u,q+l*2.2,v+4*u],4*u,mark,.2,.1);
      else for(const s of [-1,0,1]) K.pen([q+s*9*u,v,q+s*11*u,v-l*.4,q+s*15*u,v-l*.7,q+s*(20+4*Math.sin(t*2+q*.01+r))*u,v-l],4*u,mark,.5,.05);}
  });
  if(kind==='grass') for(let i=0;i<W/(46*u);i++){const q=(i+rnd(i+60))*46*u,f=(q-X)/(R-X)*n,j=Math.min(n-1,Math.floor(f)),b=top(j)+(top(j+1)-top(j))*(f-j)+6*u,l=(22+26*rnd(i+3))*u,s=6*Math.sin(t*1.9+q*.012)*u;K.pen([q,b,q+s*.2,b-l*.4,q+s*.6,b-l*.7,q+s+4*u,b-l],5*u,i%3?col:INK,.7,.05);}
}
/** A bank of rounded cloud right across, filled down to bottom. */
export function drawInkBank(ctx,{W,y,bottom,r,col,t=0,seed=0}) {
  const K=createPrintPen(ctx),n=Math.ceil(W/r/1.5)+3,x0=-r*1.5+r*.5*Math.sin(t*.22+seed),X=i=>x0+i*r*1.5;let d=`M${X(0)} ${bottom}V${y}`;
  for(let i=0;i<n;i++){const h=r*(.6+.8*rnd(i+seed));d+=`C${X(i)} ${y-h*1.25} ${X(i+1)} ${y-h*1.25} ${X(i+1)} ${y}`;}shape(K,d+`V${bottom}Z`,col,4);
  for(let i=0;i<n;i++) K.pen([X(i)+r*.3,y+r*.2,X(i)+r*.45,y-r*.2,X(i)+r*.75,y-r*.42,X(i)+r*1.1,y-r*.4],3.4,INK,.1,.05);
}
/** A keep from its top at y down to base. */
function keep(K,{x,y,base,w,t,flag=null,seed=0,dir=1,col='#d8cba8',mark='#8f7f5c',hole='#3b3140'}) {
  const a=w*.12,n=(w+2*a)/5,X=x-w/2;if(flag) drawBanner(K.c,{x,y:y-w*.62-150,pole:190,length:210,height:64,t,seed,col:flag,trim:'#e9cf7c',dir});
  let d=`M${X} ${base}V${y}L${X-a} ${y-w*.2}V${y-w*.62}`;for(let i=0;i<5;i++) d+=`H${X-a+n*(i+.62)}V${y-w*.46}H${X-a+n*(i+1)}V${y-w*.62}`;d+=`H${X+w+a}V${y-w*.2}L${X+w} ${y}V${base}Z`;
  shape(K,d,col,5);
  K.inside(d,()=>{K.line(`M${X-a} ${y}H${X+w+a}M${X-a} ${y-w*.2}H${X+w+a}`,4,INK);
    for(let r=0;r<(base-y)/52;r++) for(let i=0;i<3;i++){if(rnd(r*3+i+seed)<.45) continue;const q=X+w*(.04+.7*rnd(r+i*9+seed)),Y=y+34+r*52;K.pen([q,Y,q+w*.08,Y+2,q+w*.14,Y+2,q+w*.2,Y],3.4,mark,.3,.2);}});
  for(let r=0;r<(base-y)/200-1;r++){const q=X+w*(r%2?.64:.36),Y=y+130+r*200,v=w*.07,h=w*.34;shape(K,`M${q-v} ${Y}V${Y-h*.6}Q${q-v*.8} ${Y-h} ${q} ${Y-h*1.15}Q${q+v*.8} ${Y-h} ${q+v} ${Y-h*.6}V${Y}Z`,hole,3);}
}
/** Something tall at the side of a big moment, from its top at y down to base: a keep, a crag or a pine, to suit the place. */
export function drawInkFlank(ctx,name,{x,y,base,w,t=0,flag=null,seed=0,dir=1}) {
  const K=createPrintPen(ctx),[kind,col,mark,edge]=GROUND[name];
  if(kind==='wall') return keep(K,{x,y,base,w,t,seed,dir,...(name==='dark tower'?{col,mark:edge,hole:'#e8822e'}:{flag})});
  if(kind==='rock'){
    const L=[],R=[],n=7;for(let i=1;i<=n;i++){const u=i/n,Y=y+(base-y)*u,r=w*(.12+.75*u**.7);L.unshift([x-r*(.8+.4*rnd(i+seed)),Y]);R.push([x+r*(.8+.4*rnd(i+seed+20)),Y-30]);}
    const d=`M${L.map(q=>q.join(' ')).join('L')}L${x} ${y}L${R.map(q=>q.join(' ')).join('L')}L${R.at(-1)[0]} ${base}Z`;shape(K,d,col);
    K.inside(d,()=>{for(let i=0;i<9;i++){const Y=y+(base-y)*(.06+.1*i),X=x+w*(rnd(i+seed*3)-.45)*(.3+.08*i),l=(base-y)*.1;K.pen([X,Y,X+8,Y+l*.4,X-6,Y+l*.7,X+10,Y+l],6,i%3?mark:edge,.2,.05);}});return;
  }
  shape(K,`M${x-w*.09} ${base}L${x-w*.05} ${y+w}H${x+w*.05}L${x+w*.09} ${base}Z`,'#3a2a26');
  for(let i=6;i>=0;i--){const Y=y+i*(base-y)*.115,r=w*(.24+.105*i),s=8*Math.sin(t*1.3+i);shape(K,`M${x+s} ${Y}L${x+r+s} ${Y+w*.72}L${x+r*.4} ${Y+w*.6}L${x} ${Y+w*.76}L${x-r*.4} ${Y+w*.6}L${x-r+s} ${Y+w*.72}Z`,i%2?col:mark);}
}
/** Something dark and close to us along the bottom of the picture, for a camera that travels past it. */
export function drawInkNear(ctx,name,{x,y,w,bottom,u=1}) {
  const K=createPrintPen(ctx),[kind]=GROUND[name],n=Math.ceil(w/(250*u));let d=`M${x} ${bottom}V${y}`;
  for(let i=0;i<n;i++){const X=x+i*250*u;d+=kind==='wall'?`L${X} ${y+8*(i%3)*u}L${X+8*u} ${y-100*u+9*(i%2)}H${X+130*u}L${X+136*u} ${y+8*(i%3)*u}`
    :kind==='rock'?`L${X+40*u} ${y-(50+70*rnd(i+3))*u}L${X+120*u} ${y-(30+60*rnd(i+9))*u}L${X+200*u} ${y}`
    :[0,1,2,3,4].map(j=>`L${X+(j*50+8)*u} ${y}L${X+(j*50+30)*u} ${y-(60+90*rnd(i*5+j))*u}L${X+(j*50+34)*u} ${y}`).join('');}
  const [dark,edge]={wall:['#2a1520','#6b3a3a'],rock:['#221c26','#4d4552'],grass:['#12261c','#2f5f38']}[kind];K.fill(d+`H${x+w}V${bottom}Z`,dark);K.line(d,6*u,edge);
}
/** How the camera travels in a whole-body shot: x and y in parts of the picture away from its middle, z the zoom.
 * Each stays inside what the scenery covers. */
const travel=(t,length,most)=>smoothstep(.08,Math.max(.5,Math.min(most,length*.55)),t);
export const CAMERAS={
  'creeps in':()=>({x:0,y:0,z:1}),
  'drops down':(t,length)=>{const v=1-travel(t,length,1.3);return {x:0,y:-.17*v,z:1+.55*v};},
  climbs:(t,length)=>{const v=1-travel(t,length,1.5);return {x:0,y:.17*v,z:1+.55*v};},
  pans:(t,length)=>({x:.075*(2*smoothstep(-.15*length,1.15*length,t)-1),y:0,z:1.2}),
  'pulls back':(t,length,{face=0})=>{const v=1-travel(t,length,1.4);return {x:0,y:face*v,z:1+1.1*v};},
};
/** Moves one layer of the picture with the camera: depth 0 stays put, 1 is where the person stands, more is nearer. */
export function inCamera(c,{W,H},{x,y,z},depth,draw) {
  const s=1+(z-1)*depth;c.save();c.translate(W/2,H/2);c.scale(s,s);c.translate(-W/2-x*W*depth,-H/2-y*H*depth);draw();c.restore();
}

/** A low sky seen behind someone who looms over the whole place. */
export function drawDreadSky(ctx,{x,y,r,t=0,cols=['#5a1f2a','#c8502c'],n=18}) {
  const K=createPrintPen(ctx);K.fill(`M${x-r} ${y-r}h${2*r}v${2*r}h${-2*r}Z`,cols[0]);
  if(isWoodblock()) return greatRing(K,{x,y,r:r*.17});
  for(let i=0;i<n;i++){const a=i/n*6.283+t*.028,w=.1+.012*Math.sin(t*1.7+i);K.fill(`M${x} ${y}L${x+r*Math.cos(a-w)} ${y+r*Math.sin(a-w)}L${x+r*Math.cos(a+w)} ${y+r*Math.sin(a+w)}Z`,cols[1]);}
}

/** Draws a flat picture as a camera on the ground would see it. draw(ctx) works in w by h; its bottom middle lands
 * at (x,foot), near is the size at the bottom and far at the top. flat keeps heights as they are and only
 * narrows the top, which suits a place. */
export function drawFromBelow(c,spare,{x,foot,w,h,near,far,flat=false,res=near,draw}) {
  const W=Math.ceil(w*res),H=Math.ceil(h*res);if(spare.width!==W||spare.height!==H){spare.width=W;spare.height=H;}
  const o=spare.getContext('2d',{willReadFrequently:true}),step=4;o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,W,H);o.save();o.scale(res,res);draw(o);o.restore();
  let y=foot;for(let v=H;v>0;v-=step){const n=Math.min(step,v),u=1-(v-n/2)/H,s=near/(1+(near/far-1)*u),dh=n/res*(flat?near:s);c.drawImage(spare,0,v-n,W,n,x-w*s/2,y-dh,w*s,dh+.8);y-=dh;}
}
/** Where a height h from drawFromBelow ends up, measured up from the feet. */
export const heightFromBelow=(h,{near,far,h:full})=>{const k=near/far-1;return near*full/k*Math.log(1+k*h/full);};
/** A place from low down: its towers and trees narrow towards the sky. */
export function drawPlaceFromBelow(c,spare,name,{W,H,t}) {
  drawFromBelow(c,spare,{x:W/2,foot:H*1.02,w:W*1.7,h:H*1.05,near:1,far:.62,flat:true,draw:o=>drawInkPlace(o,name,{W:W*1.7,H:H*1.05,t,ground:H*.9})});
}
