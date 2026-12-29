/* Somebody hurled away from us, seen from their feet, in the "rough brush" style: two bare soles close by, the body shrinking behind
 * them. who picks the head; coat, cloak, hose, skin and hair are settings, so any barefoot hobbit can use it. */
import {hobbitHead,hand} from './rough-cast.js';
import {figure,INK,closed,tools,bough,supple,mix} from '../runtime/rough-brush.js';
const soft=q=>supple(supple(q));
/** One bare sole, heel at 0,0 and toes up, about 230 long. side 1 or -1 puts the big toe on its right or left; curl 0-1 bends the toes. */
export function sole(c,x,y,a,{s=1,side=1,curl=0,skin='#e3bf9a',pad='#d29f7c',fold='#8a5a48',fur='#3f281b',nib=1}={}) {
  const T=tools(c,nib);c.save();c.translate(x,y);c.rotate(a);c.scale(s*side,s);
  for(let i=0;i<9;i++){const v=-46-i*13;T.ink([[-46-3*(i%3),v],[-60-4*(i%2),v-9],[-68-6*(i%3),v-24]],4.4,fur,{dry:.2,k:i});}
  const toe=[[43,-196,25,31],[8,-207,17,24],[-18,-199,15.5,21],[-41,-183,14,19],[-60,-162,12.5,17]].map(([u,v,r,l],i)=>{const e=(-.05-.13*i),k=1-.3*curl,p=new Path2D();p.ellipse(u+4*Math.sin(e),v+16*curl,r,l*k,e,0,7);return p;});
  for(const p of toe) T.line(p,10,INK);
  const d=closed(soft([[0,26],[-34,12],[-42,-24],[-39,-70],[-55,-112],[-66,-146],[-44,-172],[-4,-187],[42,-184],[66,-158],[62,-116],[42,-78],[40,-30],[32,12],[0,26]]));T.line(d,12,INK);T.fill(d,skin);
  T.inside(d,()=>{T.stain(-90,-220,190,260,.5);T.fill(closed(soft([[-58,-146],[-30,-166],[18,-172],[56,-160],[52,-124],[10,-112],[-40,-116],[-58,-146]])),pad);T.fill(closed(soft([[-26,-18],[0,-32],[26,-16],[22,8],[0,17],[-24,6],[-26,-18]])),pad);T.ink([[-30,-60],[4,-74],[26,-104]],3.6,fold,{dry:.4});T.ink([[-20,-44],[6,-52],[24,-74]],2.8,fold,{dry:.4});T.ink([[-34,-104],[4,-101],[48,-111]],3,fold,{dry:.4});});
  for(const p of toe) T.fill(p,skin);for(const [u,v,w] of [[43,-196,13],[8,-206,8],[-18,-198,7],[-41,-182,6.4],[-60,-161,5.6]]) T.ink([[u-w,v+13+14*curl],[u,v+18+14*curl],[u+w,v+12+14*curl]],2.8,fold,{dry:.2});c.restore();
}
/** Feet nearest, head furthest. Hips at 0,0; about 1000 from sole to crown. u 0-1 flings the limbs outward, then sway lets them trail. */
export function thrown(c,{who='Frodo',t=0,u=1,sway=0,nib=1,mood='shocked',skin='#eed3b2',coat='#5a3f38',vest='#8d3b33',cloak='#666f61',hose='#5f4a38',reach=[250,-250],tilt=-.2,far=[206,196]}={}) {
  const F=figure(c,(x,y)=>[x,y],nib),part=(q,col,w=12)=>{const d=closed(soft([...q,q[0]]));F.line(d,w,INK);F.fill(d,col);return d;},z=(i,k)=>k*sway*Math.sin(t*9+i*1.7);
  c.save();c.translate(0,-10);c.rotate(tilt);c.scale(.8,.72);c.translate(0,10);
  const ck=part([[-60,-250],[-150+z(1,20),-330],[-262+z(2,30),-300],[-214,-226],[-286+z(3,30),-150],[-190,-120],[-170+z(4,24),-20],[-70,-40],[40,-60],[70,-230]],cloak,11);F.inside(ck,()=>{for(const [q,w] of [[[[-70,-220],[-160,-240],[-240,-280]],6],[[[-70,-160],[-160,-160],[-250,-150]],5],[[[-60,-90],[-110,-60],[-150,-30]],5]]) F.ink(q,w,INK,{dry:.5});});
  const arm=(s0,e,w,shape,up)=>{const big=mix(2.7,1.75,u),cf=mix(33,25,u);const an=Math.atan2(w[1]-e[1],w[0]-e[0]);hand(F,w[0],w[1],an,shape,{skin,s:big,up});F.limbs([[[...s0,40],[mix(s0[0],e[0],.5),mix(s0[1],e[1],.5),38],[...e,33],[mix(e[0],w[0],.95),mix(e[1],w[1],.95),cf]]],coat,6);const l=Math.hypot(w[0]-e[0],w[1]-e[1]),n=[-(w[1]-e[1])/l,(w[0]-e[0])/l],p=[mix(e[0],w[0],.95),mix(e[1],w[1],.95)];F.ink([[p[0]+n[0]*(cf+2),p[1]+n[1]*(cf+2)],p,[p[0]-n[0]*(cf+2),p[1]-n[1]*(cf+2)]],6,INK,{dry:.1});};
  arm([-70,-262],[mix(-176,-196,u)+z(5,16),mix(-206,-318,u)],[mix(-214,-300,u)+z(6,30),mix(-306,-398,u)+z(7,24)],'palm',-1);
  arm([72,-256],[mix(182,mix(72,reach[0],.55),u),mix(-204,mix(-256,reach[1],.42)-40,u)],[mix(216,reach[0],u)+z(8,14),mix(-318,reach[1],u)+z(9,18)],'palm',1);
  F.limbs([[[8,-262,30],[14,-318,27],[16,-352,25]]],skin,5);hobbitHead(figure(c,(x,y)=>[x,y],nib*.8),who,{x:4,y:-398,s:1.7,a:mix(.16,-.5,u)+.1*sway*Math.sin(t*7),mood,t,flip:1});
  c.restore();
  // Seat and thighs tuck under the hem of the coat; shins and soles come last, nearest to us
  const L=[[[34,-34],[mix(80,far[0]*.62,u)+z(10,14),mix(120,far[1]*.44,u)],[mix(110,far[0],u)+z(11,24),mix(250,far[1],u)],.34,-1,1.12],[[-34,-32],[-84+z(12,12),130],[-112+z(13,20),300+z(14,18)],-.2,1,1.4]],thigh=(h,k)=>[[...h,52],[mix(h[0],k[0],.5),mix(h[1],k[1],.5),58],[...k,62]];
  F.limbs(L.map(([h,k])=>thigh(h,k)),hose,7);F.fill(closed(soft([[-62,-50],[0,-60],[62,-50],[56,16],[0,40],[-56,16],[-62,-50]])),hose);
  c.save();c.translate(0,-10);c.rotate(tilt);c.scale(.8,.72);c.translate(0,10);
  const b=part([[-100,-6],[-90,-130],[-98,-236],[-60,-286],[10,-300],[78,-284],[104,-232],[94,-130],[104,-10],[50,26],[2,10],[-48,28],[-100,-6]],coat);F.inside(b,()=>{F.fill(closed(soft([[-22,-300],[-30,-160],[-26,20],[34,20],[38,-160],[34,-300],[-22,-300]])),vest);for(let i=0;i<5;i++){const p=new Path2D();p.arc(6,-240+i*48,7,0,7);F.line(p,4,INK);F.fill(p,'#d8b45a');}for(const [q,w] of [[[[-60,-230],[-54,-130],[-60,-30]],6],[[[70,-220],[60,-120],[62,-30]],6]]) F.ink(q,w,INK,{dry:.4});});
  // Each sleeve runs into the coat with no edge between them
  for(const [q,w] of [[[[-52,-250],[-84,-256],[mix(-94,-126,u),mix(-222,-280,u)]],33],[[[56,-248],[84,-250],[mix(118,118,u),mix(-236,-246,u)]],33]]) F.fill(bough(soft(q.map(v=>[...v,w]))),coat);
  c.restore();
  for(const [h,k,f,a,side,s] of L){F.limbs([[[...k,46],[mix(k[0],f[0],.5),mix(k[1],f[1],.5),43],[...f,44]]],skin,6);F.limbs([[[mix(h[0],k[0],.8),mix(h[1],k[1],.8),59],[...k,62],[mix(k[0],f[0],.42),mix(k[1],f[1],.42),60]]],hose,7);F.fill(bough([[mix(h[0],k[0],.45),mix(h[1],k[1],.45),54],[...k,58]]),hose);sole(c,f[0]-64*s*Math.sin(a),f[1]+64*s*Math.cos(a),a,{s,side,curl:.35+.35*sway*Math.sin(t*8+side),nib});}
}
