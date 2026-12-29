/* Shelob in the "rough brush" style, for scenes drawn by hand. The Two Towers ("Shelob's Lair", "The Choices of Master Samwise")
 * gives her two clusters of many-windowed eyes, great horns, a short stalk of a neck, a huge sagging body, black with livid
 * blotches and pale underneath, and legs whose knees stand high above her back, with bristles like steel and a claw at each end. */
import {noteLimbs} from '../runtime/figure-log.js';
import {INK,noise,closed,tools,bough,supple,rnd,mix,clamp} from '../runtime/rough-brush.js';
const DARK='#141219',FAR='#211b25',RIM='#8c8792',soft=q=>supple(supple(q));

/** One jointed leg through the points q, w thick at the body. Its lit edge looks towards light [x,y]. */
export function shelobLeg(T,q,w,{col=DARK,rim=RIM,seed=1,light=[0,0]}={}) {
  noteLimbs(T.c,[q]);const {fill,ink}=T,m=q.length-1,at=i=>i===m?w*.13:w*(1-.74*i/m);
  for(let i=1;i<m;i++){const [x,y]=q[i],k=new Path2D();k.ellipse(x,y,at(i)*1.02,at(i)*1.12,i,0,7);fill(k,col);}
  for(let i=1;i<=m;i++){
    const [ax,ay]=q[i-1],[bx,by]=q[i],a=at(i-1),b=at(i),p=[];for(let j=0;j<=6;j++){const u=j/6;p.push([mix(ax,bx,u)+w*.1*noise(j+i*9,seed),mix(ay,by,u)+w*.1*noise(j+i*7,seed+1),mix(a*.72,b*.8,u)+a*.4*Math.exp(-(((u-.22)*4)**2))]);}
    const s=soft(p),l=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l,ny=(bx-ax)/l,side=nx*(light[0]-ax)+ny*(light[1]-ay)>0?1:-1;fill(bough(s),col);
    ink(s.filter((_,j)=>j%4===0).map(([x,y,r])=>[x+nx*side*r,y+ny*side*r]),w*.1,rim,{dry:.7,k:i});
    for(let j=0;j<l/(w*.36);j++){const u=rnd(j+i*31+seed),r=mix(a*.72,b*.8,u),e=rnd(j+seed*3)>.3?side:-side,X=mix(ax,bx,u)+nx*e*r,Y=mix(ay,by,u)+ny*e*r,h=w*(.35+.65*rnd(j+i)),f=(bx-ax)/l*w*.35,g=(by-ay)/l*w*.35;ink([[X,Y],[X+nx*e*h*.5+f*.4,Y+ny*e*h*.5+g*.4],[X+nx*e*h+f,Y+ny*e*h+g]],w*.05,e===side?rim:col,{dry:0});}
  }
  // The claw, hooked back under the foot
  const [x,y]=q[m],[px]=q[m-1],d=x<px?-1:1,k=w*.5;ink([[x,y-k],[x+d*k*.7,y-k*.2],[x+d*k*.5,y+k*.7],[x-d*k*.1,y+k*1.1]],w*.2,col,{dry:0});ink([[x+d*k*.3,y-k*.8],[x+d*k*.8,y-k*.1],[x+d*k*.5,y+k*.6]],w*.06,rim,{dry:0});
}
const EYES=[[0,0,64],[-92,-60,40],[-74,62,37],[6,-108,33],[-146,18,26],[-10,104,26],[-122,-122,21],[146,-40,55],[118,-134,31],[206,-122,26],[196,54,30],[116,64,23],[226,-28,18]];
/** Both clusters of eyes round x,y. narrow under 1 screws them up; lit(i) from 0 to 1 opens or puts out one eye. */
export function shelobEyes(T,x,y,s,{t=0,narrow=1,lit=()=>1,count=13}={}) {
  const {c,fill,line,ink,inside}=T;
  EYES.slice(0,count).forEach(([u,v,r0],i)=>{
    const on=clamp(lit(i));if(on<=.02) return;const r=r0*1.15*s,X=x+(u+3*Math.sin(t*1.4+i))*s,Y=y+(v+3*Math.sin(t*1.1+i*2))*s,h=narrow*(.25+.75*on),q=[];
    for(let j=0;j<9;j++){const e=j/9*6.283;q.push([X+Math.cos(e)*r*(1+.13*noise(j*1.2,i)),Y+Math.sin(e)*r*(.95+.15*noise(j*1.4,i+3))*h]);}
    const d=closed(soft([...q,q[0]]));line(d,9*s,'#07070b');fill(d,i%3?'#b9a13c':'#8f9a3e');
    inside(d,()=>{const g=c.createRadialGradient(X-r*.4,Y+r*.3,0,X,Y,r*1.15);g.addColorStop(0,'rgba(246,240,186,.95)');g.addColorStop(.45,'rgba(220,196,90,.3)');g.addColorStop(1,'rgba(60,34,20,.85)');c.fillStyle=g;c.fillRect(X-r*1.3,Y-r*1.3,r*2.6,r*2.6);
      for(let j=-3;j<=3;j++) for(const e of [-1,1]) ink([[X+j*r*.3-e*r*.4,Y-r],[X+j*r*.3+3*s*noise(j,i+e),Y],[X+j*r*.3+e*r*.4,Y+r]],1.7*s,'#4d3a18',{dry:.3});
      if(on<1){c.globalAlpha=1-on;c.fillStyle='#0c0b11';c.fillRect(X-r*1.4,Y-r*1.4,r*2.8,r*2.8);c.globalAlpha=1;}});
  });
}
const NEAR=[[-430,0],[-190,30],[230,40],[560,10]],BACK=[[-330,-60],[-90,-50],[330,-50],[660,-60]];
/** Where a leg bends between hip and foot: a knee high over her back, then a long shin. */
function bend([hx,hy],[fx,fy],i) {const out=fx<hx?-1:1,k=[mix(hx,fx,.5)+out*(40+18*i),Math.min(hy,fy)-330+34*i];return [[hx,hy],k,[mix(k[0],fx,.62)+out*46,mix(k[1],fy,.52)],[fx,fy]];}
/** Shelob from the side, facing left. 0,0 is the ground under her middle; she is about 950 high and 1300 long.
 * near and back move her feet (four each, front first); lift raises her body; tilt rears her up. root is where the first leg
 * joins and how far apart they are: raised legs need [6,38] or so, clear of the head. */
export function drawShelob(c,{t=0,nib=1,near=NEAR,back=BACK,lift=0,tilt=0,narrow=1,lit,light=[-600,-900],rim=RIM,root=[-80,54]}={}) {
  const T=tools(c,nib),{fill,ink,inside,line}=T,sag=9*Math.sin(t*1.6),co=Math.cos(tilt),si=Math.sin(tilt),at=([x,y])=>{const Y=y+470;return [x*co-Y*si,x*si+Y*co-470-lift+sag*.4];},hip=(x,y)=>at([x,y]),creep=i=>7*Math.sin(t*1.9+i*1.7);
  back.forEach(([x,y],i)=>shelobLeg(T,bend(hip(root[0]+10+(root[1]-2)*i,-500),[x+creep(i)*.3,y],i),33,{col:FAR,rim:'#5d5560',seed:i+11,light}));
  // The great bag of her body, slung behind and swaying
  const bag=soft([[90,-560],[150,-800],[390,-935+sag],[650,-880],[800,-690],[752,-450+sag],[560,-318+sag*2],[330,-316+sag*2],[160,-420],[90,-560]].map(at)),d=closed(bag);line(d,8,INK);fill(d,DARK);
  inside(d,()=>{T.stain(-400,-1500,1600,1600,.7);const b=closed(soft([[150,-380],[360,-452],[590,-430],[790,-500],[760,-220],[300,-200],[150,-380]].map(at)));fill(b,'#8d9279');inside(b,()=>{T.stain(-400,-1500,1600,1600,1);for(let i=0;i<16;i++){const [x,y]=at([190+600*rnd(i),-440+150*rnd(i+3)]);ink([[x,y],[x+34,y+22],[x+82,y+20+14*noise(i,1)]],3+3*rnd(i+8),'#4f5546',{dry:.6});}});
    for(let i=0;i<11;i++){const [x,y]=at([210+500*rnd(i+2),-850+330*rnd(i+9)]),r=20+44*rnd(i+5),q=[];for(let j=0;j<8;j++){const e=j/8*6.283;q.push([x+Math.cos(e)*r*(1+.4*noise(j,i)),y+Math.sin(e)*r*.6*(1+.4*noise(j,i+4))]);}fill(closed(soft([...q,q[0]])),i%2?'#37303f':'#4a4353');}
    for(let i=0;i<120;i++){const [x,y]=at([110+670*rnd(i),-920+560*rnd(i+4)]),l=24+36*rnd(i+6);ink([[x,y],[x+l*.6,y+l*.3],[x+l,y+l*.9]],2.2,i%4?'#2b2731':rim,{dry:.6});}});
  ink(bag.slice(1,Math.floor(bag.length*.42)),6,rim,{dry:.7});
  // Neck and middle
  {const q=closed(soft([[-110,-520],[-40,-606],[60,-612],[140,-540],[110,-420],[0,-384],[-90,-420],[-110,-520]].map(at)));line(q,7,INK);fill(q,DARK);inside(q,()=>{for(let i=0;i<30;i++){const [x,y]=at([-90+210*rnd(i),-590+190*rnd(i+3)]);ink([[x,y],[x+12,y+10],[x+20,y+30]],2.2,i%3?'#2b2731':rim,{dry:.5});}});}
  near.forEach(([x,y],i)=>shelobLeg(T,bend(hip(root[0]+root[1]*i,-460),[x+creep(i+4)*.3,y],i),42,{seed:i+3,light,rim}));
  // Head: horns, eyes, folded fangs
  for(const [q,k] of [[[[-96,-590,17],[-120,-690,15],[-196,-770,10],[-300,-790,2]],1],[[[-160,-590,20],[-206,-672,17],[-296,-716,11],[-400,-700,2.4]],2]]){const p=soft(q.map(([x,y,w])=>[...at([x,y]),w])),b=bough(p);line(b,7,INK);fill(b,k>1?'#3a343b':FAR);ink(p.filter((_,i)=>i%4===0).map(([x,y,w])=>[x-w*.5,y-w*.6]),3,rim,{dry:.4});}
  const h=soft([[-262,-470],[-236,-576],[-140,-626],[-44,-580],[-14,-480],[-64,-392],[-166,-366],[-242,-404],[-262,-470]].map(at)),e=closed(h);line(e,8,INK);fill(e,DARK);inside(e,()=>{for(let i=0;i<40;i++){const [x,y]=at([-250+230*rnd(i),-610+230*rnd(i+3)]);ink([[x,y],[x+9,y+12],[x+12,y+28]],2,i%3?'#2b2731':rim,{dry:.5});}});ink(h.slice(0,Math.floor(h.length*.35)),5,rim,{dry:.5});
  {const [x,y]=at([-190,-496]);shelobEyes(T,x,y,.56,{t,narrow,lit});}
  for(const [x,y,s] of [[-116,-392,1],[-196,-386,-1]]){const p=[[x-s*10,y-74,3],[x-s*5,y-48,14],[x,y-22,22],[x+s*16-14,y+34,18],[x-14,y+84,10],[x-34,y+112,2.2]].map(([a,b,w])=>[...at([a,b]),w]),b=bough(soft(p));line(b,6,'#07070b');fill(b,'#3a343b');ink(p.slice(2,5).map(([a,q,w])=>[a-w*.4,q]),3.4,rim,{dry:.3});}
}
/** Her underside, hanging over us or over someone below. q is its lower edge from left to right; up is how far the body goes on above it.
 * pale [from,to] is the part of the edge, 0 to 1, that is the bare belly; the rest is black hide. go slides its creases along.
 * inside(T) draws on the pale skin, such as a scratch. Turn the canvas first for a slope. Legs and head are drawn by the scene. */
export function shelobBelly(c,q,{t=0,nib=1,up=1200,pale=[.2,.82],go=0,rim=RIM,skin='#969a7f',crease='#565c49',hang=1,inside:mark}={}) {
  const T=tools(c,nib),{fill,ink,inside,line}=T,e=soft(q),n=e.length-1,x0=q[0][0],x1=q.at(-1)[0],W=x1-x0,top=Math.min(...q.map(p=>p[1]))-up,low=Math.max(...q.map(p=>p[1]));
  const at=u=>{const f=clamp(u)*n,i=Math.min(n-1,Math.floor(f)),k=f-i;return [mix(e[i][0],e[i+1][0],k),mix(e[i][1],e[i+1][1],k)];},body=closed([...e,[x1,top],[x0,top]]);
  line(body,10,INK);fill(body,DARK);
  inside(body,()=>{T.stain(x0,top,W,low-top,.8);
    for(let i=0;i<W/14;i++){const [x,y]=at(rnd(i+3)),h=y-14-.55*up*rnd(i+5)**1.5,l=26+40*rnd(i);ink([[x,h],[x+7*noise(i,1),h+l*.5],[x+18*noise(i,2),h+l]],2.8,i%4?'#2b2731':rim,{dry:.4});}
    // The bare skin: folds that sag with her, pits and livid patches, never two alike
    const E=[];for(let i=0;i<=12;i++){const u=mix(pale[0],pale[1],i/12),[x,y]=at(u);E.push([x,y-(34+30*rnd(i+4)+150*Math.abs(i/6-1)**5)]);}
    const w=E[12][0]-E[0][0],b=closed([...soft([[E[0][0]+30,top],...E,[E[12][0]-50,top]])]);fill(b,skin);
    inside(b,()=>{T.stain(x0,top,W,low-top,1);
      for(let i=0;i<20;i++){const z=i/20+go,h=.035+.95*(z-Math.floor(z)),k=Math.abs(Math.floor(z)*20+i),yy=v=>{const [,y]=at(mix(pale[0],pale[1],v));return y-40-h*up*.95;},p=[];for(let j=0;j<=6;j++) p.push([E[0][0]+w*j/6,yy(j/6)+(26*Math.sin(j/6*3.14+rnd(k))+13*noise(j*1.3,k))]);ink(p.slice(k%2,5+k%3),5+5*rnd(k+2),crease,{dry:.95,k});if(k%3===0) ink(p.slice(1,5).map(([x,y])=>[x,y-13]),4,'#c3c5a8',{dry:.9,k:k+1});}
      for(let i=0;i<22;i++){const u=rnd(i+8),[,y]=at(mix(pale[0],pale[1],u)),x=E[0][0]+w*u,h=y-80-(((rnd(i+3)+go)%1+1)%1)*up*.9,r=9+24*rnd(i+5),z=[];for(let j=0;j<7;j++){const a=j/7*6.283;z.push([x+Math.cos(a)*r*(1+.35*noise(j,i)),h+Math.sin(a)*r*.62*(1+.3*noise(j,i+4))]);}fill(closed(soft([...z,z[0]])),i%3?'#7f846b':'#5a5262');ink([[x-r*.7,h+r*.35],[x,h+r*.66],[x+r*.8,h+r*.3]],2.6,i%3?'#c3c5a8':'#3a343b',{dry:.5});}
      mark?.(T);});
  });
  ink(e.slice(2,-2),7,rim,{dry:.7});
  for(let i=0;i<W/34*hang;i++){const [x,y]=at(rnd(i+2)),l=22+46*rnd(i+3);ink([[x,y-7],[x+4*noise(i,1),y+l*.5],[x+15*noise(i,2)+5*Math.sin(t*3+i),y+l]],3,INK,{dry:0});}
}
const SPLAY=[[-330,760],[-690,470],[-800,-60],[-690,-640],[400,700],[760,330],[830,-190],[610,-760]];
/** Shelob from above, her head towards the bottom of the picture, 0,0 where the legs join; about 1600 long and 1650 across.
 * feet are eight points, four on her left in the picture and four on her right, front first; tuck 0-1 draws the knees in; lit is as for
 * shelobEyes, for the left cluster. */
export function shelobBack(c,{t=0,nib=1,feet=SPLAY,tuck=0,rim=RIM,light=[0,900],eyes=true,lit}={}) {
  const T=tools(c,nib),{fill,ink,inside,line}=T,sag=7*Math.sin(t*2);
  feet.forEach(([x,y],i)=>{const s=i<4?-1:1,k=i%4,hip=[s*(84-6*k),70-46*k],K=mix(k===3?.7:.56,.4,tuck),knee=[mix(hip[0],x,K)+s*(k===3?190:[74,60,46][k]),mix(hip[1],y,K)+(k===3?120:[-110,-90,-60][k])+(s>0?26:0)],sh=[mix(knee[0],x,.55)+s*28,mix(knee[1],y,.55)-10];shelobLeg(T,[hip,knee,sh,[x,y]],42,{seed:i+21,light,rim});});
  // Fangs in front, folded under the head
  for(const h of [[[-34,262,19],[-52,312,17],[-44,352,10],[-20,376,2.4]],[[40,258,20],[62,302,17],[58,340,11],[32,368,2.6]]]){const b=bough(soft(h));line(b,7,INK);fill(b,'#3a343b');ink(soft(h).filter((_,i)=>i%4===0).map(([x,y,w])=>[x-w*.5,y]),3,rim,{dry:.4});}
  const head=closed(soft([[-88,150],[-104,210],[-70,282],[-8,304],[66,284],[106,214],[92,140],[0,104],[-88,150]]));line(head,8,INK);fill(head,DARK);inside(head,()=>{for(let i=0;i<34;i++){const x=-100+200*rnd(i),y=120+180*rnd(i+3);ink([[x,y],[x+5*noise(i,1),y+14],[x+9*noise(i,2),y+30]],2.2,i%3?'#2b2731':rim,{dry:.5});}});
  if(eyes) for(const [x,y,s,n] of [[-48,262,.3,5],[56,258,.27,5]]) shelobEyes(T,x,y,s,{t,count:n,lit:x<0?lit:undefined});
  // The middle, with a groove down it that isn't straight
  const mid=closed(soft([[-100,-60],[-124,40],[-98,140],[-6,176],[100,142],[128,36],[104,-74],[0,-118],[-100,-60]]));line(mid,8,INK);fill(mid,'#1b1721');inside(mid,()=>{T.stain(-200,-200,500,500,.8);ink([[-8,-100],[6,-20],[-10,60],[4,150]],6,'#07070b',{dry:.2});for(const [x,y,X,Y] of [[-14,-20,-90,-50],[-12,40,-104,36],[8,10,96,-26],[4,66,100,84]]) ink([[x,y],[(x+X)/2,(y+Y)/2+9],[X,Y]],4.4,'#07070b',{dry:.4});for(let i=0;i<44;i++){const x=-120+240*rnd(i),y=-100+260*rnd(i+3);ink([[x,y],[x+x*.05,y-12],[x+x*.12,y-26]],2.2,i%3?'#2b2731':rim,{dry:.5});}});
  // Horns, swept back from her brow over the middle
  for(const h of [[[-50,238,7],[-72,224,18],[-128,196,16],[-176,116,10],[-190,20,2.4]],[[56,236,8],[78,218,20],[126,176,17],[158,92,11],[196,8,2.6]]]){const b=bough(soft(h));line(b,8,INK);fill(b,'#4a434b');ink(soft(h).filter((_,i)=>i%4===0).map(([x,y,w])=>[x-w*.4,y-w*.3]),4,rim,{dry:.3});}
  // The great bag of her body, hung low behind; nearest us, so it lies over all the rest
  const bag=soft([[-70,-66],[-214,-150],[-318,-316],[-336+sag,-500],[-262,-690],[-96,-806],[96,-812],[262,-706],[346-sag,-512],[322,-318],[206,-148],[66,-60],[-70,-66]]),d=closed(bag);line(d,9,INK);fill(d,DARK);
  inside(d,()=>{T.stain(-400,-900,800,900,.8);for(let i=0;i<17;i++){const e=rnd(i+2)*6.283,m=Math.sqrt(rnd(i+9)),x=Math.cos(e)*290*m,y=-430+Math.sin(e)*330*m,r=20+46*rnd(i+5),q=[];for(let j=0;j<8;j++){const a=j/8*6.283;q.push([x+Math.cos(a)*r*(1+.4*noise(j,i)),y+Math.sin(a)*r*.8*(1+.4*noise(j,i+4))]);}fill(closed(soft([...q,q[0]])),i%2?'#37303f':'#4a4353');}
    for(const [y,b] of [[-210,40],[-350,54],[-500,48],[-640,30]]) ink([[-290,y-b*.3],[-120,y+b],[60,y+b*.8],[280,y-b*.5]],6,'#07070b',{dry:.7,k:y});
    for(let i=0;i<150;i++){const e=rnd(i)*6.283,m=Math.sqrt(rnd(i+4)),x=Math.cos(e)*330*m,y=-430+Math.sin(e)*380*m,l=22+34*rnd(i+6),a=e+.5;ink([[x,y],[x+Math.cos(a)*l*.5,y+Math.sin(a)*l*.5-5],[x+Math.cos(a)*l,y+Math.sin(a)*l-14]],2.3,i%4?'#2b2731':rim,{dry:.6});}});
  ink(bag.slice(Math.floor(bag.length*.62),Math.floor(bag.length*.97)),6,rim,{dry:.7});for(let i=0;i<46;i++){const [x,y]=bag[Math.floor(bag.length*rnd(i+1))],l=.05+.09*rnd(i+7);ink([[x*.98,y+(y+430)*-.02],[x*(1+l*.5),y+(y+430)*l*.5],[x*(1+l),y+(y+430)*l]],2.8,INK,{dry:0});}
}
