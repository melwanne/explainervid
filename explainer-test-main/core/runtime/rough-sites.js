/* Whole places for scenes drawn by hand in the "rough brush" style: a deep shaft seen from above, deep water, an endless stair and a snowy
 * peak with an old stone tower. First drawn for the Gandalf and Balrog short. Every one takes its own colours, so the next short need not
 * look like the last. Sizes are those of view(): 1080 across. All shapes are ours. */
import {INK,noise,closed,wiped,bough,supple,rnd,mix} from './rough-brush.js';
import {ridge} from './rough-scene.js';
const clamp=v=>Math.max(0,Math.min(1,v)),soft=q=>supple(supple(q)),BOX={x:-900,y:-500,W:2900,H:2900};
/** Light round x,y that fades out at r. */
export function glow(c,x,y,r,col,a=1) {
  if(a<=0||r<=0) return;const h=Math.round(clamp(a)*255).toString(16).padStart(2,'0'),G=c.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,col+h);G.addColorStop(1,col+'00');c.fillStyle=G;c.fillRect(x-r,y-r,2*r,2*r);
}
/** Snow driven to the left. far(x,y) says where none falls, such as near a fire. */
export function snow(T,b,t,{n=60,v=420,k=0,s=1,col='#dfe6e4',far=()=>false}={}) {
  for(let i=0;i<n;i++){const w=b.x1-b.x0+400,h=b.y1-b.y0+400,x=((rnd(i+k)*w-t*v*(1+rnd(i+2)))%w+w)%w+b.x0-200,y=((rnd(i+3+k)*h+t*v*.5*(1+rnd(i+4)))%h)+b.y0-200,l=s*(14+30*rnd(i+6));if(!far(x,y)) T.ink([[x-l,y+l*.4],[x,y],[x+l,y-l*.4]],s*(2.5+3*rnd(i+5)),col,{dry:0});}
}
/** Black rock with snow in its cracks, under the line q (left to right). lit colours its edge, null leaves it dark. */
export function rock(T,q,{lit='#8fa6bd',seed=1,n=130,x0=-600,x1=1700,size=1,col='#1b2233',pale='#b9c8d2'}={}) {
  const y0=Math.min(...q.map(p=>p[1])),P=closed(soft([[q[0][0],3200],...q,[q.at(-1)[0],3200],[q[0][0],3200]]));T.line(P,10,'#070a12');T.fill(P,col);
  T.inside(P,()=>{T.stain(x0,y0,x1-x0,1800,1);for(let i=0;i<n;i++){const v=rnd(i+2+seed)**1.4,x=mix(x0,x1,rnd(i+seed*3)),y=y0+20+1200*v,l=size*(40+130*v),s=rnd(i+9)<.5?1:-1;T.fill(bough(soft([[x,y,2],[x+s*l*.6,y+l*.4,(6+14*v)*size],[x+s*l*1.2,y+l*.7,2]])),i%3?pale:'#070a12');}});
  if(lit) T.ink(q,8,lit,{dry:.6});for(let i=0;i<q.length-1;i++) if(rnd(i+seed*5)>.3){const [x,y]=q[i],[X,Y]=q[i+1],a=.15+.3*rnd(i+seed),z=a+.25+.3*rnd(i+3);T.ink([[mix(x,X,a),mix(y,Y,a)+16],[mix(x,X,(a+z)/2),mix(y,Y,(a+z)/2)+22],[mix(x,X,z),mix(y,Y,z)+17]],8,pale,{dry:.5});}
}
/** Straight down a shaft whose walls rush up past us. go is how far we have dropped, in rings, so t*5 is a fast fall. What lies at the
 * bottom is drawn first and shows through the hole, about R*.4 across, round x,y. cols run from the near wall to the far one. */
export function shaft(c,T,x,y,go,{cols=['#141320','#1f1a28','#2b2230','#3a2a33'],lit='#8a4330',R=1750}={}) {
  const N=6,f=go-Math.floor(go),g=Math.floor(go);
  for(let i=N-1;i>=0;i--){const z=(i+1-f)*.55+.18,r=R*.5/z,k=(i+g)%17+3,deep=clamp((i-f)/(N-1)),q=[];for(let j=0;j<22;j++){const e=j/22*6.283,m=r*(1+.16*noise(j*.9,k)+.1*noise(j*2.1,k+4));q.push([x+Math.cos(e)*m,y+Math.sin(e)*m]);}
    const w=soft([...q,q[0]]),d=new Path2D(closed(w));d.rect(-4000,-4000,9000,9000);c.fillStyle=cols[Math.min(cols.length-1,Math.round(deep*(cols.length-1)))];c.fill(d,'evenodd');T.ink(w,mix(16,3,deep),deep>.25?lit:INK,{dry:.7,k});
    for(let j=0;j<9;j++){const e=j/9*6.283+rnd(j+k),l=r*(.12+.3*rnd(j+k+3)),P=(a,m)=>[x+Math.cos(e+a)*m,y+Math.sin(e+a)*m];T.ink([P(0,r*1.05),P(.02,r+l*.6),P(.05,r+l)],mix(13,3,deep),j%3?INK:lit,{dry:.7});}}
}
/** Deep water seen from below its surface, at height top (near the upper edge unless given). light 0-1 is a fire or a sun above it. hits: [{x,age,size}], where something fell
 * in, age seconds ago. Draw the bodies and their bubbles after it. */
export function water(c,T,b,t,{top=b.y0+190,light=0,hits=[],sun='#ff9a3c',air='#c2622e',foam='#ffd9a0',cold='#39606a',cols=[[0,'#2b4650'],[.35,'#142a34'],[1,'#070d14']],teeth=true}={}) {
  const q=[];wiped(c,'water'+cols[0][1],cols,BOX,(x,y)=>Math.hypot((x-540)*.6,(y+250)*.75)/1500);
  for(let i=0;i<7;i++){const x=60+170*i,w=50+60*rnd(i),s=300*(i-3)*.4,G=c.createLinearGradient(0,top,0,top+1550);G.addColorStop(0,sun+Math.round(56*light+14).toString(16).padStart(2,'0'));G.addColorStop(1,sun+'00');T.fill(closed([[x,-300],[x+w,-300],[x+w*3.4+s,2600],[x-w+s,2600]]),G);}
  glow(c,540,top-210,900,sun,.6*light);
  for(let x=-900;x<=2000;x+=70){let y=top+16*noise(x*.01+t*3,1)+10*noise(x*.03-t*4,2);for(const {x:X,age:u,size:k=1} of hits) if(u>=0) y+=k*150*Math.exp(-(((x-X)/170)**2))*Math.exp(-u*2.2)-k*70*Math.exp(-(((x-X)/(260+500*u))**2))*Math.sin(u*9)*Math.exp(-u*1.6);q.push([x,y]);}
  const d=closed([...soft(q),[2000,-1600],[-900,-1600]]);T.fill(d,light>.5?air:cold);T.inside(d,()=>{T.stain(-900,-900,2900,1200,1);glow(c,540,top-210,800,foam,.8*light);});T.ink(q,15,light>.4?foam:'#8fb8bd',{dry:.4});T.ink(q.map(([x,y])=>[x,y+26]),6,'#5f929b',{dry:.8});
  if(teeth) for(const [x,y,w,h] of [[b.x0-20,b.y1-40,330,620],[b.x1,b.y1-40,300,760],[420,b.y1-10,210,250]]){const p=[[x-w,y+60],[x-w*.5,y-h*.5],[x-w*.12,y-h*.8],[x+w*.05,y-h],[x+w*.3,y-h*.6],[x+w*.62,y-h*.34],[x+w,y+60]];T.fill(closed(soft([...p,p[0]])),'#050a10');T.ink(p.slice(1,4),9,'#2b4a55',{dry:.6});}
}
export const TREAD=170,RISE=.62;
/** An endless stair climbing to the right. u counts footfalls: at each one it moves back two steps, so whoever stands at 0,0 climbs on the
 * spot. Move, scale and clip the canvas first. ice 0-1 lays snow on the treads. */
export function stair(T,u,{col='#26282a',top='#8b8a80',wall='#2f3133',lit='#7a7a72',n=34,ice=0}={}) {
  const F=TREAD,o=2*F*u,fr=o/F-Math.floor(o/F),g=Math.floor(o/F),P=[];for(let i=-n;i<=n;i++){const x=(i-fr)*F,y=RISE*F*(fr-i);P.push([x-F/2,y],[x+F/2,y]);}
  for(let i=0;i<70;i++){const x=((rnd(i)*24*F-o)%(24*F)+24*F)%(24*F)-12*F,y=-RISE*x-60-1500*rnd(i+4),l=70+130*rnd(i+2);T.ink([[x-l,y+l*RISE*.6+8*noise(i,1)],[x,y],[x+l,y-l*RISE*.6]],7+8*rnd(i+3),i%3?wall:lit,{dry:.7,k:i});}
  const d=closed([...P,[n*F,6000],[-n*F,6000]]);T.line(d,8,INK);T.fill(d,col);
  T.inside(d,()=>{for(let i=-n;i<=n;i++){const x=(i-fr)*F,y=RISE*F*(fr-i),k=((i+g)%23+23)%23;T.fill(closed([[x-F/2,y],[x+F/2,y],[x+F/2,y+18+8*rnd(k)],[x-F/2,y+22]]),top);T.ink([[x+F/2,y-RISE*F],[x+F/2+3,y-RISE*F*.5],[x+F/2,y]],9,INK,{dry:.3,k});for(let j=0;j<3;j++) T.ink([[x-F*.4+90*rnd(k+j),y+60+110*j],[x+20*rnd(k),y+80+110*j],[x+F*.4,y+66+110*j]],6,j%2?INK:wall,{dry:.7,k:k+j});if(ice) T.ink([[x-F/2,y+4],[x,y-7],[x+F/2,y+4]],16*ice,'#e4ecec',{dry:.15,k});}});
}
/** The feet of someone climbing it, for a pose: the planted one goes down with its step, the other swings up two steps ahead. reach is half
 * a stride in the body's own units: TREAD for a man drawn at 1/scale. */
export const climbing=(u,reach=TREAD)=>[0,1].map(j=>{const p=((u*.5+j*.5)%1+1)%1,F=reach;if(p<.5){const x=F-4*F*p;return [x,-RISE*x,0];}const q=(p-.5)*2,x=-F+2*F*q*q*(3-2*q);return [x,-RISE*x-.55*F*Math.sin(q*Math.PI),.8*(1-q)];});
/** The sky and far ridge of a high peak. fire 0-1 turns them from cold to burning round x,y. Put rock(), a tower and snow() on it. */
export function peak(c,T,b,{x=500,y=520,fire=0,cols=[[0,'#8fa6bd'],[.22,'#56708c'],[.5,'#2a3a56'],[.8,'#161d31'],[1,'#0c101d']],far='#33445f',at=1500}={}) {
  wiped(c,'peak'+cols[0][1],cols,BOX,(u,v)=>Math.hypot((u-x)*.85,(v-y+100)*.95)/1250);glow(c,x,y,1050,'#e0651f',.8*fire);glow(c,x,y-100,520,'#ffc66a',.75*fire);ridge(T,b,{y:at,k:5,amp:240,col:far,freq:.005,lit:fire>.4?'#c2602c':'#a9bccb'});
}
/** A squat tower of old stone, its top at height top, 520 wide there. broken takes the crown off. Draw whoever stands behind the rim first. */
export function tower(T,x,top,{broken=false,fire=0,col='#8d9aa6',joint='#4b5968',base=1700}={}) {
  const rim=(broken?[[-250,30],[-190,-6],[-120,26],[-40,6],[50,30],[140,4],[210,34],[262,8]]:[[-250,20],[-236,-110],[-150,-120],[-146,-60],[-60,-60],[-56,-124],[60,-120],[64,-58],[150,-60],[154,-116],[250,-108],[262,8]]).map(([u,v])=>[x+u,top+v]);
  const d=closed([...rim,[x+290,top+300],[x+330,base],[x-330,base],[x-282,top+300],rim[0]]);T.line(d,10,INK);T.fill(d,col);
  T.inside(d,()=>{T.stain(x-400,top-150,800,base-top+160,1);for(let r=0;r*62<base-top;r++){const y=top+30+r*62;T.ink([[x-340,y+14],[x,y+30+6*noise(r,1)],[x+340,y+10]],6,joint,{dry:.5,k:r});for(let j=0;j<6;j++){const u=x-300+j*112+56*(r%2);T.ink([[u,y+20],[u+2,y+50],[u,y+80]],5,joint,{dry:.5,k:j+r});}}T.fill(closed([[x+90,top-200],[x+400,top-200],[x+400,base+100],[x+170,base+100]]),'#3a4658a0');T.ink([[x-240,top+60],[x-262,top+300],[x-300,base-100]],26,fire>.4?'#ffb46a':'#d6e2e6',{dry:.5});});
  T.ink(rim,14,fire>.4?'#ffd08a':'#eaf1f0',{dry:.3});const w=[[-54,230],[-46,150],[0,112],[46,150],[54,230],[-54,230]].map(([u,v])=>[x+u,top+v]),h=closed(soft(w));T.line(h,8,INK);T.fill(h,'#0c1220');
}
