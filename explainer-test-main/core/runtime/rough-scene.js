/* What scenes drawn by hand in the "rough brush" style share: the camera, silhouettes, smoke, ridges, a burnt plain, dust and
 * blows, with all the fighters from rough-war.js. Import from here in a short's own scene files. */
import {warrior as pose1} from '../characters/rough-war.js';
import {along} from '../characters/rough-dragon.js';
import {noteFist} from './figure-log.js';
import {INK,noise,slip,closed,tools,wiped,figure,bough,supple,rnd,mix,redrawn} from './rough-brush.js';
export * from '../characters/rough-war.js';
export * from '../characters/rough-gandalf.js';
export * from './rough-sites.js';
export * from './rough-moves.js';
export * from './rough-city.js';
export * from '../characters/rough-dragon-near.js';
export * from '../characters/rough-lord.js';
export * from '../characters/rough-morgoth.js';
export * from '../characters/rough-ungoliant.js';
export {sauronHead} from '../characters/rough-folk.js';
export {INK,noise,slip,closed,tools,wiped,figure,bough,supple,rnd,mix};
export {hand} from '../characters/rough-cast.js';
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),soft=q=>supple(supple(q));
/** 0 before a, 1 after a+d: draws back a little, goes too far, settles. */
export const snap=(t,a,d=.2)=>{if(t<a-.18) return 0;if(t<a) return -.08;const u=clamp((t-a)/d);return u<1?u*u*(3-2*u)*1.08:1+.08*Math.exp(-9*(t-a-d));};
/** A 16:9 frame sees a band of the same sheet round the height fy. */
export function view(c,{t,W,H},fy,draw,{zoom=1,x=540,y=fy,rate=12,tilt=0,shake=0}={}) {
  const tall=W<H,k=tall?W/1080:H/1180,q=Math.floor(t*rate+.001)/rate,w=W/k,h=H/k,m=Math.floor(q*rate+.01)%2?1:-1,b={x0:540-w/2-40,x1:540+w/2+40,y0:(tall?960:fy)-h/2-40,y1:(tall?960:fy)+h/2+40,tall};
  c.save();c.fillStyle=INK;c.fillRect(0,0,W,H);c.imageSmoothingQuality='high';c.translate(W/2,H/2);c.scale(k,k);c.rotate(tilt);c.translate(-540+shake*m,-(tall?960:fy)+shake*.6*m);c.translate(x,y);c.scale(zoom,zoom);c.translate(-x,-y);redrawn(Math.floor(q*4+.01)%3,()=>draw(q,b,tall));c.restore();
}
export const at=(c,x,y,s,fn,{a=0,flip=1}={})=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);fn();c.restore();};
export const nibs=s=>Math.min(1.15,1.1/Math.pow(s,.6));
/** Whatever fn draws, as one flat shape. */
let spare=null;
export function shadow(c,col,fn) {
  const {width:w,height:h}=c.canvas;spare??=document.createElement('canvas');if(spare.width!==w||spare.height!==h){spare.width=w;spare.height=h;}
  const g=spare.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.save();g.setTransform(c.getTransform());fn(g);g.restore();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,w,h);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(spare,0,0);c.restore();
}
export const SKY={
  dusk:[[0,'#2a1d2b'],[.28,'#5b2f33'],[.55,'#a4503a'],[.78,'#d98a4c'],[1,'#ecc27e']],
  dust:[[0,'#4b3b3a'],[.3,'#7d5c47'],[.62,'#b98d5d'],[1,'#e2c58d']],
  storm:[[0,'#1c1a24'],[.35,'#3d3038'],[.65,'#7b4a3e'],[1,'#bd7a4c']],
  night:[[0,'#0b0910'],[.4,'#1a1118'],[.75,'#34191b'],[1,'#5e2a1e']],
};
export function smoke(T,b,t,{n=9,y0=150,y1=760,cols=['#2a1f28c0','#46323480'],k=0,drift=22}={}) {
  const w=b.x1-b.x0+900;for(let i=0;i<n;i++){const X=((rnd(i+k)*w+t*drift*(.6+rnd(i+k+2)))%w)+b.x0-450,Y=mix(y0,y1,rnd(i+k+5)),l=220+430*rnd(i+k+7);for(let j=0;j<4;j++){const s=l*(.4+.6*rnd(i*5+j)),x=X+l*.45*(rnd(i*7+j)-.5),y=Y+(j-1.5)*19+8*noise(j,i);T.ink([[x-s*.5,y+16*noise(i,k)],[x-s*.15,y-13],[x+s*.2,y-8],[x+s*.5,y+15*noise(i,k+2)]],10+17*rnd(i*3+j),cols[(i+j)%cols.length],{dry:.55,k:j});}}
}
export function ridge(T,b,{y,k,amp,col,edge=0,freq=.004,dx=0,lit}) {
  const q=[];for(let x=b.x0-120;x<=b.x1+120;x+=58) q.push([x,y+amp*noise((x+dx)*freq+60,k)-amp*.75*Math.abs(noise((x+dx)*freq*2.7+60,k+1))+amp*.16*noise((x+dx)*freq*9+60,k+2)]);
  const d=closed([...supple(q),[b.x1+130,2300],[b.x0-130,2300]]);T.fill(d,col);if(lit) T.inside(d,()=>{for(let i=0;i<60;i++){const j=Math.floor(rnd(i+k)*q.length),[x,z]=q[j],l=40+120*rnd(i+5);T.ink([[x,z+8],[x+l*.2*noise(i,1),z+l*.5],[x+l*.5*noise(i,2),z+l]],2.5+4*rnd(i+1),i%3?INK:lit,{dry:.8});}});if(edge) T.ink(q,edge,INK,{dry:.6});
}
/** The burnt ground of the fen: ash, dark pools, broken shafts. */
export function ground(T,b,{y,col='#5a4238',dark='#2b1f20',pale='#a9805a',go=0,n=150,stuck=9,pools=4,k=0,slope=0}={}) {
  const f=[];for(let x=b.x0-140;x<=b.x1+140;x+=120) f.push([x,y+slope*(x-540)+12*noise(x*.01+30,k)]);const d=closed([...soft(f),[b.x1+150,2400],[b.x0-150,2400]]),w=b.x1-b.x0+300,wrap=v=>((v-go)%w+w)%w+b.x0-150;
  T.fill(d,col);T.inside(d,()=>{T.stain(b.x0-150,y-120,w,2400-y,1);
    for(let i=0;i<pools;i++){const x=wrap(rnd(i+k+40)*w),v=.12+.8*rnd(i+k+41),Y=y+slope*(x-540)+60+620*v,r=(70+130*rnd(i+42))*(.6+v),q=[];for(let j=0;j<11;j++){const e=j/11*6.283;q.push([x+Math.cos(e)*r*(1+.2*noise(j,i)),Y+Math.sin(e)*r*.2*(1+.25*noise(j,i+3))]);}const p=closed(soft([...q,q[0]]));T.line(p,5,INK);T.fill(p,'#2f2a35');T.ink([[x-r*.5,Y-r*.03],[x,Y-r*.06],[x+r*.45,Y]],4,'#c98a5a',{dry:.8});}
    for(let i=0;i<n;i++){const x=wrap(w*rnd(i+k)),v=rnd(i+k+3)**1.4,Y=y+slope*(x-540)+14+780*v,l=(30+110*rnd(i+5))*(.5+1.2*v);T.ink([[x,Y],[x+l*.5,Y-7*rnd(i)],[x+l,Y+7*noise(i,2)]],(1.8+4*rnd(i+1))*(.6+v),i%3?dark:pale,{dry:.85});}});
  T.ink(f,5,INK,{dry:.6});
  for(let i=0;i<stuck;i++){const x=wrap(w*rnd(i+k+70)),v=.06+.5*rnd(i+k+71),Y=y+slope*(x-540)+20+520*v,l=(90+150*rnd(i+72))*(.5+v),a=.7*(rnd(i+k+73)-.5);T.ink([[x,Y],[x+a*l*.5,Y-l*.5],[x+a*l,Y-l]],4.5*(.6+v),INK,{dry:0});if(i%3) for(let j=0;j<3;j++) T.ink([[x+a*l*.98,Y-l+j*9],[x+a*l+10,Y-l-6+j*9],[x+a*l+17,Y-l-15+j*9]],2.4,i%2?'#8d3a2c':INK,{dry:0});}
}
/** Dust and clods kicked up at x,y; u runs 0 to 1. */
export function burst(T,x,y,u,{s=1,col='#c79a6a',seed=1,n=18,up=1}={}) {if(u<=0||u>=1) return;for(let i=0;i<n;i++){const e=-Math.PI*(.04+.92*rnd(i+seed)),r=s*(50+280*rnd(i+seed+3))*(1-(1-u)**3),X=x+Math.cos(e)*r*1.25,Y=y+Math.sin(e)*r*.7*up+110*s*u*u,l=s*(24+60*rnd(i+5))*(1-u);T.ink([[X,Y],[X+Math.cos(e)*l*.5,Y+Math.sin(e)*l*.4],[X+Math.cos(e)*l,Y+Math.sin(e)*l*.6]],s*(5+12*rnd(i+8))*(1-u*.7),i%3?col:INK,{dry:.4,k:i});}}
export function rush(T,b,t,cols,{n=40,a=0,seed=1,y0=b.y0,y1=b.y1}={}) {const w=b.x1-b.x0;for(let i=0;i<n;i++){const k=Math.floor(t*15+.01),x=b.x0-300+(w+600)*rnd(i*3.1+k*7.7+seed),y=mix(y0,y1,rnd(i+seed+k*3.3)),l=260+760*rnd(i+4);T.ink([[x-l/2,y-a*l/2],[x,y+9*noise(i,k)],[x+l/2,y+a*l/2]],3+15*rnd(i+k)**2,cols[i%cols.length],{dry:.9,k:i});}}
/** A blade's path in one drawing: a crescent round x,y from angle a to b, flattened by flat. */
export function smear(c,x,y,r,a,b,thick,{col='#eef1e6',edge='#8a979a',flat=1}={}) {const T=tools(c),o=[],n=[],P=(e,q)=>[x+Math.cos(e)*q,y+Math.sin(e)*q*flat];for(let i=0;i<=20;i++){const u=i/20,e=mix(a,b,u),w=thick*Math.sin(Math.PI*Math.min(1,.05+u*.95))**.8*(.3+.7*u);o.push(P(e,r+10*noise(i*.7,2)));n.unshift(P(e,r-w));}
  const d=closed([...o,...n]);T.line(d,7,INK);T.fill(d,col);T.inside(d,()=>{for(let j=1;j<7;j++){const q=[];for(let i=2;i<=18;i+=2) q.push(P(mix(a,b,i/20),r-thick*j/7));T.ink(q,3+4*rnd(j),j%2?edge:'#ffffff',{dry:.9,k:j});}});}
/** Ash on the wind. */
export function ash(T,b,t,{n=40,col='#e8c48a',v=60,k=0,s=1}={}) {const w=b.x1-b.x0+80,h=b.y1-b.y0+80;for(let i=0;i<n;i++){const x=((rnd(i+k)*w+t*v*(1+rnd(i+k+2)))%w)+b.x0-40,y=((rnd(i+k+3)*h-t*v*.7*(.5+rnd(i+k+4)))%h+h)%h+b.y0-40,r=s*(2+5*rnd(i+k+5)),a=t*3+i;T.fill(closed([[x+Math.cos(a)*r*1.6,y+Math.sin(a)*r],[x-Math.sin(a)*r*.7,y+Math.cos(a)*r*.7],[x-Math.cos(a)*r*1.6,y-Math.sin(a)*r]]),col);}}
/** The skirts of a coat along the thighs of someone falling or lying down: from the hip H, out along e, ragged and late. */
export function tails(F,H,e,t,{len=230,w0=66,w1=118,col='#3f6078',mail='#6b757b',seed=1}={}) {
  const u=[Math.cos(e),Math.sin(e)],n=[-u[1],u[0]],P=(l,w,k=0)=>[H[0]+u[0]*l+n[0]*w+k*7*noise(t*2.4+w*.01,seed),H[1]+u[1]*l+n[1]*w+k*9*noise(t*2.1+w*.01,seed+3)];
  const part=(L,a,b,c,inner)=>F.cloth([[P(6,-a),P(L*.5,-(a+b)/2-4),P(L,-b,1)],[P(L,-b,1),P(L+16,-b*.4,1),P(L+2,0,1)],[P(L+2,0,1),P(L+20,b*.45,1),P(L-6,b,1)],[P(L-6,b,1),P(L*.5,(a+b)/2+4),P(6,a)]],c,{w:5.6,inner});
  part(len,w0,w1,mail,()=>{for(let i=0;i<34;i++){const [x,y]=P(len*(.72+.3*rnd(i)),w1*(2*rnd(i+4)-1));F.ink([[x-7,y],[x,y+6],[x+7,y]],2.2,i%3?'#363d42':'#c3cbc9',{dry:0});}});
  part(len*.8,w0-3,w1-9,col,()=>{for(const r of [-.62,-.2,.22,.66]) F.fold([P(16,w0*r),P(len*.42,w1*r*.86),P(len*.76,w1*r)],4.4);});
}
export * from '../characters/rough-dragon.js';
/** Where a fighter's near fist will be, before drawing them: a whip or rope can then go behind them. */
let scrap=null;
export function fistOf(name,pose,o={}) {scrap??=Object.assign(document.createElement('canvas'),{width:2,height:2}).getContext('2d',{willReadFrequently:true});const out={};pose1(scrap,name,pose,{...o,out});return out.near;}
/** One look giving way to another over several drawings: was() is drawn, then now() over it inside a torn, growing patch round x,y.
 * u runs 0 to 1, r is far enough to cover everything. inward true closes in from outside, as water does. */
export function turning(c,{x,y,r,u,seed=1,inward=false,rim},was,now) {
  if(u<=0) return was();if(u>=1) return now();was();const q=[],R=r*(inward?1-u:u);for(let i=0;i<30;i++){const e=i/30*6.283,m=R*(1+.2*noise(i*1.1,seed)+.12*noise(i*2.7+u*4,seed+3));q.push([x+Math.cos(e)*m,y+Math.sin(e)*m]);}
  const p=new Path2D();if(inward) p.rect(x-3000,y-3000,6000,6000);p.addPath(new Path2D(closed(supple([...q,q[0]]))));c.save();c.clip(p,'evenodd');now();c.restore();if(rim) rim(q);
}
/** Two or more long cold hands shut round something thick, like a neck: q is its curve as for dragonTrunk. The arm comes from the
 * side x is on; down tilts the fingers and thumb below 1 lays the thumb flatter, so that two hands never match. at is how far along q the palm sits, shut 0-1 closes it, press sinks the thumb. Fingers run round the far edge. */
export function choke(c,q,{at:where,side=1,palm,elbow,shoulder,shut=1,press=0,s=1,skin='#8b9c90',edge='#33454a',lit='#c6d3bd',w=50,down=0,thumb=1}) {
  noteFist(c,...palm,60*s);const F=figure(c,(x,y)=>[x+2*noise(y*.02,2),y],1),R=along(q,side),h=palm,far=R.at(where,-1),near=R.at(where,1),L=Math.hypot(near[0]-far[0],near[1]-far[1]),d=Math.sign(far[0]-near[0])||-1;
  F.limbs([[[...shoulder,w*1.35],[mix(shoulder[0],elbow[0],.6),mix(shoulder[1],elbow[1],.6),w*1.12],[...elbow,w*.92],[mix(elbow[0],h[0]-d*60*s,.55),mix(elbow[1],h[1],.55),w*.84],[h[0]-d*58*s,h[1]+5*s,w*.66]]],skin,4,edge);
  // Fingers: over the near edge, across, and out of sight round the far one
  const edgeAt=y=>{let b=far;for(let i=0;i<=80;i++){const z=R.at(i/80,-1);if(Math.abs(z[1]-y)<Math.abs(b[1]-y)) b=z;}return b[0];};
  const fan=[-74,-26,24,72].map((v,i)=>{const vv=v*s,end=h[1]+vv*1.4+down*s+[-30,-4,8,38][i]*s+13*s,len=mix(.3*(L+40*s),Math.abs(edgeAt(end)-h[0])-[30,16,20,40][i]*s,shut),bow=(26+9*(i%2)-12*press)*s,u=[0,.3,.42,.72,1];return {i,q:u.map((k,j)=>[h[0]+d*len*k,h[1]+vv*(.42+.98*k**.8)+down*k*s-(bow+[16,30,24,4][i]*s)*Math.sin(k*3.14)*(j===2?1.15:1)+[-30,-4,8,38][i]*s*k**2+(j===4?13*s:0),s*[21,20,24,18,13.5][j]])};});
  const lay=()=>{for(const {q:f,i} of fan){F.limbs([f],i===1?lit+'':skin,4,edge);if(i===1) F.fill(bough(soft(f).map(([x,y,b])=>[x,y+b*.14,b*.9])),skin);F.ink([[f[1][0],f[1][1]-10*s],[f[2][0],f[2][1]-13*s],[f[3][0]-d*10,f[3][1]-10*s]],4.4*s,lit,{dry:.3});for(const [k,z] of [[2,15],[3,12]]) F.ink([[f[k][0]+7*s,f[k][1]-z*s],[f[k][0],f[k][1]],[f[k][0]+6*s,f[k][1]+z*s]],3*s,edge,{dry:0});}};
  // The claws stay on and dig in: they hook down as the hand shuts, and the flesh creases round them
  lay();for(const {q:f,i} of fan){const e=f[4],k=clamp(shut),z=(x,y)=>{const a=(.25+.6*k+.12*(i%2))*1;return [e[0]+d*(x*Math.cos(a)-y*Math.sin(a))*s,e[1]+(x*Math.sin(a)+y*Math.cos(a))*s];},m=closed(soft([z(-6,-12),z(14,-11),z(34,-2),z(46,12),z(24,11),z(-4,12),z(-6,-12)]));F.line(m,4,edge);F.fill(m,'#1a262c');if(shut>.86) for(const o of [-1,1]) F.ink([z(30,o*20),z(46,o*17+6),z(60,o*24+12)],3.6*s,'#241722',{dry:.2});}
  // The palm runs back into the wrist with no edge between them
  const back=[h[0]-d*46*s,h[1]+4*s],pq=[[h[0]-d*60*s,h[1]+5*s,38*s],[...back,42*s],[h[0]-d*8*s,h[1],58*s],[h[0]+d*24*s,h[1]+1,52*s]];F.line(bough(soft(pq)),8,edge);F.fill(bough(soft(pq)),skin);const k=[mix(elbow[0],h[0]-d*58*s,.5),mix(elbow[1],h[1]+5*s,.5)];F.fill(bough(soft([[...k,w*.78],[h[0]-d*72*s,h[1]+7*s,w*.7],[h[0]-d*30*s,h[1]+3*s,46*s],[h[0]+d*18*s,h[1]+1,49*s]])),skin);
  for(const {q:f} of fan) F.fill(bough([[f[0][0]-d*10*s,f[0][1],18*s],[f[0][0]+d*34*s,mix(f[0][1],f[1][1],.4),18*s]]),skin);for(const o of [-22,14]) F.ink([[k[0],k[1]+o*.7],[h[0]-d*70*s,h[1]+o*.8],[h[0]-d*4*s,h[1]+o*1.2]],4*s,'#455759',{dry:.4});
  // The thumb comes up and over, its end sunk into the flesh
  const T=[[h[0]-d*14*s,h[1]-34*s,25*s],[h[0]+d*(1-thumb)*40*s-d*2*s,h[1]-104*s*thumb,24*s],[h[0]+d*(16+26*shut+80*(1-thumb))*s,h[1]-(150+22*shut)*s*thumb,20*s],[h[0]+d*(34+66*shut+110*(1-thumb))*s,h[1]-(160+36*shut-10*press)*s*thumb,14*s]];if(shut>.86){const z=T[3];for(let i=0;i<1;i++) F.ink([[z[0]+d*(6+4*i)*s,z[1]-(22+15*i)*s],[z[0]+d*(24+15*i)*s,z[1]-(8+4*i)*s],[z[0]+d*(20+13*i)*s,z[1]+(18+10*i)*s]],(4.6-1.1*i)*s,edge,{dry:.35});}
  F.limbs([T],skin,4,edge);F.fill(bough([[h[0]-d*22*s,h[1]-8*s,30*s],[T[0][0],T[0][1]-4*s,23*s]]),skin);F.ink([[T[1][0]-d*4*s,T[1][1]-12*s],[T[2][0],T[2][1]-10*s],[T[3][0]-d*4*s,T[3][1]-7*s]],4.4*s,lit,{dry:.3});
}
/** Whatever fn draws, with one dark brushed edge round the whole of it and none inside: for a pale body on a pale ground. */
let rimmed=null;
export function edged(c,col,w,fn) {
  const {width:W,height:H}=c.canvas;rimmed??=document.createElement('canvas');if(rimmed.width!==W||rimmed.height!==H){rimmed.width=W;rimmed.height=H;}
  const g=rimmed.getContext('2d',{willReadFrequently:true}),m=c.getTransform(),k=Math.hypot(m.a,m.b)*w;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.save();g.setTransform(m);fn(g);g.restore();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,W,H);
  c.save();c.setTransform(1,0,0,1,0,0);for(let i=0;i<12;i++) c.drawImage(rimmed,Math.cos(i*.5236)*k*(1+.3*noise(i*1.7,3)),Math.sin(i*.5236)*k*(1+.3*noise(i*1.7,5)));c.restore();fn(c);
}
