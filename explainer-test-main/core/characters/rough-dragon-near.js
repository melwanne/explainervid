/* The dragon close to us, in the "rough brush" style: dragonFace() is his head coming straight at us, dragonFist() a clawed foot shut
 * round something. They take the colours of DRAGON, so they match the parts in rough-dragon.js. */
import {noise,closed,tools,bough,supple,rnd,mix} from '../runtime/rough-brush.js';
import {noteFace,noteFist} from '../runtime/figure-log.js';
import {DRAGON,dragonTrunk,dragonWing,dragonLeg,dragonHead} from './rough-dragon.js';
const soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
const scales=(T,D,x0,y0,x1,y1,n,seed,h0=6)=>{for(let i=0;i<n;i++){const x=mix(x0,x1,rnd(i+seed)),y=mix(y0,y1,rnd(i+seed+41)),h=h0*(.8+.9*rnd(i+seed+7));T.ink([[x-h,y-h*.6],[x,y+h*.6],[x+h,y-h*.7]],2+2.2*rnd(i),i%3?D.deep:D.lit,{dry:.15,k:i});}};
/** His head from the front, about 420 wide without the horns before s. x,y lies between the eyes. open 0-1 drops the jaw, fire 0-1 lights
 * the throat, lid 0-1 shuts the eyes, look moves the pupils. Draw his neck first: it leaves behind the skull. */
export function dragonFace(c,{x,y,s=1,a=0,open=.6,fire=0,lid=.2,t=0,col='live',nib=1,look=0,glow=1}={}) {
  const D=DRAGON[col],T=tools(c,nib),{fill,line,ink,inside}=T,E=D.edge,J=30+205*open;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);const done=noteFace(c,'the dragon',[-130,-60,260,90],[[x,y],[s,a*100],[open*100,0]]);
  // Horns sweep out and back; the left one sits higher and has a chip in it
  for(const q of [[[-104,-120,34],[-190,-196,31],[-262,-300,21],[-286,-420,3]],[[110,-112,35],[204,-172,30],[290,-262,20],[340,-372,3]]]){const p=soft(q),b=bough(p);line(b,11,E);fill(b,D.horn);inside(b,()=>{for(let i=1;i<13;i++){const [X,Y,r]=p[Math.floor(i/13*p.length)];ink([[X-r,Y+r*.5],[X,Y-r*.1],[X+r,Y-r*.6]],4,D.plate,{dry:.1,k:i});}});}
  for(const [u,v,l,e] of [[-178,-56,150,3.62],[-196,10,112,3.2],[-180,70,138,2.86],[-160,112,74,2.4],[182,-40,104,-.42],[198,32,146,-.03],[176,96,92,.5]]){const z=closed([[u+Math.sin(e)*20,v-Math.cos(e)*20],[u+Math.cos(e)*l,v+Math.sin(e)*l],[u-Math.sin(e)*20,v+Math.cos(e)*20]]);line(z,10,E);fill(z,D.deep);ink([[u,v],[u+Math.cos(e)*l*.8,v+Math.sin(e)*l*.8]].flatMap((z,i,q)=>i?[z]:[z,[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2+3]]),4,D.lit,{dry:.3});}
  // The mouth: a hollow between the fangs, with the fire far back in it
  const gape=closed(soft([[-150,70],[-128,120+J*.55],[-84,118+J],[4,132+J],[92,116+J],[136,116+J*.55],[154,66],[0,40],[-150,70]]));line(gape,8,E);fill(gape,D.mouth);
  inside(gape,()=>{for(const [r,q] of [[1,'#c4400f'],[.72,'#ff8d24'],[.44,'#ffe08a']]) if(fire>0) fill(disc(2,96+J*.42,150*r*fire,(34+J*.62)*r*fire),q);const g=soft([[2,84+J*.26,13],[-4+5*Math.sin(t*9),92+J*.5,32],[4,98+J*.76,43],[10,100+J*.9,36]]),[gx,gy,gw]=g.at(-1),tip=disc(gx,gy,gw);line(bough(g),7,E);line(tip,7,E);fill(bough(g),D.tongue);fill(tip,D.tongue);ink([[1,96+J*.42],[-2,100+J*.66],[8,104+J*.9]],5,D.mouth,{dry:.3});});
  const jaw=closed([...soft([[-176,40],[-172,112+J*.45],[-128,146+J*.86],[-62,170+J],[2,184+J],[74,168+J],[134,142+J*.86],[176,108+J*.45],[180,36]]),...soft([[150,60],[136,106+J*.5],[92,112+J*.86],[48,124+J],[2,130+J],[-46,126+J],[-88,114+J*.86],[-130,108+J*.5],[-148,62]])]);
  const tooth=(u,v,w,h,l=0)=>{const d=closed([[u-w,v],[u+w,v],[u+l,v+h]]);line(d,5,E);fill(d,D.bone);};
  for(const [u,v,w,h,l] of [[-104,116+J*.8,12,-44,6],[-66,124+J*.97,10,-30,3],[-28,130+J,9,-25,2],[16,131+J,9,-28,-1],[56,124+J*.98,11,-34,-4],[104,114+J*.8,13,-50,-8]]) tooth(u,v,w,h*(.5+.5*open),l);
  line(jaw,13,E);fill(jaw,D.skin);inside(jaw,()=>{fill(closed(soft([[-120,170+J],[-60,152+J],[4,160+J],[70,150+J],[130,166+J],[0,260+J],[-120,170+J]])),D.belly);T.stain(-300,-200,700,900,.85);scales(T,D,-180,60,-110,140+J*.8,18,3);scales(T,D,116,60,182,140+J*.8,18,9);for(let i=0;i<7;i++) ink([[-78+i*26,146+J+4*noise(i,2)],[-74+i*25,164+J],[-70+i*24,186+J]],4,D.plate,{dry:.1,k:i});});
  for(const [u,v,h] of [[-78,168,34],[-26,182,66],[30,180,44],[78,164,26]]){const z=closed([[u-14,v+J-8],[u+15,v+J-8],[u+3,v+J+h]]);line(z,8,E);fill(z,D.horn);}
  // Upper fangs, then the skull over their roots: broad brow, long nose foreshortened towards us
  for(const [u,v,w,h,l] of [[-132,74,11,40,6],[-94,94,13,62,5],[-52,116,9,30,2],[-20,126,8,24,0],[18,126,8,26,0],[54,114,10,34,-3],[96,92,14,70,-7],[136,70,11,36,-6]]) tooth(u,v,w,h,l);
  const skull=closed(soft([[-186,40],[-196,-30],[-164,-104],[-96,-146],[-30,-132],[4,-150],[40,-134],[104,-142],[170,-98],[200,-24],[190,44],[156,82],[118,88],[92,112],[58,130],[4,140],[-54,132],[-90,114],[-118,92],[-154,84],[-186,40]]));
  line(skull,15,E);fill(skull,D.skin);
  inside(skull,()=>{fill(closed(soft([[-200,-10],[-120,10],[-92,60],[-100,130],[-200,120],[-200,-10]])),D.deep+'88');fill(closed(soft([[204,-10],[124,8],[98,60],[106,130],[204,120],[204,-10]])),D.deep+'88');T.stain(-300,-300,700,700,.9);scales(T,D,-190,-140,196,100,86,5);
    // The ridge of the nose, plated, and the muzzle's round end
    for(let i=0;i<6;i++){const v=-112+i*30,w=30-i*1.5,o=4*noise(i,4),z=closed(soft([[-w+o,v],[o,v-15],[w+o,v+2],[w*.7+o,v+24],[o,v+32],[-w*.7+o,v+22],[-w+o,v]]));line(z,5,E);fill(z,i%2?D.lit:D.skin);}
    ink([[-96,30],[-74,76],[-84,112]],6,E,{dry:.2});ink([[100,26],[78,74],[86,110]],6,E,{dry:.2});for(const m of [-1,1]) for(let i=0;i<4;i++) ink([[m*(100+i*13),60-i*7],[m*(112+i*13),74-i*7],[m*(118+i*13),92-i*9]],5,E,{dry:.6,k:i+m});});
  for(const [u,v,m] of [[-42,86,-1],[46,84,1]]){const z=closed(soft([[u-17*m,v+10],[u-6*m,v-14],[u+17*m,v-11],[u+16*m,v+5],[u-17*m,v+10]]));line(z,6,D.lit);fill(z,E);if(fire>.05&&col!=='cold') ink([[u+6*m,v-6],[u+22*m,v-46-14*noise(t*8,m)],[u+12*m,v-84-16*noise(t*7,m+3)]],9,'#4a3a3a80',{dry:.7});}
  // Eyes: slits, set aslant under the brow
  for(const [u,v,m] of [[-112,-30,-1],[118,-24,1]]){const h=(m<0?28:21)*(1-lid),P=([p,q])=>[u+p*m,v+q],e=closed(soft([[-44,20],[-22,-h*.7+4],[12,-h-4],[44,-12],[26,12+h*.35],[-10,20+h*.3],[-44,20]].map(P)));c.save();c.shadowColor=D.glow;c.shadowBlur=34*glow;fill(e,D.eye);c.restore();line(e,7,E);fill(e,D.eye);if(lid>.92){fill(e,D.skin);ink([[-44,16],[-8,18+h*.3],[26,10],[44,-10]].map(P),8,E,{dry:0});}else inside(e,()=>{fill(disc(u+look,v+2,6.5,32,.1*m),E);fill(disc(u-11+look,v-7,5),'#fff6d8');});
    const up=m<0?-14:3,b=closed(soft([[-66,10],[-40,-30+up*.4],[10,-52+up],[66,-46+up],[78+up,-22+up],[34,-26+up*.5],[-14,-10],[-44,18],[-66,10]].map(P)));line(b,9,E);fill(b,D.lit);ink([[-44,-8],[4,-34],[56,-36]].map(P),4,D.deep,{dry:.2});}
  done();c.restore();
}
/** His foot shut round something at 0,0 that is about 60 in radius. The leg leaves to the right; a turns it all. shut 0-1 closes the
 * claws; within(T) draws what he holds, before the claws pass in front of it. Three toes come over it and one from below. melt runs the top of the leg into a body behind it. */
export function dragonFist(c,x,y,{s=1,a=0,flip=1,shut=1,within,col='live',nib=1,leg=[[150,-6,92],[300,-60,104],[520,-190,128]],seed=1,melt=false}={}) {
  noteFist(c,x,y,120*s);const D=DRAGON[col],T=tools(c,nib),{fill,line,ink,inside}=T,E=D.edge,o=1-shut;c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);
  const part=(q,w=11)=>{const p=soft(q),b=bough(p);line(b,w,E);fill(b,D.skin);return p;},claw=(X,Y,d,e,l,w)=>{while(e-d>Math.PI) e-=2*Math.PI;while(d-e>Math.PI) e+=2*Math.PI;const Z=(u,v)=>[X+u*Math.cos(d)-v*Math.sin(d),Y+u*Math.sin(d)+v*Math.cos(d)],G=k=>{const q=mix(d,e,k);return [X+l*k*Math.cos(mix(d,q,.6)),Y+l*k*Math.sin(mix(d,q,.6)),q];},side=(k,v)=>{const [x,y,q]=G(k);return [x-v*Math.sin(q),y+v*Math.cos(q)];},tip=G(1),n=closed([Z(-w*.5,-w),...soft([Z(0,-w),side(.4,-w*.74),side(.75,-w*.36),tip,side(.75,w*.3),side(.4,w*.7),Z(0,w)]),Z(-w*.5,w)]);line(n,9,E);fill(n,D.bone);inside(n,()=>{ink([side(.1,w*.5),side(.5,w*.36),side(.9,w*.08)],w*.34,'#b39c6c',{dry:.2});ink([side(.12,-w*.5),side(.45,-w*.38),side(.8,-w*.16)],3,'#fbf3da',{dry:.3});});
    // The scale over its root
    const c=closed([...soft([Z(-w*1.05,-w*1.08),Z(-w*.1,-w*1.16),Z(w*.34,-w*.5),Z(w*.62,0),Z(w*.34,w*.5),Z(-w*.1,w*1.16),Z(-w*1.05,w*1.08)])]);line(c,8,E);fill(c,D.deep);ink([Z(-w*.2,-w*.8),Z(w*.26,-w*.1),Z(-w*.1,w*.7)],4,D.lit,{dry:.2});fill(closed([Z(-w*1.25,-w*.98),Z(-w*.75,-w*.98),Z(-w*.5,0),Z(-w*.75,w*.98),Z(-w*1.25,w*.98)]),D.skin);};
  const toe=(m,e,l)=>{const [X,Y,w]=m.at(-1),[rx,ry,rw]=m[0];const p=part(m);inside(bough(p),()=>{T.stain(-300,-300,700,700,.8);for(let j=0;j<6;j++){const n=Math.floor((.16+.14*j)*p.length),[x0,y0,r]=p[n],[x1,y1]=p[Math.min(p.length-1,n+2)],k=Math.hypot(x1-x0,y1-y0)||1,ux=(x1-x0)/k,uy=(y1-y0)/k;ink([[x0-uy*r,y0+ux*r],[x0-ux*9,y0-uy*9],[x0+uy*r,y0-ux*r]],5.5,j%2?D.lit:D.deep,{dry:.15,k:j});}});claw(X,Y,Math.atan2(Y-m[2][1],X-m[2][0]),e,l,w);return ()=>{const R=rw+5,bx=rx+38,by=ry*.8;fill(disc(rx+14,ry*.94,rw+1),D.skin);fill(disc(bx,by,rw),D.skin);
    for(const h of [-1,1]) ink([[rx-22,ry+h*(rw-1)],[rx+4,ry+h*(R+1)],[rx+34,ry+h*(R-3)]],9,E,{dry:.05});
    inside(disc(rx+20,ry*.9,R+14),()=>{T.stain(-300,-300,700,700,.8);scales(T,D,rx-14,ry-rw*.7,rx+58,ry+rw*.7,13,ry+90,7);});
    for(const [o,k] of [[-14,1],[6,.72]]) ink([[rx+o,ry-rw*.72*k],[rx+o-11,ry],[rx+o,ry+rw*.72*k]],6,o<0?D.deep:D.lit,{dry:.2});};};
  // The one from below, behind what he holds
  toe([[136,60,40],[82,134+62*o,37],[-6-38*o,170+108*o,31],[-104-38*o,118+160*o,20]],mix(-.95,2.6,o),84);
  const arm=part([[70,4,84],...leg],13),b=bough(arm),palm=closed(soft([[54,-104],[120,-118],[186,-84],[196,10],[168,92],[100,112],[52,84],[36,0],[54,-104]]));line(palm,12,E);fill(palm,D.skin);fill(b,D.skin);
  for(const d of [b,palm]) inside(d,()=>{T.stain(-300,-1000,1100,1400,.9);if(d===palm) scales(T,D,40,-110,190,110,20,seed+3,8);else for(let i=0;i<13;i++){const [X,Y,r]=arm[Math.floor((i+.5)/13*arm.length)];scales(T,D,X-r*.7,Y-r*.7,X+r*.7,Y+r*.7,8,seed+i*17,8);}for(let i=0;i<8;i++){const [X,Y,r]=arm[Math.floor((.2+.09*i)*arm.length)]??arm.at(-1);ink([[X+4,Y+r*.62],[X+18,Y+r*.8],[X+10,Y+r]],8,E,{dry:.7,k:i});}});
  if(melt){const [X,Y,r]=arm.at(-1),d=disc(X,Y,r+16);fill(d,D.skin);inside(d,()=>{T.stain(X-300,Y-300,600,600,.8);scales(T,D,X-r,Y-r,X+r,Y+r,34,seed+60,9);});}
  within?.(T);
  // Toes: knuckle high, then down over the near side
  for(const [i,v] of [[0,-88],[2,86],[1,-6]]){const k=[.96,.84,.8][i],m=[[[106,-78,40],[58,-118-16*o,38],[-14-64*o,-120-38*o,31],[-62-114*o,-76-82*o,21]],[[108,0,38],[66,-22-10*o,34],[18-86*o,-24-26*o,27],[-12-176*o,2-34*o,18]],[[106,78,38],[54,104+8*o,36],[-10-64*o,104+38*o,29],[-62-104*o,72+80*o,19]]][i].map(([p,q,r])=>[p,q,r*(.9+.1*k)]),e=mix([1.05,.95,-.8][i],[2.9,2.95,2.75][i],o);void v;
    toe(m,e,(82-8*i)*(1+.1*o))();}
  c.restore();
}
/** Fire from his jaws along q ([x,y,half width] from the mouth outwards), torn at the edges and hottest near him. u 0-1 is how far it has got. */
export function dragonFire(T,q,{t=0,u=1,seed=1,cols=['#8f2a1c','#e0651f','#f6b23a','#fff0b4']}={}) {
  if(u<=0) return;const k=Math.floor(t*12+.01),p=soft(q),N=Math.max(3,Math.floor(p.length*Math.min(1,u)));cols.forEach((col,l)=>{const m=[1,.76,.52,.28][l],a=[],b=[],n=Math.max(3,Math.floor(N*[1,.94,.84,.66][l]));
    for(let i=0;i<n;i++){const [x,y,r]=p[i],[X,Y]=p[Math.min(p.length-1,i+1)],[x0,y0]=p[Math.max(0,i-1)],d=Math.hypot(X-x0,Y-y0)||1,ux=(X-x0)/d,uy=(Y-y0)/d,end=Math.sin(Math.PI/2*Math.min(1,(n-1-i)/(n*.18)+.12)),W=r*m*end;for(const [s,o] of [[1,a],[-1,b]]){const lick=(i+l+(s>0?1:0))%3===0?.5+.5*rnd(i+k*3+seed+s):.12*noise(i+k,seed+s),w=W*(1+lick*.7),f=lick>.3?r*m*.75:0;o.push([x-uy*s*w+ux*f,y+ux*s*w+uy*f]);}}
    const [ex,ey]=p[n-1],[fx,fy]=p[Math.max(0,n-3)],e=Math.hypot(ex-fx,ey-fy)||1;T.fill(closed([...a,[ex+(ex-fx)/e*p[n-1][2]*m*1.1,ey+(ey-fy)/e*p[n-1][2]*m*1.1],...b.reverse()]),col);});
}
/** All of him in the air, flying right, about 1500 long before s. 0,0 is his chest. f 1 has the wings high, -1 low; claw(c) draws his near front foot
 * in place of the plain one, with its leg running up to 150,60. dip lowers the head. */
export function flyingDragon(c,{t=0,f=1,open=.1,fire=0,col='live',nib=1,dip=0,claw,look=0}={}) {
  const T=tools(c,nib),W=(hi,lo)=>[mix(lo[0],hi[0],(f+1)/2),mix(lo[1],hi[1],(f+1)/2)],w=3*Math.sin(t*5),wing=(dx,dy,C,seed,k)=>dragonWing(T,{root:[170+dx,-70+dy],elbow:W([60+dx,-380*k],[90+dx,170]),wrist:W([210+dx,-700*k],[230+dx,440]),tips:[W([20+dx,-1010*k],[-20+dx,700]),W([-290+dx,-900*k],[-330+dx,620]),W([-480+dx,-650*k],[-520+dx,410]),W([-470+dx,-360*k],[-470+dx,210])],back:[-190+dx,-40]},{col:C,w:36,seed});
  wing(110,-10,col==='live'?'dark':col,5,.9);dragonLeg(T,{hip:[-190,60],knee:[-300,170],ankle:[-440,150],a:2.9},{col,seed:4,w:52,size:.9,grip:.6,up:-1});
  const H=[600,-130+dip];dragonTrunk(T,[[H[0]-8,H[1]+12,66],[480,-150+dip*.7,80],[350,-70+dip*.2,108],[170,0,148],[-60,20,140],[-280,-10+w,92],[-520,-60-w,50],[-740,-30+w*2,24],[-930,60-w*2,4]],{side:-1,col,gems:40,from:.02,to:.62,taper:.06,seed:3});
  dragonLeg(T,{hip:[-150,80],knee:[-250,220],ankle:[-400,250],a:2.8},{col,seed:2,w:58,grip:.6,up:-1});if(claw) claw(c);else dragonLeg(T,{hip:[190,70],knee:[90,190],ankle:[-40,200],a:2.8},{col,seed:1,w:50,grip:.7,up:-1});
  wing(0,0,col,2,1);dragonHead(c,{x:H[0],y:H[1],s:.86,a:.06+dip*.0012,open,fire,t,col,nib,look,lid:.12});
}
