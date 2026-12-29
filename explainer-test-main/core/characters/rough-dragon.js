/* Dragons in the "rough brush" style, for scenes drawn by hand. A dragon is built from parts that bend anywhere: a trunk (neck, body
 * or tail) along any curve, wings, clawed legs and a head with a working jaw. From The Hobbit: Smaug is red-golden, with wings like
 * a bat's, a long pale belly crusted with gems and gold from lying on his hoard, and one bare patch in the hollow of his left breast.
 * The shape of his head, his horns and his spines are ours. */
import {INK,noise,slip,closed,tools,bough,supple,rnd,mix} from '../runtime/rough-brush.js';
import {noteFace,noteLimbs} from '../runtime/figure-log.js';
const soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
/** live is how he looks; cold is the same dragon with his fire out, under water or by moonlight; dark is him against a light. */
export const DRAGON={
  live:{skin:'#9c3024',deep:'#5c181d',lit:'#e58a3e',belly:'#dcb067',plate:'#8a5a2c',web:'#7c2a26',vein:'#c65a32',horn:'#d8c194',bone:'#ece0bd',eye:'#ffc23a',glow:'#ff8a20',mouth:'#5b1518',tongue:'#c4503c',edge:INK},
  cold:{skin:'#5b4148',deep:'#33262f',lit:'#8f8284',belly:'#9a9384',plate:'#4b444a',web:'#3f2f39',vein:'#6d5a62',horn:'#a9a596',bone:'#c9c8b6',eye:'#d8c98a',glow:'#8f9a88',mouth:'#251820',tongue:'#6b4a50',edge:'#14121a'},
  dark:{skin:'#5e1f1f',deep:'#33141a',lit:'#c65a2c',belly:'#9c6a3a',plate:'#4b2a1e',web:'#471a1e',vein:'#8a3524',horn:'#a68a62',bone:'#e2cfa4',eye:'#ffc23a',glow:'#ff8a20',mouth:'#3a0f14',tongue:'#a33f30',edge:'#120d12'},
  // The bare hide of a Ringwraith's winged beast: see rough-wraith.js
  fell:{skin:'#4c4650',deep:'#27232d',lit:'#8d8490',belly:'#85747a',plate:'#5a4a52',web:'#3b3039',vein:'#6f5660',horn:'#a59a8a',bone:'#cfc3a8',eye:'#e8d27a',glow:'#c9b050',mouth:'#4a1c22',tongue:'#9a4a4a',edge:'#131016'},
};
/** Points along a curve with the way each one faces: at(u,v) is u of the way along and v half-widths out, + towards the belly. */
export function along(q,side=1) {
  const p=soft(q),n=p.length-1,f=p.map(([x,y,w],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return {x,y,w,u:[(b[0]-a[0])/l,(b[1]-a[1])/l]};});
  const at=(u,v,o=0)=>{const i=Math.max(0,Math.min(n-1e-6,u*n)),j=Math.floor(i),k=i-j,a=f[j],b=f[j+1],w=mix(a.w,b.w,k)*v+o,ux=mix(a.u[0],b.u[0],k),uy=mix(a.u[1],b.u[1],k);return [mix(a.x,b.x,k)-uy*side*w,mix(a.y,b.y,k)+ux*side*w];};
  let len=0;for(let i=1;i<=n;i++) len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  return {p,at,len,width:u=>{const i=Math.min(n-1e-6,u*n),j=Math.floor(i);return mix(p[j][2],p[j+1][2],i-j);},dir:u=>{const e=f[Math.round(u*n)].u;return Math.atan2(e[1],e[0]);}};
}
/** A neck, body or tail along q, a list of [x,y,half width] running from the head end. side 1 or -1 picks where the belly lies.
 * from and to limit the belly plates, and taper (.1, say) narrows them away at both ends; gems puts his hoard on them. Returns along(q), to hang the other parts on. */
export function dragonTrunk(T,q,{side=1,col='live',belly=.36,spikes=1,gems=0,seed=1,from=0,to=1,scales=1,w=7,caps=true,taper=0}={}) {
  noteLimbs(T.c,[q]);const D=DRAGON[col],R=along(q,side),{at,len,width,p}=R,{fill,line,ink,inside}=T;
  if(spikes){const n=Math.max(4,Math.round(len/62));for(let i=1;i<n;i++){const u=(i+.3*(rnd(i+seed)-.5))/n,h=spikes*(.42+.3*rnd(i*3+seed))*Math.min(96,18+width(u)),d=len>0?Math.min(.05,h*.42/len):0,s=closed([at(u-d,-.86),at(Math.min(1,u+d*1.5),-1,-h),at(Math.min(1,u+d),-.86)]);line(s,w*.9,D.edge);fill(s,i%2?D.horn:D.deep);}}
  const body=bough(p),ends=caps?[p[0],p.at(-1)].filter(z=>z[2]>16):[];
  line(body,w*2,D.edge);for(const [x,y,r] of ends) fill(disc(x,y,r+w),D.edge);fill(body,D.skin);for(const [x,y,r] of ends) fill(disc(x,y,r),D.skin);
  inside(body,()=>{
    const xs=p.map(z=>z[0]),ys=p.map(z=>z[1]),x0=Math.min(...xs)-200,y0=Math.min(...ys)-200;
    const be=u=>taper?mix(1.02,belly,Math.sin(Math.PI/2*Math.max(0,Math.min(1,(u-from)/taper,(to-u)/taper)))):belly;if(belly<1){const a=[],b=[];for(let i=0;i<=26;i++){const u=mix(from,to,i/26);a.push(at(u,be(u)+.05*noise(i*.8,seed)));b.unshift(at(u,1.15));}
      fill(closed([...a,...b]),D.belly);const n=Math.round(len*(to-from)/34);for(let i=0;i<=n;i++){const u=mix(from,to,i/n),z=.012*noise(i,seed);ink([at(u+z,be(u)),at(Math.min(1,u+16/len),mix(be(u),1,.5)),at(u+z,1.05)],4.4,D.plate,{dry:.15});}
      ink(a,6,D.deep,{dry:.25});
      if(gems) for(let i=0;i<gems;i++){const u=mix(from+.04,to-.04,rnd(i+seed*3)),[x,y]=at(u,mix(be(u)+.12,.92,rnd(i+seed+7))),r=4+6*rnd(i+2),g=closed([[x-r,y],[x-r*.2,y-r],[x+r,y-r*.2],[x+r*.3,y+r]]);line(g,2.6,D.edge);fill(g,['#f3d671','#cfe6df','#c8403a','#f3d671','#5fa08a'][i%5]);}}
    T.stain(x0,y0,Math.max(...xs)-x0+200,Math.max(...ys)-y0+200,.8);
    // Scales: rows of little brush hooks, which stay where they are on the skin when he bends
    const m=Math.round(scales*len*.24);for(let i=0;i<m;i++){const u=rnd(i+seed*11),v=mix(-.95,belly-.1,rnd(i+seed+31)),W=width(u),h=5+W*.09*(.5+rnd(i+4)),k=h/len;ink([at(u-k,v-.07),at(Math.min(1,u+k),v),at(u-k,v+.09)],1.8+2.4*rnd(i+5),v<-.55&&i%2?D.lit:i%4===1?D.lit:D.deep,{dry:.2});}
    for(let i=0;i<m/9;i++){const u=rnd(i+seed*5),k=26/len;ink([at(u-k,belly-.06-.3*rnd(i+3)),at(u,belly-.02-.2*rnd(i+3)),at(Math.min(1,u+k),belly-.04)],3+5*rnd(i+6),D.edge,{dry:.75,k:i});}
    for(let i=0;i<5;i++){const u=.08+.17*i;ink([at(u,-.88),at(u+.07,-.84),at(Math.min(1,u+.15),-.9)],9,D.lit,{dry:.95,k:i});}
  });
  return R;
}
const talon=(T,D,x,y,a,l,w)=>{const c=Math.cos(a),s=Math.sin(a),Z=(u,v)=>[x+u*c-v*s,y+u*s+v*c],d=closed(soft([Z(-3,-w),Z(l*.55,-w*.9),Z(l,w*.9),Z(l*.45,w*.7),Z(-3,w),Z(-3,-w)]));T.line(d,5,D.edge);T.fill(d,D.bone);};
/** A bat's wing. root is the shoulder, back where the skin meets the flank, tips the ends of the fingers from the leading edge in. */
export function dragonWing(T,{root,elbow,wrist,tips,back},{col='live',w=30,seed=1,rag=.2,torn=0,melt=true}={}) {
  noteLimbs(T.c,[[root,elbow,wrist,...tips]]);const D=DRAGON[col],{fill,line,ink,inside}=T,e=[root,elbow,wrist,tips[0]];
  tips.forEach((q,i)=>{const n=tips[i+1]??back,k=rag*(.8+.5*rnd(i+seed)),m=[mix((q[0]+n[0])/2,wrist[0],k),mix((q[1]+n[1])/2,wrist[1],k)];if(torn&&i%2){const f=v=>[mix(q[0],n[0],v),mix(q[1],n[1],v)];e.push(f(.3),[mix(m[0],wrist[0],torn),mix(m[1],wrist[1],torn)],f(.56),m,n);}else e.push(...soft([q,[mix(q[0],m[0],.6),mix(q[1],m[1],.6)],m,[mix(n[0],m[0],.6),mix(n[1],m[1],.6)],n]).slice(1));});
  const d=closed(e);line(d,11,D.edge);fill(d,D.web);
  inside(d,()=>{const xs=e.map(z=>z[0]),ys=e.map(z=>z[1]);T.stain(Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),1);
    const all=[...tips,back];for(let i=0;i<all.length-1;i++) for(let j=0;j<5;j++){const a=all[i],b=all[i+1],v=.14+.18*j,P=[mix(a[0],b[0],v),mix(a[1],b[1],v)],s=.25+.3*rnd(i*5+j+seed);ink([[mix(wrist[0],P[0],s),mix(wrist[1],P[1],s)],[mix(wrist[0],P[0],s+.26)+7,mix(wrist[1],P[1],s+.26)],[mix(wrist[0],P[0],.93),mix(wrist[1],P[1],.93)]],3+5*rnd(i+j),j%2?D.vein:D.deep,{dry:.75,k:j});}});
  for(const q of tips){const m=[(wrist[0]+q[0])/2+(q[1]-wrist[1])*.07,(wrist[1]+q[1])/2-(q[0]-wrist[0])*.07],b=soft([[...wrist,w*.42],[...m,w*.3],[...q,3]]);line(bough(b),7,D.edge);fill(bough(b),D.skin);ink(b.filter((_,i)=>i%4===0).map(([x,y])=>[x-2,y-2]),2.6,D.lit,{dry:.5});}
  const a=soft([[...root,w*1.25],[...elbow,w*.78],[...wrist,w*.6]]);line(bough(a),10,D.edge);fill(bough(a),D.skin);{const [x,y,r]=a.at(-1);fill(disc(x,y,r+5),D.edge);fill(bough(a),D.skin);fill(disc(x,y,r),D.skin);}inside(bough(a),()=>{for(let i=0;i<16;i++){const [x,y,r]=a[Math.floor(rnd(i+seed)*a.length)];ink([[x-8,y-r*.4],[x+6,y],[x-4,y+r*.4]],3,i%2?D.lit:D.deep,{dry:.2});}});
  // The shoulder: no end to the arm, only his own scales running on over it
  if(melt){const l=Math.hypot(elbow[0]-root[0],elbow[1]-root[1])||1,ux=(elbow[0]-root[0])/l,uy=(elbow[1]-root[1])/l,Z=(p,q)=>[root[0]+ux*p*w-uy*q*w,root[1]+uy*p*w+ux*q*w];fill(closed(soft([Z(.75,-1.17),Z(.1,-1.5),Z(-.9,-1.5),Z(-1.7,-.7),Z(-1.75,.6),Z(-.9,1.5),Z(.1,1.5),Z(.75,1.17),Z(.75,-1.17)])),D.skin);
    for(const s of [-1,1]) ink([Z(-.75,s*2.0),Z(-.1,s*1.45),Z(.8,s*1.2),Z(1.6,s*1.13)],6,D.edge,{dry:.1});for(let i=0;i<26;i++){const [x,y]=Z(-1.8+3.1*rnd(i+seed),2.6*(rnd(i+seed+6)-.5)),h=6+7*rnd(i+3);ink([[x-h,y-h*.6],[x+h*.4,y+h*.3],[x+h,y-h*.7]],2.4+2.6*rnd(i),i%3?D.deep:D.lit,{dry:.2});}}
  const h=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0]);talon(T,D,wrist[0]+Math.cos(h)*w*.4,wrist[1]+Math.sin(h)*w*.4,h-.5,w*1.7,w*.3);
}
/** A leg with claws: hip, knee, ankle, and a foot of length size pointing along a. grip curls the toes; flat 1 plants them on the ground, seen from the side. The hip melts into the body. */
export function dragonLeg(T,{hip,knee,ankle,a=0},{col='live',w=54,size=1,grip=0,seed=1,up=1,melt=true,flat=0}={}) {
  noteLimbs(T.c,[[hip,knee,ankle]]);const D=DRAGON[col],{fill,line,ink,inside}=T,ca=Math.cos(a),sa=Math.sin(a),Z=(u,v)=>[ankle[0]+(u*ca-v*up*sa)*size,ankle[1]+(u*sa+v*up*ca)*size],q=soft([[...hip,w],[mix(hip[0],knee[0],.55),mix(hip[1],knee[1],.55),w*.86],[...knee,w*.54],[mix(knee[0],ankle[0],.5),mix(knee[1],ankle[1],.5),w*.42],[...(flat?Z(0,-13):ankle),flat?Math.min(w*.34,21*size):w*.36],...(flat?[[...Z(2,1),20*size],[...Z(18,4),17*size],[...Z(36,7),14*size]]:[[...Z(16,4),w*.38*Math.min(1.2,size)]])]);
  const toes=(flat?[[-.4,92,.62],[.0,100,.16],[.34,64,-.1]]:[[-.42,58],[-.06,74],[.3,64]]).map(([o,l,n=0],i)=>{const r=flat?Z(28,[0,8,14][i]):Z(18,(i-1)*13),e=a+up*(o+grip*.5),m=[r[0]+Math.cos(e)*l*.55*size,r[1]+Math.sin(e)*l*.55*size],f=e+up*(grip*1.1+n),z=[m[0]+Math.cos(f)*l*.5*size,m[1]+Math.sin(f)*l*.5*size];return {q:soft([[...r,15*size],[...m,13*size],[...z,10*size]]),z,f:f+up*(grip*.7+(flat?.42:.25))};}),b=bough(q);
  for(const t of toes) talon(T,D,...t.z,t.f,40*size,10*size);const back=flat?Z(-13,2):Z(-14,2);talon(T,D,...back,a+Math.PI-up*.5,(flat?26:34)*size,9*size);
  line(b,13,D.edge);for(const t of toes) line(bough(t.q),12,D.edge);fill(b,D.skin);for(const t of toes){fill(disc(...t.z,10*size+6),D.edge);}for(const t of toes){fill(bough(t.q),D.skin);fill(disc(...t.z,10*size),D.skin);}
  if(melt) fill(disc(hip[0],hip[1],w+8),D.skin);
  inside(b,()=>{const xs=q.map(z=>z[0]),ys=q.map(z=>z[1]);T.stain(Math.min(...xs)-90,Math.min(...ys)-90,Math.max(...xs)-Math.min(...xs)+180,Math.max(...ys)-Math.min(...ys)+180,1);for(let i=0;i<9;i++){const [x,y,r]=q[Math.floor((.1+(flat?.5:.8)*i/9)*q.length)];ink([[x-r*.95,y-18],[x-r*.7,y+4],[x-r*.8,y+30]],6+5*rnd(i),D.edge,{dry:.7,k:i});}for(let i=0;i<34;i++){const [x,y,r]=q[Math.floor(rnd(i+seed)*(flat?.72:1)*q.length)],v=(rnd(i+seed+8)-.5)*1.7*r,h=5+7*rnd(i+3);ink([[x+v-h,y-h*.6],[x+v+h*.3,y+h*.5],[x+v+h,y-h*.7]],2+2*rnd(i),i%3?D.deep:D.lit,{dry:.2});}});
  if(melt){const l=Math.hypot(knee[0]-hip[0],knee[1]-hip[1])||1,x=(knee[0]-hip[0])/l,y=(knee[1]-hip[1])/l;for(const s of [-1,1]) ink([[hip[0]-y*s*w*1.02-x*w*.35,hip[1]+x*s*w*1.02-y*w*.35],[hip[0]-y*s*w*1.04+x*w*.3,hip[1]+x*s*w*1.04+y*w*.3],[mix(hip[0],knee[0],.5)-y*s*w*.92,mix(hip[1],knee[1],.5)+x*s*w*.92]],6,D.edge,{dry:.1});}
  // The same scales run over the top of the thigh and on into the belly
  if(melt&&col==='fell'){const o=new Path2D();o.arc(hip[0],hip[1],w*1.35,0,7);inside(o,()=>{for(let i=0;i<54;i++){const e=6.283*rnd(i+seed+40),r=w*1.35*Math.sqrt(rnd(i+seed+50)),x=hip[0]+Math.cos(e)*r,y=hip[1]+Math.sin(e)*r,h=6+7*rnd(i+3);ink([[x-h,y-h*.6],[x,y+h*.5],[x+h,y-h*.7]],2.4+2.4*rnd(i),i%3?D.deep:D.lit,{dry:.2,k:i});}});}
  for(const t of toes) for(const v of [.35,.7]){const [x,y]=t.q[Math.floor(v*(t.q.length-1))];ink([[x-6*size,y-7*size],[x+2*size,y],[x-4*size,y+8*size]],2.4,D.deep,{dry:0});}
}
/** His head, facing right and about 460 long before s. x,y is the back of the skull, where the neck joins; open 0-1 drops the jaw;
 * fire 0-1 lights the throat; lid 0-1 shuts the eye; plates false leaves off the scales behind the brow, for a view of the eye alone; breath(T) draws fire between the jaws, in the head's own measure; horn false leaves the near horn as a broken stump. */
export function dragonHead(c,{x,y,s=1,a=0,flip=1,open=.5,fire=0,lid=.26,t=0,col='live',nib=1,horn=true,look=0,glow=1,plates=true,breath}={}) {
  const D=DRAGON[col],T=tools(c,nib),{fill,line,ink,inside}=T,g=.62*open,cg=Math.cos(g),sg=Math.sin(g),J=(u,v)=>[-8+(u+8)*cg-(v-34)*sg,34+(u+8)*sg+(v-34)*cg],E=D.edge;
  c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);const done=noteFace(c,'the dragon',[0,-58,150,20],[[x,y],[s,a*100],[open*100,0]]);
  const hornAt=(q,f)=>{const p=soft(q),b=bough(p);line(b,10,E);fill(b,f?D.plate:D.horn);inside(b,()=>{for(let i=1;i<12;i++){const [X,Y,r]=p[Math.floor(i/12*p.length)];ink([[X-3,Y-r],[X+5,Y],[X-1,Y+r]],3,D.plate,{dry:.1});}});};
  hornAt([[26,-70,18],[-58,-134,18],[-160,-150,11],[-236,-128,2]],true);
  for(const [u,v,l,e] of [[-70,60,92,2.7],[-60,20,104,3.0]]){const z=closed([[u,v-16],[u+Math.cos(e)*l,v+Math.sin(e)*l],[u+8,v+18]]);line(z,8,E);fill(z,D.deep);}
  // Inside the mouth
  const roof=[[-20,36],[70,20],[180,8],[322,4]],floor=[J(322,24),J(200,36),J(90,42),J(-20,48)],m=closed([...soft([[-20,36],[70,20],[180,8],[300,4]]),...soft([[300,4],[mix(300,150,open),mix(10,60,open)],[mix(300,120,open),mix(20,95,open)],J(290,24)]),...floor.slice(1)]);void roof;line(m,8,E);fill(m,D.mouth);
  inside(m,()=>{if(fire>0){for(const [k,q] of [[1,'#c4400f'],[.7,'#ff8d24'],[.42,'#ffe08a']]) fill(disc(30+60*open,54+44*open,190*k*fire,90*k*fire+20),q);}
    const g2=soft([[...J(10,40),20],[...J(110,24),19],[...J(200,14),14],[...J(262,2+10*Math.sin(t*9)),3]]);line(bough(g2),6,E);fill(bough(g2),D.tongue);});
  breath?.(T);
  // Lower jaw, turning about the hinge below the eye
  const tooth=(P,u,v,w,h,l=0)=>{const d=closed([P(u-w,v),P(u+w,v),P(u+w*.2+l,v+h)]);line(d,4.5,E);fill(d,D.bone);};
  for(const [u,w,h] of [[62,8,-20],[104,8,-26],[150,9,-22],[194,9,-32],[238,9,-26],[290,11,-44]]) tooth(J,u,34-u*.03,w,h,-6);
  const jaw=closed([...[[-70,30],[-10,34],[60,40],[140,34],[230,30],[300,20],[322,26]].map(([u,v])=>J(u,v)),...soft([[322,26],[326,44],[300,64],[220,74],[120,88],[30,104],[-50,112],[-104,86]].map(([u,v])=>J(u,v)))]);
  line(jaw,13,E);fill(jaw,D.skin);inside(jaw,()=>{fill(closed([[330,50],[220,58],[110,70],[10,82],[-120,84],[-120,150],[330,130]].map(([u,v])=>J(u,v))),D.belly);T.stain(-300,-300,900,900,.8);for(let i=0;i<9;i++) ink([J(-40+i*38,74-i*2.4),J(-32+i*38,92-i*3),J(-42+i*38,112-i*4)],4,D.plate,{dry:.1});for(let i=0;i<22;i++){const u=mix(-50,300,rnd(i+3)),v=mix(40,64,rnd(i+9));ink([J(u-7,v-4),J(u+2,v+4),J(u+9,v-4)],2.6,i%3?D.deep:D.lit,{dry:.1});}});
  for(const [u,h] of [[20,34],[-24,42],[-66,38]]){const z=closed([J(u+13,96),J(u-24,98+h),J(u-15,100)]);line(z,7,E);fill(z,D.horn);}
  // The skull: heavy brow, long snout, hooked beak of a lip
  for(const [u,v,w,h] of [[66,24,8,22],[106,18,9,30],[150,12,9,24],[196,8,10,36],[238,8,8,22],[290,10,12,50]]) tooth((p,q)=>[p,q],u,v,w,h,-5);
  const skull=closed([...soft([[-122,44],[-140,-20],[-104,-74],[-46,-98],[14,-104],[58,-92],[84,-66],[132,-52],[204,-50],[250,-66],[290,-66],[322,-42],[336,-10],[326,18]]),[326,18],[306,8],[280,16],[258,6],[222,12],[178,8],[140,22],[96,20],[48,36],[8,34],[-22,48],[-40,80],[-78,96],[-112,80]]);
  line(skull,14,E);fill(skull,D.skin);
  inside(skull,()=>{T.stain(-300,-300,900,900,.9);fill(closed(soft([[60,-14],[130,-24],[210,-22],[300,-6],[340,20],[340,40],[60,60],[60,-14]])),D.deep+'66');
    for(let i=0;i<70;i++){const u=mix(-130,320,rnd(i+1)),v=mix(-100,84,rnd(i+17)),h=5+6*rnd(i+4);ink([[u-h,v-h*.7],[u+h*.5,v],[u-h,v+h*.8]],2+2.2*rnd(i+5),v<-30||i%4===0?D.lit:D.deep,{dry:.15});}
    ink([[96,-60],[170,-46],[240,-58],[300,-58]],9,D.lit,{dry:.7});ink([[50,8],[90,-6],[150,-6],[210,-10]],5,D.deep,{dry:.2});ink([[-22,48],[-46,22],[-40,-14]],7,E,{dry:0});ink([[-78,60],[-90,16],[-70,-30]],5,D.deep,{dry:.1});for(let i=0;i<9;i++) ink([[-136+i*7,40-i*3],[-112+i*8,64-i*2],[-84+i*8,74]],6,E,{dry:.7,k:i});if(lid<=.92) for(let i=0;i<6;i++) ink([[-20+i*16,-2+i*2],[4+i*18,8],[34+i*18,4-i]],4,E,{dry:.8,k:i});});
  ink([[326,17],[306,8],[280,15],[258,6],[222,12],[178,8],[140,21],[96,20],[48,36],[8,34],[-22,48]],7,E,{dry:0});
  const no=closed(soft([[272,-44],[288,-52],[304,-42],[292,-32],[272,-44]]));line(no,4,E);fill(no,E);if(fire>.05&&col!=='cold') ink([[290,-50],[300,-84-14*noise(t*8,1)],[322,-110-20*noise(t*7,2)]],8,'#4a3a3a80',{dry:.7});
  // A deep-set burning eye under a ridge like an axe
  c.save();c.shadowColor=D.glow;c.shadowBlur=30*glow;const h=17*(1-lid),ey=closed(soft([[4,-44],[24,-46-h],[52,-42-h*.6],[72,-28],[46,-26+h*.35],[22,-30+h*.35],[4,-44]]));fill(ey,D.eye);c.restore();line(ey,6,E);fill(ey,D.eye);if(lid>.92){const L=closed(soft([[-6,-46],[18,-58],[54,-50],[88,-22],[70,0],[36,6],[4,-10],[-6,-46]]));line(L,5,D.deep);fill(L,D.skin);inside(L,()=>ink([[10,-36],[40,-38],[74,-22]],9,D.lit,{dry:.5}));ink([[-4,-30],[14,-8],[42,2],[70,-3],[90,-20]],10,E,{dry:0});for(const [u,v,k] of [[18,-3,-5],[40,4,0],[62,1,5]]) ink([[u,v],[u+k*.6,v+8],[u+k,v+15]],4.5,E,{dry:0});}else inside(ey,()=>{fill(disc(42+look,-42,5,20,.12),E);fill(disc(34+look,-50,4),'#fff6d8');});
  const br=closed(soft([[-30,-62],[4,-78],[46,-74],[92,-40],[88,-28],[60,-46],[24,-56],[-8,-48],[-30,-62]]));line(br,8,E);fill(br,D.lit);ink([[-8,-60],[30,-66],[70,-46]],3.4,D.deep,{dry:.2});
  for(const [u,v,l,e] of [[-56,60,96,2.5],[-72,22,122,2.85]]){const z=closed([[u+10,v-17],[u+Math.cos(e)*l,v+Math.sin(e)*l],[u+6,v+18]]);line(z,9,E);fill(z,D.horn);ink([[u,v],[u+Math.cos(e)*l*.4,v+Math.sin(e)*l*.4],[u+Math.cos(e)*l*.8,v+Math.sin(e)*l*.8]],3,D.plate,{dry:.3});}
  if(horn) hornAt([[-14,-78,25],[-96,-140,23],[-206,-168,14],[-304,-138,2]]);
  if(!plates);else if(horn) for(const [u,v,q] of [[-34,-60,1],[-14,-52,2],[8,-56,3],[22,-70,4]]){const z=closed(soft([[u-16,v+6],[u-20,v-24-4*q%7],[u-4,v-34],[u+14,v-16],[u+12,v+10],[u-16,v+6]]));line(z,6,E);fill(z,q%2?D.skin:D.lit);}
  else{const z=closed([[4,-88],[-40,-118],[-62,-104],[-54,-126],[-80,-116],[-66,-92],[-40,-62]]);line(z,10,E);fill(z,D.horn);fill(closed([[-40,-118],[-62,-104],[-54,-126],[-80,-116],[-66,-98]]),D.bone);}
  done();c.restore();
}
/** His horn on its own, broken off at the thick end: gripped at x,y, the point along a. */
export function brokenHorn(T,x,y,a,{len=300,col='live'}={}) {const D=DRAGON[col],Z=(u,v)=>[x+(u*Math.cos(a)-v*Math.sin(a))*len,y+(u*Math.sin(a)+v*Math.cos(a))*len],q=soft([[...Z(-.34,.03),len*.088],[...Z(0,-.02),len*.08],[...Z(.36,.02),len*.052],[...Z(.66,.17),2]]),b=bough(q);T.line(b,10,D.edge);T.fill(b,D.horn);T.inside(b,()=>{for(let i=1;i<13;i++){const u=-.32+i*.07;T.ink([Z(u,-.12),Z(u+.02,0),Z(u,.12)],4,D.plate,{dry:.1});}});const e=closed([Z(-.32,-.07),Z(-.42,-.05),Z(-.36,-.01),Z(-.45,.04),Z(-.37,.06),Z(-.4,.12),Z(-.31,.12)]);T.line(e,8,D.edge);T.fill(e,D.bone);}
