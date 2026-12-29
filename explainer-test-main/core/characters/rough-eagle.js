/* The great Eagles in the "rough brush" style, for scenes drawn by hand. An Eagle is built from parts that bend anywhere: a feathered
 * body along any curve, wings whose feathers fan from the bones, a head, a tail and gripping feet. Facing right. Colours and shapes are ours. */
import {INK,noise,closed,tools,bough,supple,rnd,mix} from '../runtime/rough-brush.js';
import {along} from './rough-dragon.js';
import {noteFace,noteLimbs} from '../runtime/figure-log.js';
const soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;},clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
/** live is daylight; far is the wing or leg on the other side; ember is lit by fire from below. */
export const EAGLE={
  live:{back:'#8a5a34',deep:'#4b2f20',lit:'#d9a45c',quill:'#5d3c28',tip:'#2c2023',bar:'#a9794a',ruff:'#c98f4a',gold:'#eec27a',beak:'#e0a83c',hook:'#3a3034',foot:'#e3b24a',scale:'#9a6a24',claw:'#231d22',eye:'#ffcf3e',edge:INK},
  far:{back:'#6a4530',deep:'#382420',lit:'#a67a48',quill:'#463022',tip:'#231a1e',bar:'#7d5a3a',ruff:'#a0703e',gold:'#c09a60',beak:'#b98a34',hook:'#2c2428',foot:'#b98d3c',scale:'#7a5420',claw:'#1c171b',eye:'#ffcf3e',edge:INK},
  ember:{back:'#8f5230',deep:'#46271f',lit:'#ffb45e',quill:'#5e3826',tip:'#2a1b20',bar:'#c07a42',ruff:'#d98f45',gold:'#ffd08a',beak:'#f0ac3c',hook:'#3a2c30',foot:'#f2b84a',scale:'#a8661f',claw:'#20181d',eye:'#ffdf60',edge:INK},
};
/** One feather from x,y along a: l long, w half wide. bend curves its end. */
export function plume(T,x,y,a,l,w,{col,tip,bar,edge=INK,bend=0,line=5,split=0,k=0}) {
  const e=a+bend,cx=Math.cos(a),cy=Math.sin(a),X=u=>x+cx*l*u*(1-u*.5)+Math.cos(e)*l*u*u*.5,Y=u=>y+cy*l*u*(1-u*.5)+Math.sin(e)*l*u*u*.5,q=[];
  const W=[[0,.5],[.2,.8],[.45,1],[.7,.96],[.87,.72],[.96,.42],[1,.12]];for(const [u,v] of W) q.push([X(u),Y(u),w*v*(1+.06*noise(u*5,k))]);
  const d=bough(supple(q));T.line(d,line,edge);T.fill(d,col);
  T.inside(d,()=>{if(tip) T.fill(bough([[X(.68),Y(.68),w*1.4],[X(.86),Y(.86),w*1.5],[X(1.1),Y(1.1),w*1.5]]),tip);if(bar) for(const u of [.34,.55]) T.ink([[X(u)-cy*w,Y(u)+cx*w],[X(u+.05),Y(u+.05)],[X(u)+cy*w,Y(u)-cx*w]],w*.3,bar,{dry:.5,k});
    if(split) T.ink([[X(split),Y(split)],[X(split-.05)-cy*w*.6,Y(split-.05)+cx*w*.6],[X(split-.09)-cy*w*1.2,Y(split-.09)+cx*w*1.2]],3,edge,{dry:0});});
  T.ink([[X(.06),Y(.06)],[X(.5),Y(.5)],[X(.93),Y(.93)]],2.6,edge,{dry:.2,k});
}
/** One feather come loose: a bare curved quill, a vane wider on one side, split edges and a pointed tip. x,y is its middle. */
export function looseFeather(T,x,y,a,l,{col='live',k=0}={}) {
  const D=EAGLE[col],ca=Math.cos(a),sa=Math.sin(a),B=u=>.1*l*Math.sin(Math.PI*u)*(k%2?1:-1),Z=(u,v)=>[x+(u-.5)*l*ca-(v+B(u))*sa,y+(u-.5)*l*sa+(v+B(u))*ca],w=l*.13,g=.42+.2*rnd(k+3),h=.5+.25*rnd(k+6);
  const d=closed([Z(.2,0),Z(.27,-w*.7),Z(g,-w),Z(g+.015,-w*.35),Z(g+.05,-w),Z(.8,-w*.72),Z(1.03,0),Z(.86,w*.6),Z(h+.05,w*.72),Z(h+.01,w*.2),Z(h-.03,w*.7),Z(.32,w*.62),Z(.2,0)]);T.line(d,6,D.edge??INK);T.ink([Z(-.02,0),Z(.1,0),Z(.24,0)],8,INK,{dry:0});T.fill(d,[D.ruff,D.back,D.gold][k%3]);
  T.inside(d,()=>{T.fill(closed([Z(.78,-w*1.2),Z(1.1,-w),Z(1.1,w),Z(.82,w*1.2),Z(.86,0),Z(.78,-w*1.2)]),D.tip);for(let i=0;i<7;i++){const u=.3+.09*i;T.ink([Z(u,0),Z(u+.04,-w*.5),Z(u+.1,-w)],2,D.bar,{dry:.3,k:i});T.ink([Z(u,0),Z(u+.04,w*.4),Z(u+.1,w*.8)],2,D.bar,{dry:.3,k:i+9});}});T.ink([Z(-.02,0),Z(.45,0),Z(.94,0)],3,'#f1dfb4',{dry:0});
}
/** A wing: bones root, elbow, wrist; the long feathers fan from angle lead (the front one) to trail (the ones by the body).
 * len is the longest feather. drag bends every tip, as the air does. Draw the far one with col 'far', before the body. */
export function eagleWing(T,{root,elbow,wrist,lead,trail,len=430},{col='live',w=34,drag=0,seed=1,melt=true}={}) {
  noteLimbs(T.c,[[root,elbow,wrist]]);const D=EAGLE[col],bone=u=>u<1?[mix(root[0],elbow[0],u),mix(root[1],elbow[1],u)]:[mix(elbow[0],wrist[0],u-1),mix(elbow[1],wrist[1],u-1)];
  const turn=((trail-lead+Math.PI*3)%(Math.PI*2))-Math.PI,A=v=>lead+turn*v,N=19,list=[];
  // From the body outwards, so that each long feather lies over the one before it
  for(let i=N;i>=0;i--){const v=i/N,p=i<9,P=p?[wrist[0]+(elbow[0]-wrist[0])*.03*i,wrist[1]+(elbow[1]-wrist[1])*.03*i]:bone(1.78-(i-9)/10*1.6),l=len*(p?[.84,.97,1,.97,.92,.86,.8,.74,.7][i]:mix(.66,.5,(i-9)/10))*(1+.05*noise(i*1.7,seed));list.push([P,A(v**(p?1.0:.92))+.035*noise(i*2.3,seed+4),l,p]);}
  list.forEach(([P,a,l,p],i)=>plume(T,...P,a,l,(p?.066:.085)*len*(1+.12*noise(i,seed+2)),{col:p?D.quill:i%2?D.back:D.quill,tip:D.tip,bar:p?null:D.bar,edge:D.edge,bend:drag*(p?1:.5)+.03*noise(i,seed+7),line:6,split:rnd(i+seed)>.72?.7+.15*rnd(i):0,k:i+seed}));
  // Two rows of short feathers over their roots
  for(const [n,k,wd,c1,c2,a0] of [[15,.4,.062,D.back,D.bar,0],[14,.24,.052,D.bar,D.ruff,.04]]) for(let i=n;i>=0;i--){const v=i/n,P=bone(1.98-v*1.85);plume(T,...P,A(.06+.9*v)+a0+.07*noise(i*1.3,seed+k*9),len*k*(1+.12*noise(i,seed+k)),len*wd,{col:i%2?c1:c2,edge:D.edge,bend:drag*.4,line:5,k:i+seed+40});}
  const q=soft([[...root,w*1.35],[...bone(.5),w*1.12],[...elbow,w*.92],[...bone(1.5),w*.8],[...wrist,w*.62],[wrist[0]+Math.cos(lead)*w*1.6,wrist[1]+Math.sin(lead)*w*1.6,w*.24]]),d=bough(q);
  T.line(d,11,D.edge);T.fill(d,D.bar);if(melt) T.fill(disc(...root,w*1.35+5),D.bar);
  // Small feathers lie over the arm like tiles, and longer ones run from the back over the shoulder, so that it has no end
  for(let r=2;r>=0;r--) for(let i=0;i<16;i++){const v=i/15,P=bone(1.97-1.75*v),e=A(.04+.8*v),f=(r-.75)*w*.62;plume(T,P[0]+Math.cos(e)*f,P[1]+Math.sin(e)*f,e+.12*noise(i*1.9,seed+r),w*(1.35+.35*rnd(i+r*3)),w*.36,{col:[D.ruff,D.bar,D.back,D.ruff,D.gold][Math.floor(rnd(i*2.3+r*7+seed)*5)],edge:D.edge,line:4,k:i+r*20});}
  if(melt) for(let i=0;i<13;i++){const v=i/12,e=Math.PI+.5-.9*v;plume(T,root[0]+w*(1.25-.5*Math.abs(v-.5))-(i%2)*w*.7,root[1]+(v-.5)*w*3.1,e+.1*noise(i,seed+3),w*(2.7+.7*rnd(i+seed)),w*.46,{col:[D.back,D.ruff,D.bar][i%3],edge:D.edge,line:5,k:i+seed+90});}
}
/** The tail, spread from x,y along a. */
export function eagleTail(T,x,y,a,{len=300,spread=.8,col='live',drag=0,seed=1}={}) {const D=EAGLE[col],n=8,o=[...Array(n)].map((_,i)=>i).sort((p,q)=>Math.abs(q-3.6)-Math.abs(p-3.6));for(const i of o){const v=i/(n-1)-.5;plume(T,x+Math.cos(a+1.57)*v*34,y+Math.sin(a+1.57)*v*34,a+v*spread+.03*noise(i*2,seed),len*(1-.25*v*v+.05*noise(i,seed)),len*.105,{col:i%2?D.back:D.quill,tip:D.tip,bar:D.bar,edge:D.edge,bend:drag,line:6,k:i+seed});}
  for(let i=0;i<7;i++){const v=i/6-.5;plume(T,x-Math.cos(a)*30+Math.cos(a+1.57)*v*60,y-Math.sin(a)*30+Math.sin(a+1.57)*v*60,a+v*spread*.8,len*.4,len*.075,{col:i%2?D.bar:D.ruff,edge:D.edge,line:5,k:i});}}
/** Feathers all over a body or neck along q, points [x,y,half width] from tail to head. */
export function eagleBody(T,q,{side=1,col='live',seed=1,w=7,pale=.35}={}) {
  noteLimbs(T.c,[q]);const D=EAGLE[col],R=along(q,side),{at,len,width,p}=R,b=bough(p),ends=[p[0],p.at(-1)].filter(z=>z[2]>14);T.line(b,w*2,D.edge);for(const [x,y,r] of ends) T.fill(disc(x,y,r+w),D.edge);T.fill(b,D.back);for(const [x,y,r] of ends) T.fill(disc(x,y,r),D.back);
  T.inside(b,()=>{const xs=p.map(z=>z[0]),ys=p.map(z=>z[1]),x0=Math.min(...xs)-160,y0=Math.min(...ys)-160;const a=[],e=[];for(let i=0;i<=22;i++){a.push(at(i/22,pale+.07*noise(i*.9,seed)));e.unshift(at(i/22,1.2));}T.fill(closed([...a,...e]),D.bar);T.stain(x0,y0,Math.max(...xs)-x0+160,Math.max(...ys)-y0+160,.8);
    // Overlapping feathers in rows, tail first, each a scallop open towards the tail
    const m=Math.round(len/34);for(let i=0;i<m;i++) for(let j=0;j<7;j++){const u=(i+.5*(j%2)+.3*rnd(i*7+j+seed))/m,v=-.92+1.84*j/6+.1*noise(i+j*3,seed),k=(24+12*rnd(i+j*5))/len,c=v<-.45?(rnd(i*3+j)>.5?D.lit:D.ruff):(i+j)%3?D.deep:D.gold;T.ink([at(clamp(u+k),v-.13),at(clamp(u-k*.5),v-.09),at(clamp(u-k),v),at(clamp(u-k*.5),v+.1),at(clamp(u+k),v+.14)],2.6+2.6*rnd(i+j),c,{dry:.25,k:i+j});}});
  return R;
}
/** Loose feathers standing up along the points q, all pointing along a: a ruff, the breeches, or the mantle a rider sinks into. */
export function eagleRuff(T,q,a,{len=90,w=17,col='live',drag=0,t=0,seed=1,fan=0}={}) {const D=EAGLE[col],n=q.length;q.forEach(([x,y],i)=>plume(T,x,y,a+fan*(i/(n-1||1)-.5)+.16*noise(i*1.7,seed)+.05*Math.sin(t*9+i),len*(.8+.4*rnd(i+seed)),w*(.85+.3*rnd(i+seed+3)),{col:[D.ruff,D.back,D.gold,D.bar][Math.floor(rnd(i*3+seed)*4)],edge:D.edge,bend:drag,line:5,k:i+seed}));}
/** The head, facing right: x,y is where the neck joins at the back of the skull, about 260 long before s. open 0-1 parts the beak. */
export function eagleHead(c,{x,y,s=1,a=0,flip=1,open=0,t=0,look=0,col='live',nib=1,lid=.1,wind=1}={}) {
  const D=EAGLE[col],T=tools(c,nib),{fill,line,ink,inside}=T,E=D.edge,g=.5*open,cg=Math.cos(g),sg=Math.sin(g),J=(u,v)=>[96+(u-96)*cg-(v-26)*sg,26+(u-96)*sg+(v-26)*cg];
  c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);const done=noteFace(c,'the Eagle',[60,-40,190,30],[[x,y],[s,a*100],[open*60,0]]);
  // The hackles behind, blown back
  for(let r=0;r<2;r++) for(let i=0;i<9;i++){const v=i/8,e=Math.PI+.34-.68*v+.14*noise(i,3+r)+.05*wind*Math.sin(t*10+i*1.4);plume(T,-4+r*24-8*Math.sin(v*3.1),-62+126*v,e,104-20*r+34*rnd(i+4+r),18,{col:i%3?D.ruff:D.gold,edge:E,line:6,k:i});}
  // Lower beak, then the tongue, then the skull
  const low=closed([...soft([J(92,24),J(130,30),J(172,34),J(204,40)]),...soft([J(204,40),J(196,56),J(150,62),J(104,58),J(74,46)])]);
  if(open>.03){const m=closed([...soft([[88,20],[140,20],[210,26]]),...soft([J(200,44),J(150,46),J(80,46)])]);line(m,8,E);fill(m,'#6b2320');const g2=soft([[...J(100,36),9],[...J(140,30),9],[...J(178,30+4*Math.sin(t*12)),3]]);line(bough(g2),5,E);fill(bough(g2),'#cf6a52');}
  line(low,10,E);fill(low,D.beak);inside(low,()=>ink([J(100,52),J(150,56),J(192,50)],5,D.scale,{dry:.3}));
  const skull=closed(soft([[-30,60],[-46,10],[-34,-44],[10,-76],[62,-80],[106,-62],[126,-36],[130,0],[112,30],[74,50],[30,72],[-30,60]]));line(skull,13,E);fill(skull,D.ruff);
  inside(skull,()=>{T.stain(-200,-200,500,500,.8);for(let i=0;i<74;i++){const u=-44+160*rnd(i+1),v=-78+150*rnd(i+17),h=8+8*rnd(i+4);ink([[u+h,v-h*.55],[u-h*.4,v],[u+h,v+h*.5]],2.2+2.2*rnd(i+5),v<-34?D.gold:i%3?D.deep:D.gold,{dry:.15});}ink([[66,46],[84,32],[96,10]],5,D.deep,{dry:.3});});
  // Upper beak: a skin at the root, then the hook
  const top=closed([...soft([[100,-46],[138,-54],[184,-42],[222,-8],[230,36],[222,62]]),...soft([[222,62],[208,40],[196,28],[150,24],[84,30]]),...soft([[84,30],[92,-6],[100,-46]])]);line(top,12,E);fill(top,D.beak);
  inside(top,()=>{fill(closed(soft([[196,-60],[190,-14],[204,16],[196,40],[260,80],[260,-60],[196,-60]])),D.hook);fill(closed(soft([[80,-60],[122,-54],[128,-14],[116,30],[70,40],[80,-60]])),D.gold);ink([[130,-44],[170,-36],[198,-18]],7,'#fff0b8',{dry:.6});ink([[90,22],[150,16],[200,24]],4,D.scale,{dry:.2});});
  ink([[84,30],[150,24],[196,28],[208,40],[222,62]],6,E,{dry:0});const no=disc(116,-16,8,5,-.5);fill(no,E);
  // Eye under a hard brow
  const h=15*(1-lid),ey=closed(soft([[34,-26],[50,-28-h],[76,-24-h*.7],[90,-14],[72,-10+h*.3],[48,-14+h*.3],[34,-26]]));line(ey,8,E);fill(ey,D.eye);inside(ey,()=>{fill(disc(68+look*7,-24,9,11),E);fill(disc(71+look*7,-29,3.4),'#fffbe6');});
  const br=closed(soft([[14,-44],[44,-58],[86,-46],[112,-22],[98,-20],[72,-34],[40,-40],[14,-44]]));line(br,7,E);fill(br,D.gold);ink([[28,-46],[60,-48],[96,-28]],3.2,D.deep,{dry:.2});
  done();c.restore();
}
/** A foot with its feathered leg: hip, ankle, and the toes along a. grip 0 spreads them wide, 1 shuts them. half 'back' draws only what goes behind
 * something held, 'front' only what goes before it. */
export function eagleFoot(T,{hip,knee,ankle,a=1.57},{col='live',size=1,grip=0,seed=1,half='all',up=1,breech=1,w=58}={}) {
  const D=EAGLE[col],{fill,line,ink,inside}=T,ca=Math.cos(a),sa=Math.sin(a),Z=(u,v)=>[ankle[0]+(u*ca-v*up*sa)*size,ankle[1]+(u*sa+v*up*ca)*size];
  const toe=(v0,dir,l,curl,r=17)=>{const q=[[...Z(2,v0),r*size]];let e=a+up*dir,[x,y]=Z(2,v0);for(const k of [.38,.34,.3]){x+=Math.cos(e)*l*k*size;y+=Math.sin(e)*l*k*size;q.push([x,y,r*size*(1-.1*q.length)]);e+=up*curl;}const p=soft(q),b=bough(p),z=q.at(-1),cl=(u,s2)=>[z[0]+(u*Math.cos(e)-s2*up*Math.sin(e))*size,z[1]+(u*Math.sin(e)+s2*up*Math.cos(e))*size],m=Math.sign(curl||1),talon=closed(soft([cl(-6,-15*m),cl(28,-15*m),cl(58,2*m),cl(72,34*m),cl(46,20*m),cl(16,14*m),cl(-6,14*m),cl(-6,-15*m)]));
    line(talon,7,D.edge);fill(talon,D.claw);line(b,11,D.edge);fill(disc(z[0],z[1],z[2]+5.5),D.edge);fill(b,D.foot);fill(disc(z[0],z[1],z[2]),D.foot);T.ink([cl(4,-8*m),cl(28,-7*m),cl(50,6*m)],3.4*size,'#8f8a90',{dry:.3});
    inside(b,()=>{for(let i=2;i<p.length-1;i+=2){const [X,Y,R]=p[i],[X2,Y2]=p[i+1],l2=Math.hypot(X2-X,Y2-Y)||1,n=[-(Y2-Y)/l2,(X2-X)/l2];ink([[X-n[0]*R,Y-n[1]*R],[X+(X2-X)*.5,Y+(Y2-Y)*.5],[X+n[0]*R,Y+n[1]*R]],3*size,D.scale,{dry:.1});}});};
  // The hind toe closes from behind, the three front ones over the top
  const g=grip;if(half!=='front'){toe(-10,mix(-2.3,-.95,g),104,mix(.25,.95,g),19);}
  if(half!=='back'){
    noteLimbs(T.c,[[hip,knee,ankle]]);
    for(const [v,d,l,k] of [[16,mix(.9,.62,g),108,.94],[0,mix(.32,.34,g),128,1],[-12,mix(-.3,.02,g),116,1.05]]) toe(v,d,l,mix(-.12,-.85*k,g),17);
    const s=soft([[...knee,w*.62],[mix(knee[0],ankle[0],.5),mix(knee[1],ankle[1],.5),24*size],[...ankle,23*size],[...Z(12,0),20*size]]),b=bough(s);line(b,12,D.edge);fill(b,D.foot);fill(disc(...Z(6,0),24*size),D.foot);inside(b,()=>{for(let i=3;i<s.length;i+=2){const [X,Y,R]=s[i];ink([Z(0,0).map((_,j)=>[X-R,Y-3][j]),[X,Y+5],[X+R,Y-3]],3*size,D.scale,{dry:.1});}});
    if(breech){const q=soft([[...hip,w*1.25],[mix(hip[0],knee[0],.5),mix(hip[1],knee[1],.5),w*1.1],[...knee,w*.72]]),d=bough(q);fill(d,D.back);const l=Math.hypot(knee[0]-hip[0],knee[1]-hip[1])||1,e=Math.atan2(knee[1]-hip[1],knee[0]-hip[0]),n=[-(knee[1]-hip[1])/l,(knee[0]-hip[0])/l];
      // One ragged cuff, narrowing to the bare leg, with no feather outlined on its own
      const C=(u,v)=>{const R=w*mix(1.0,.56,clamp((u-.45)/.75));return [mix(hip[0],knee[0],u)+n[0]*v*R,mix(hip[1],knee[1],u)+n[1]*v*R];},cuff=closed([C(.4,-1),C(.72,-1.02),C(1,-.98),C(1.2,-.92),C(1.13,-.62),C(1.29,-.42),C(1.19,-.16),C(1.36,.06),C(1.2,.3),C(1.27,.56),C(1.12,.72),C(1.17,.96),C(.95,1.02),C(.7,1),C(.4,1)]);line(cuff,12,D.edge);fill(cuff,D.back);
      inside(cuff,()=>{for(let i=0;i<34;i++){const u=.45+.75*rnd(i+seed+31),v=(rnd(i+seed+37)-.5)*1.8,h=.13+.08*rnd(i);ink([C(u,v),C(u+h*.5,v+.04*noise(i,3)),C(u+h,v*.94)],3+3*rnd(i+2),[D.gold,D.deep,D.ruff,D.deep][i%4],{dry:.3,k:i});}});
      const thigh=bough(soft([[...hip,w*1.25],[mix(hip[0],knee[0],.34),mix(hip[1],knee[1],.34),w*1.12],[mix(hip[0],knee[0],.6),mix(hip[1],knee[1],.6),w*.9]]));fill(disc(...hip,w*1.25),D.back);fill(thigh,D.back);
      // Its sides start as thin strokes under the belly feathers, so no outline cuts it off from the body
      for(const v of [-1,1]) ink([.4,.48,.57,.66].map((u,i)=>{const R=mix(w*1.2,w*.94,u/.66);return [mix(hip[0],knee[0],u)+n[0]*v*R,mix(hip[1],knee[1],u)+n[1]*v*R];}),9,D.edge,{dry:0});
      const feather=(n,o)=>{for(let i=0;i<n;i++){const v=mix(-.5,.62,rnd(i+seed+o)),x=mix(hip[0],knee[0],v)+n0*(rnd(i+5+o)-.5)*2.4*w,y=mix(hip[1],knee[1],v)+n1*(rnd(i+5+o)-.5)*2.4*w,h=w*(.2+.1*rnd(i));ink([[x-Math.cos(e-.6)*h,y-Math.sin(e-.6)*h],[x,y],[x-Math.cos(e+.6)*h,y-Math.sin(e+.6)*h]],w*.05+2*rnd(i+2),i%3===0?D.gold:i%3?D.deep:D.lit,{dry:.15,k:i});}},[n0,n1]=n;inside(disc(...hip,w*1.25),()=>feather(60,0));inside(thigh,()=>feather(70,9));}
  }
}
const lerp2=(a,b,v)=>[mix(a[0],b[0],v),mix(a[1],b[1],v)];
/** Where a flapping wing's bones are. f runs 1 (top of the beat) to -1 (bottom); fold 0-1 sweeps it back for a dive. */
export function wingBeat(f,{fold=0,size=1}={}) {
  // Three drawings to a beat: low, level (short, because it points at us and back) and high
  const K=[{E:[-40,170],W:[90,320],lead:1.12,trail:2.85,l:500},{E:[-120,24],W:[-40,-60],lead:2.86,trail:3.42,l:470},{E:[-86,-190],W:[30,-400],lead:-1.18+6.2832,trail:-2.75+6.2832,l:520}],u=clamp(f+1,0,2),i=u<1?0:1,v=u-i,p=K[i],q=K[i+1],lead=mix(p.lead,q.lead,v),trail=mix(p.trail,q.trail,v),E=lerp2(p.E,q.E,v),W=lerp2(p.W,q.W,v),L=mix(p.l,q.l,v);
  const F={E:[-150,-120],W:[-30,-250],lead:-2.62,trail:-3.0},k=fold,ease=(a,b)=>a+((b-a+Math.PI*3)%(Math.PI*2)-Math.PI)*k;
  return {elbow:lerp2(E,F.E,k).map(v=>v*size),wrist:lerp2(W,F.W,k).map(v=>v*size),lead:ease(lead,F.lead),trail:ease(trail,F.trail),len:mix(L,540,k)*size};
}
/** A whole Eagle in flight from the side, its shoulder at 0,0, about 1300 from beak to tail. f is the beat of the near wing, f2 of the far one.
 * rider(c) draws whoever sits at its neck, before the feathers they sink into; carry replaces the tucked feet. */
export function eagle(c,{t=0,f=.6,f2=f,fold=0,col='live',nib=1,open=0,look=0,neck=0,drag=0,rider,feet='tuck',tail=0,near=true,tight=1}={}) {
  const T=tools(c,nib),far=col==='live'?'far':col,wing=(v,x,y,cl,s)=>{const b=wingBeat(v,{fold});const P=([a,q])=>[x+a*s,y+q*s];return ()=>eagleWing(T,{root:[x,y],elbow:P(b.elbow),wrist:P(b.wrist),lead:b.lead,trail:b.trail,len:b.len*s},{col:cl,drag,seed:s*7,w:36*s});};
  wing(f2,86,-34,'far',.94)();void far;
  eagleTail(T,-470,36,Math.PI+.02+tail,{col,len:330,spread:mix(.75,.36,fold),drag:-drag*.4});
  if(feet==='tuck') for(const [x,cl,s] of [[-196,'far',.8],[-236,col,.9]]) eagleFoot(T,{hip:[x+20,84],knee:[x-60,136],ankle:[x-160,146],a:Math.PI-.1},{col:cl,size:.62*s,grip:.75,up:-1,w:50,seed:x});
  const hx=330+20*Math.cos(neck),hy=-96+250*neck;
  eagleBody(T,[[-520,34,26],[-380,34,74],[-190,26,122],[20,2,136],[170,-34,106],[mix(200,hx,.62),mix(-40,hy,.62)+6,78],[hx,hy,64]],{col});
  rider?.(c);
  if(rider) eagleRuff(T,[[214,-94],[186,-76],[152,-70],[118,-76],[84,-88],[52,-98]],Math.PI-.5,{len:104,w:20,col,t,seed:3});
  if(near) wing(f,-6,-26,col,1.04)();
  eagleHead(c,{x:hx,y:hy,a:neck*.75+.02,open,look,t,col,nib});
}
