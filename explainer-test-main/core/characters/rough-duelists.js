/* Fighters for one big blow, drawn pose by pose: the body bends, twists and stretches instead of moving stiff parts.
 *   duelist(c,pose,t,look)  a person, facing right, standing on 0,0
 *   cloaked(c,pose,t,look)  a tall empty hood, facing left, standing on 0,0
 * A look is a set of choices: start from one in LOOKS and change what you need, {...LOOKS.ranger,weapon:'axe'}. These are extras,
 * not finished characters: a new main character still gets three designs for the user to pick from.
 *   weapon  sword, axe, spear, mace        hair  tail, loose, short, bald, helm, hood        beard  true
 *   back    scarf, cape, none              crown true (cloaked only)                         wide   1 is slim, 1.25 is heavy
 *   colours body behind lit skin shade hairs red steel boot edge iris; for the hood also eyes and glow
 * STRIKES are the attacker's drawings, HURT the other one's. core/runtime/rough-duel.js puts them together into a scene. */
import {tools,closed,bough,supple,rnd,mix,noise} from '../runtime/rough-brush.js';
const soft=q=>supple(supple(q)),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

const BASE={weapon:'sword',hair:'tail',back:'scarf',wide:1,body:'#231c2b',behind:'#18131e',lit:'#c4552f',skin:'#e9c9a0',shade:'#a9705a',hairs:'#120e15',red:'#b3241c',steel:'#f1e6cc',edge:'#120e15',boot:'#2f2224',eyes:'#ff7a3a',glow:'#ffb45a',iris:['#a2261a','#6d1414','#d8562f']};
export const LOOKS={
  wanderer:BASE,
  shieldmaiden:{...BASE,hair:'loose',back:'cape',body:'#5d6a63',behind:'#2f4a3a',lit:'#c9cdb4',hairs:'#d9a94e',red:'#2f5a41',boot:'#4a3527',iris:['#5f8496','#2f4c5e','#b5d0d6']},
  ranger:{...BASE,hair:'short',beard:true,back:'cape',wide:1.1,body:'#3b3a30',behind:'#232a24',lit:'#a88a54',hairs:'#2a1d17',red:'#4b5a3c',boot:'#3a281e',iris:['#6c7a72','#38443f','#aebbb0']},
  soldier:{...BASE,hair:'helm',back:'cape',weapon:'spear',wide:1.15,body:'#3a4250',behind:'#1c222c',lit:'#aab6c0',red:'#2b3648',iris:['#7a5a34','#45301b','#c29a5e']},
  brute:{...BASE,hair:'bald',back:'none',weapon:'axe',wide:1.32,body:'#33291f',behind:'#1e1813',lit:'#8a5a34',skin:'#7f8a62',shade:'#4d5a40',red:'#5a2a1c',boot:'#1f1812',iris:['#c99a26','#7d5312','#f2d766']},
  hood:{...BASE,kind:'cloak',weapon:'axe',body:'#0f0b12',lit:'#7e2f22',steel:'#5b2a26'},
  wraith:{...BASE,kind:'cloak',weapon:'mace',crown:true,body:'#101019',behind:'#1c1d2b',lit:'#46536b',steel:'#8d97a0',eyes:'#d8e6ee',glow:'#cfe6f2'},
};
/** The same person in black, white and red, for the instant of the blow: 'hit' is black on white, 'dark' white on black. */
export const inked=(look,mode)=>{const k='#0b090b',w='#ffffff',r='#d3140c',on=mode==='hit'?k:w;return {...look,mode,body:on,behind:on,lit:on,skin:mode==='hit'?w:k,shade:k,hairs:on,red:r,steel:mode==='hit'?w:r,boot:on,edge:k,eyes:r};};

/** Two bones from a to b; side says which way the joint points. Too far away and they stretch, as fast drawings do. */
const joint=(a,b,l1,l2,side)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,k=Math.max(1,d/(l1+l2)*1.002),A=l1*k,B=l2*k,u=(A*A-B*B+d*d)/(2*d),h=Math.sqrt(Math.max(0,A*A-u*u))*side;return [a[0]+dx/d*u-dy/d*h,a[1]+dy/d*u+dx/d*h];};
const ribbon=(x,y,[a,curl],len,w0,w1,t,k,n=7)=>{const q=[[x,y,w0]];let e=a;for(let i=1;i<=n;i++){const u=i/n;e=a+curl*u+.34*u*Math.sin(t*7-u*4.2+k);x+=Math.cos(e)*len/n;y+=Math.sin(e)*len/n;q.push([x,y,mix(w0,w1,u)*(1+.18*noise(i*1.3,k))]);}return q;};
const dot=(T,x,y,r,col)=>{const o=new Path2D();o.arc(x,y,r,0,7);T.fill(o,col);};
/** How far each weapon reaches past the fist. */
export const REACH={sword:505,axe:430,spear:640,mace:420};
const shaft=kind=>kind==='sword'?0:kind==='spear'?540:kind==='axe'?410:350;
/** The part that does the harm, at 0,0 on the end of a shaft that comes from the left; also flies off on its own. side -1 turns an axe over. */
export function weaponHead(T,x,y,a,kind,look,{side=1,s=1}={}) {
  const c=T.c,E=look.edge,S=look.steel;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s*side);
  if(kind==='axe'){const d=closed([...soft([[-34,-12],[-60,-64],[-134,-140],[-14,-118],[90,-158],[54,-72],[40,-12]]),[40,16],[-34,16]]);T.line(d,9,E);T.fill(d,S);T.ink([[-124,-132],[-14,-110],[82,-148]],6,look.lit,{dry:.2});T.ink([[-110,0],[62,0]],12,E,{dry:0});}
  else if(kind==='mace'){T.ink([[-110,0],[0,0]],13,E,{dry:0});for(let i=0;i<9;i++){const e=i/9*6.283+.2,d=closed([[Math.cos(e-.2)*52,Math.sin(e-.2)*52],[Math.cos(e)*104,Math.sin(e)*104],[Math.cos(e+.2)*52,Math.sin(e+.2)*52]]);T.line(d,8,E);T.fill(d,S);}dot(T,0,0,66,E);dot(T,0,0,58,S);T.ink([[-34,-22],[0,-40],[36,-20]],7,look.lit,{dry:.2});}
  else{const l=kind==='spear'?110:250,d=closed([[-l*.2,-9],[l*.12,kind==='spear'?-24:-13],[l,0],[l*.12,kind==='spear'?24:13],[-l*.2,9]]);T.ink([[-130*(kind==='spear'),0],[0,0]],11,E,{dry:0});T.line(d,8,E);T.fill(d,S);}
  c.restore();
}
function weapon(T,G,a,look,{side=1,snapped=false}={}) {
  const kind=look.weapon,E=look.edge,ax=[Math.cos(a),Math.sin(a)],P=(l,w)=>[G[0]+ax[0]*l-ax[1]*w,G[1]+ax[1]*l+ax[0]*w],stub=l=>{T.ink([P(l-10,-16),P(l+30,6)],8,look.lit,{dry:0});};
  if(kind==='sword'){const end=snapped?170:505,b=closed(snapped?[P(30,-13),P(end,-12),P(end-26,2),P(end+14,12),P(30,13)]:[P(30,-13),P(430,-10),P(505,0),P(430,10),P(30,13)]);T.ink([P(-92,0),P(30,0)],11,E,{dry:0});T.line(b,8,E);T.fill(b,look.steel);T.ink([P(60,2),P(end-95,1)],3,look.mode?E:'#a9805a',{dry:.2});T.ink([P(28,-46),P(30,0),P(28,46)],11,E,{dry:0});dot(T,...P(-94,0),13,E);return;}
  const l=snapped?140:shaft(kind),tail=kind==='spear'?-430:kind==='axe'?-330:-120,bar=[P(tail,0),P(tail*.4,3),P(0,-2),P(l*.6,3),P(l+(snapped?0:16),0)],rod=(w,col)=>T.fill(bough(soft(bar).map(([x,y],i)=>[x,y,w*(1+.16*noise(i*.6,2))])),col);if(look.mode==='dark') rod(9,'#ffffff');else{rod(11,E);rod(5.5,look.mode?E:'#5a4032');}
  if(snapped) stub(l);else weaponHead(T,...P(l,0),a,kind,look,{side});
}

const HAIR={
  tail:(T,L,p,t,k,col,red)=>{const knot=L(-54,-46);for(const [i,l,w,d] of [[3,330,27,0],[6,270,15,.22],[9,240,12,-.24]]) T.fill(bough(soft(ribbon(knot[0],knot[1],[p.hair[0]+d,p.hair[1]],l,w,3,t,i))),col);T.ink([L(-66,-60),L(-50,-34)],10,red,{dry:0});},
  loose:(T,L,p,t,k,col)=>{for(const [x,y,l,w,d,i] of [[-30,-52,300,34,.12,3],[-46,-24,330,38,-.05,5],[-40,6,280,32,-.2,7],[-22,24,210,22,-.36,9]]) T.fill(bough(soft(ribbon(...L(x,y),[p.hair[0]+d,p.hair[1]],l,w,4,t,i))),col);for(const [y,i] of [[-34,4],[2,6]]) T.ink(ribbon(...L(-44,y),[p.hair[0]-.04*i,p.hair[1]],270,3,3,t,i).map(([x,z])=>[x,z]),4,k,{dry:.3});},
  short:(T,L,p,t,k,col)=>{for(const [x,y,i] of [[-52,-20,3],[-46,8,5],[-30,26,7]]) T.fill(bough(soft(ribbon(...L(x,y),[p.hair[0],p.hair[1]*.5],96,20,3,t,i,4))),col);},
};
/** One drawing of a person. pose: p pelvis, c chest, h head [x,y,turn], f1 back foot, f2 front foot, g the fist, a the weapon's angle,
 * hair, scarf and tail [angle,curl] of what trails behind, tw how far the chest turns to us; far 1 or -1 turns the far elbow the other way. Knees and elbows find their own place. */
export function duelist(c,p,t,look=LOOKS.wanderer,{nib=1,armed=true,snapped=false}={}) {
  const T=tools(c,nib),K=look,F=K.wide,E=K.edge,flat=Boolean(K.mode),shape=(q,col,w=5)=>{const s=soft(q);T.fill(bough(s.map(([x,y,b],i)=>[x,y,b+w*nib*(1+.5*noise(i*.4,q[0][0]))])),E);T.fill(bough(s),col);};
  const lean=Math.atan2(p.c[0]-p.p[0],p.p[1]-p.c[1]),X=[Math.cos(lean),Math.sin(lean)],off=(b,u,v=0)=>[b[0]+X[0]*u,b[1]+X[1]*u+v],G=p.g,ax=[Math.cos(p.a),Math.sin(p.a)],G2=[G[0]-ax[0]*52,G[1]-ax[1]*52],s1=off(p.c,-58*p.tw*F,6),s2=off(p.c,54*p.tw*F,-4);
  const lit=(q,o)=>{if(!flat) T.fill(bough(soft(q.map(([x,y,b])=>[x+o*b*.62,y-b*.12,b*.2]))),K.lit);},[hx,hy,ha]=p.h,L=(x,y)=>[hx+x*Math.cos(ha)-y*Math.sin(ha),hy+x*Math.sin(ha)+y*Math.cos(ha)];
  if(K.back==='scarf') shape(ribbon(p.c[0]-6,p.c[1]-46,p.scarf,430,26,34,t,1),K.red,4);
  if(K.back==='cape'){const q=ribbon(p.c[0]-26,p.c[1]-10,[p.scarf[0]*.55+p.tail[0]*.45+(p.scarf[0]*p.tail[0]<0?3.1:0),p.scarf[1]*.6],560,62,150,t,1);shape(q,flat?K.red:K.behind,5);if(!flat) for(const o of [-.5,0,.5]) T.ink(q.slice(1).map(([x,y,b],i,all)=>{const m=all[Math.min(i+1,all.length-1)],n=all[Math.max(0,i-1)],l=Math.hypot(m[0]-n[0],m[1]-n[1])||1;return [x-(m[1]-n[1])/l*b*o,y+(m[0]-n[0])/l*b*o];}),5,o?E:K.red,{dry:.3});}
  for(const [b,k,l] of [[off(p.p,-34,-46),2,300],[off(p.p,30,-30),5,250]]) shape(ribbon(b[0],b[1],p.tail,l,46*F,66*F,t,k,5),K.behind,5);
  const e2=joint(s2,G2,150,148,p.far??(p.a<-1?1:-1));shape([[...s2,36*F],[mix(s2[0],e2[0],.5),mix(s2[1],e2[1],.5),33*F],[...e2,29*F],[mix(e2[0],G2[0],.55),mix(e2[1],G2[1],.55),27*F],[...G2,20]],K.behind);
  const leg=(hip,foot,far)=>{const ank=[foot[0]-8,foot[1]-34],kn=joint(hip,ank,212,206,-1),q=[[...hip,62*F],[mix(hip[0],kn[0],.55),mix(hip[1],kn[1],.55),57*F],[...kn,42*F],[mix(kn[0],ank[0],.35),mix(kn[1],ank[1],.35),41*F],[...ank,25*F]],up=foot[1]<-5?.5:0;
    shape([[ank[0]-16,ank[1]+14,20],[ank[0]+22,ank[1]+20+up*20,21],[ank[0]+70,ank[1]+25+up*46,12]],K.boot,4);shape(q,far?K.behind:K.body);if(!far) lit(q,-.9);T.ink([[mix(kn[0],ank[0],.2)-34*F,mix(kn[1],ank[1],.2)-4],[mix(kn[0],ank[0],.2)+36*F,mix(kn[1],ank[1],.2)+8]],4,flat?K.skin:K.red,{dry:0});};
  leg(off(p.p,20),p.f2,true);leg(off(p.p,-22),p.f1,false);
  const mid=[mix(p.p[0],p.c[0],.42),mix(p.p[1],p.c[1],.42)],body=[[p.p[0]+4,p.p[1]+34,66*F],[...p.p,64*F],[...mid,55*F],[p.c[0],p.c[1]+22,74*F],[p.c[0]+X[1]*22,p.c[1]-34,50*F]];shape(body,K.body);lit(body,-1);
  shape([[p.p[0]+8,p.p[1]-30,50*F],[mix(p.p[0],p.f2[0],.2),p.p[1]+60,54*F],[mix(p.p[0],p.f2[0],.36)-10,p.p[1]+150,30*F]],K.body,4);
  T.ink([off(p.p,-62*F,-34),off(p.p,0,-22),off(p.p,60*F,-36)],14,K.red,{dry:0});T.ink([off(p.c,-30,-46),off(p.c,6,10),[mid[0]+20,mid[1]]],5,flat?K.skin:K.lit,{dry:.2});
  // Head in profile; hair, helm or hood over it
  shape([[p.c[0]+4,p.c[1]-44,30*F],[hx-8,hy+38,25*F]],K.shade,3);if(HAIR[K.hair]) HAIR[K.hair](T,L,p,t,E,K.hairs,K.red);
  c.save();c.translate(hx,hy);c.rotate(ha);const face=closed(soft([[-30,-58],[24,-66],[48,-44],[50,-20],[69,5],[53,14],[56,25],[50,33],[48,52],[24,62],[-14,40],[-30,10],[-30,-58]]));T.line(face,7,E);T.fill(face,K.skin);T.inside(face,()=>{T.fill(closed([[-60,70],[-60,-20],[2,0],[14,40],[40,70]]),K.shade);if(K.beard) T.fill(closed(soft([[-40,0],[6,14],[34,20],[70,18],[70,80],[-40,80],[-40,0]])),K.hairs);});
  T.ink([[22,-26],[38,-19],[53,-22]],6.5,E,{dry:0});T.ink([[27,-9],[39,-6],[50,-9]],6,E,{dry:0});if(!K.beard) T.ink([[36,29],[46,28],[54,26]],4,E,{dry:0});
  if(K.hair==='bald'){const skull=closed(soft([[40,-50],[30,-76],[-12,-86],[-54,-58],[-62,-10],[-40,24],[-14,30],[-20,-10],[4,-40],[40,-50]]));T.line(skull,6,E);T.fill(skull,K.skin);const ear=closed([[-26,-14],[-74,-44],[-34,16]]);T.line(ear,6,E);T.fill(ear,K.skin);T.ink([[-34,-60],[-4,-72],[20,-66]],4,K.shade,{dry:.3});}
  else if(K.hair==='helm'){const h=closed(soft([[52,-30],[46,-66],[10,-100],[-40,-84],[-66,-30],[-60,34],[-22,48],[-16,2],[10,-28],[52,-30]]));T.line(h,8,E);T.fill(h,flat?K.body:'#8d97a0');T.ink([[-6,-92],[-30,-40],[-34,30]],5,E,{dry:.1});T.ink([[50,-34],[58,-8],[60,6]],9,E,{dry:0});const w=closed(soft([[4,-98],[-20,-150],[-86,-176],[-46,-112],[-36,-84]]));T.line(w,6,E);T.fill(w,flat?K.body:K.lit);}
  else if(K.hair==='hood'){const h=closed(soft([[60,-50],[36,-92],[-20,-108],[-74,-70],[-84,0],[-60,66],[-10,78],[-18,20],[-2,-34],[60,-50]]));T.line(h,8,E);T.fill(h,K.behind);T.ink([[56,-52],[4,-38],[-14,20],[-8,72]],5,flat?E:K.lit,{dry:.2});}
  else{T.fill(closed(soft([[36,-64],[54,-50],[34,-46],[10,-38],[-4,-8],[-12,26],[-38,30],[-64,-6],[-58,-54],[-20,-86],[22,-82],[36,-64]])),K.hairs);for(let i=0;i<3;i++) T.ink([[28+8*i,-62],[44+7*i,-46+4*i],[46+4*i,-24+9*i]],5,K.hairs,{dry:0,k:i});}
  c.restore();
  if(K.back!=='none') shape([[p.c[0]-50*p.tw*F-6,p.c[1]-28,24*F],[p.c[0],p.c[1]-46,32],[p.c[0]+48*p.tw*F,p.c[1]-34,23*F]],K.red,4);else shape([[p.c[0]-58*p.tw*F,p.c[1]-14,34],[p.c[0]-34*p.tw*F,p.c[1]-34,30]],K.behind,4);
  if(armed) weapon(T,G,p.a,K,{side:-1,snapped});
  const e1=joint(s1,G,158,152,p.a<-1||p.a>2.4&&p.g[0]<p.c[0]?1:-1),arm=[[...s1,43*F],[mix(s1[0],e1[0],.5),mix(s1[1],e1[1],.5),39*F],[...e1,33*F],[mix(e1[0],G[0],.6),mix(e1[1],G[1],.6),29*F],[mix(e1[0],G[0],.9),mix(e1[1],G[1],.9),21*F]];
  for(const g of [G2,G]){dot(T,g[0],g[1],27,E);dot(T,g[0],g[1],22,flat&&K.mode==='dark'?K.body:K.skin);for(const o of [-9,0,9]) T.ink([[g[0]+ax[0]*o-ax[1]*18,g[1]+ax[1]*o+ax[0]*18],[g[0]+ax[0]*o+ax[1]*8,g[1]+ax[1]*o-ax[0]*8]],2.6,E,{dry:0});}
  shape(arm,K.body);lit(arm,-.9);
}

/** One drawing of an empty hood in a heavy cloak. pose: hip, chest, hood [x,y,turn], hand, a the weapon's angle, hem [drag, lift, spread]. */
export function cloaked(c,p,t,look=LOOKS.hood,{nib=1,snapped=false,armed=true}={}) {
  const T=tools(c,nib),K=look,E=K.edge,flat=Boolean(K.mode),[hx,hy]=p.hip,[cx,cy]=p.chest,l=Math.hypot(cx-hx,cy-hy)||1,n=[-(cy-hy)/l,(cx-hx)/l],P=(b,w,v=0)=>[b[0]+n[0]*w,b[1]+n[1]*w+v],[sx,up,wide]=p.hem,flap=k=>16*Math.sin(t*9+k)*(up?2.4:.6),[gx,gy]=p.hand,ax=[Math.cos(p.a),Math.sin(p.a)];
  if(armed) weapon(T,p.hand,p.a,K,{snapped});
  const L=[-250-wide+sx,-up*.6],R=[250+wide+sx*.7,-up],hem=[];for(let i=0;i<=16;i++){const u=i/16;hem.push([mix(L[0],R[0],u)+flap(i),mix(L[1],R[1],u)-6-34*Math.abs(noise(i*1.7+t*3,4))+(up?20*noise(i,7):0)]);}
  const d=closed([...soft([L,[mix(L[0],hx-190,.55)+sx*.25,mix(L[1],hy,.5)],P(p.hip,-176),P(p.chest,-172,34),P(p.chest,-128,-44),P(p.chest,0,-84),P(p.chest,128,-44),P(p.chest,172,34),P(p.hip,176),[mix(R[0],hx+190,.55)+sx*.25,mix(R[1],hy,.5)],R]),...hem.reverse()]);
  T.line(d,9,E);T.fill(d,K.body);if(!flat) T.inside(d,()=>{for(let i=0;i<14;i++){const u=i/13,m=P(p.hip,mix(-165,165,u));T.ink([P(p.chest,mix(-150,150,u)),[m[0]+18*noise(i,2),m[1]],[mix(L[0],R[0],u)+flap(i),-10]],4+7*rnd(i),i%3?K.behind:K.lit,{dry:.5,k:i});}T.ink([P(p.chest,-168,40),P(p.hip,-170),[mix(L[0],hx-180,.4),-200]],13,K.lit,{dry:.2});});
  c.save();c.translate(p.hood[0],p.hood[1]);c.rotate(p.hood[2]);
  if(K.crown) for(let i=0;i<5;i++){const x=-78+38*i,h=[118,96,132,92,110][i],s=closed([[x-17,-64-18*Math.sin(i/4*3.14)],[x-6+(i-2)*7,-84-h],[x+17,-60-18*Math.sin(i/4*3.14)]]);T.line(s,8,E);T.fill(s,flat?K.body:K.steel);}
  const h=closed(soft([[-88,150],[-104,30],[-84,-64],[-10,-142],[74,-96],[104,10],[112,140],[0,176],[-88,150]].map(([x,y])=>[x,K.crown&&y<-90?y*.72:y])));T.line(h,9,E);T.fill(h,K.body);
  T.fill(closed(soft([[-78,56],[-74,-26],[-34,-84],[14,-28],[8,62],[-30,100],[-78,56]])),K.mode==='hit'?'#ffffff':'#050406');T.ink([[-84,60],[-80,-34],[-34,-96]],6,flat?E:K.lit,{dry:.1});if(K.crown) T.ink([[-96,-46],[-40,-78],[30,-80],[92,-50]],13,flat?E:K.steel,{dry:0});
  if(K.mode!=='hit') for(const e of [-56,-18]) T.ink([[e-12,-4+(e+56)*.1],[e+11,4-(e+18)*.05]],7,K.eyes,{dry:0});c.restore();
  const s=P(p.chest,-122,20),reach=Math.max(150,Math.hypot(gx-s[0],gy-s[1])*.53),e=joint(s,p.hand,reach,reach,-1);
  for(const [w,col] of [[7,E],[0,flat?K.body:K.behind]]) T.fill(bough(soft([[...s,58+w],[mix(s[0],e[0],.6),mix(s[1],e[1],.6),54+w],[...e,50+w],[mix(e[0],gx,.4),mix(e[1],gy,.4),52+w],[mix(e[0],gx,.8),mix(e[1],gy,.8),60+w],[mix(e[0],gx,.92),mix(e[1],gy,.92),40+w]])),col);
  dot(T,gx,gy,38,E);dot(T,gx,gy,32,flat?K.body:K.steel);for(const o of [-14,0,14]) T.ink([[gx+ax[0]*o-20,gy+ax[1]*o-14],[gx+ax[0]*o+18,gy+ax[1]*o+12]],4,E,{dry:0});
}

/* The attacker's drawings. wind: getting ready, then held. rush: up to the blow. hit: the blow itself. after: past the enemy.
 * Each entry is [second, drawing]; cams follow [x, zoom] for each drawing in the rush. */
const still={p:[0,-425],c:[4,-645],h:[22,-778,0],f1:[-88,0],f2:[84,0],g:[92,-452],a:1.02,hair:[2.2,.5],scarf:[2.75,.4],tail:[1.9,.3],tw:.6};
const settled={p:[716,-405],c:[742,-622],h:[776,-750,.22],f1:[610,0],f2:[850,0],g:[628,-470],a:2.55,hair:[1.9,.3],scarf:[2.4,.5],tail:[2.0,.4],tw:.8};
export const STRIKES={
  // Up in the air and down with everything
  leap:{sweep:2.2,wind:[[0,1],[.1,2]],rush:[[0,3],[.083,4],[.167,5],[.25,6]],hit:7,after:[[0,8],[.3,9]],cams:{3:[250,.92],4:[390,.84],5:[560,.8],6:[720,.84]},poses:[still,
    {p:[-34,-345],c:[14,-556],h:[62,-672,.08],f1:[-190,0],f2:[122,0],g:[-6,-486],a:2.55,hair:[2.6,.5],scarf:[3.0,.5],tail:[2.2,.3],tw:.9},
    {p:[-84,-318],c:[-112,-540],h:[-54,-655,-.05],f1:[-262,0],f2:[96,0],g:[-205,-668],a:-2.62,hair:[2.0,.7],scarf:[2.3,.8],tail:[1.8,.5],tw:1.2},
    {p:[118,-392],c:[196,-598],h:[270,-700,.12],f1:[-226,-14],f2:[330,-120],g:[70,-770],a:-2.75,hair:[3.0,-.3],scarf:[3.1,-.3],tail:[2.95,-.2],tw:1.0},
    {p:[240,-462],c:[318,-670],h:[390,-774,.1],f1:[-90,-130],f2:[470,-215],g:[210,-935],a:-2.35,hair:[2.9,-.4],scarf:[3.0,-.45],tail:[2.85,-.3],tw:.9},
    {p:[372,-498],c:[452,-712],h:[518,-818,.16],f1:[60,-250],f2:[566,-250],g:[486,-985],a:-1.75,hair:[2.7,-.5],scarf:[2.8,-.6],tail:[2.7,-.4],tw:.7},
    {p:[500,-450],c:[622,-650],h:[702,-745,.24],f1:[140,-170],f2:[760,-150],g:[800,-800],a:-.85,hair:[-3.0,-.5],scarf:[-3.05,-.5],tail:[3.05,-.4],tw:.6},
    {p:[600,-350],c:[752,-520],h:[838,-606,.3],f1:[222,-8],f2:[846,0],g:[1010,-520],a:.42,hair:[-2.75,-.5],scarf:[-2.85,-.5],tail:[-2.9,-.3],tw:.5},
    {p:[700,-268],c:[846,-420],h:[930,-496,.42],f1:[330,0],f2:[968,0],g:[930,-212],a:2.75,hair:[-2.1,-.9],scarf:[-2.3,-1],tail:[-2.7,-.5],tw:.4},
    {p:[716,-232],c:[782,-440],h:[838,-548,.34],f1:[452,0],f2:[884,0],g:[640,-330],a:2.86,hair:[1.75,.25],scarf:[2.3,.5],tail:[2.1,.4],tw:.8}]},
  // Low along the ground, then up through them
  rise:{sweep:1.7,wind:[[0,1],[.1,2]],rush:[[0,3],[.125,4]],hit:5,after:[[0,6],[.34,7]],cams:{3:[300,.9],4:[620,.84]},poses:[still,
    {p:[-20,-330],c:[34,-532],h:[98,-636,.15],f1:[-200,0],f2:[130,0],g:[-70,-420],a:2.75,hair:[2.7,.4],scarf:[3.0,.4],tail:[2.3,.3],tw:.9},
    {p:[-60,-262],c:[-6,-460],h:[70,-552,.12],f1:[-280,0],f2:[124,0],g:[-160,-318],a:2.95,hair:[2.3,.6],scarf:[2.6,.6],tail:[2.2,.4],tw:1.15},
    {p:[150,-300],c:[272,-470],h:[362,-546,.28],f1:[-190,-12],f2:[356,-34],g:[110,-318],a:2.82,hair:[-3.05,-.3],scarf:[-3.05,-.3],tail:[3.1,-.2],tw:.9},
    {p:[400,-296],c:[516,-474],h:[602,-556,.24],f1:[90,-60],f2:[616,0],g:[610,-322],a:.62,hair:[-3.0,-.3],scarf:[-3.0,-.3],tail:[-3.05,-.2],tw:.8},
    {p:[600,-396],c:[716,-600],h:[776,-716,-.12],f1:[285,0],f2:[820,0],g:[980,-700],a:-.62,hair:[2.5,-.3],scarf:[2.7,-.4],tail:[2.75,-.3],tw:.6},
    {p:[690,-408],c:[784,-618],h:[830,-745,-.3],f1:[452,-16],f2:[868,0],g:[894,-893],a:-1.75,hair:[2.0,-.3],scarf:[2.3,-.3],tail:[2.3,-.2],tw:.9},settled]},
  // Everything behind the point
  thrust:{line:true,wind:[[0,1],[.1,2]],rush:[[0,3],[.125,4]],hit:5,after:[[0,6],[.42,7]],cams:{3:[300,.9],4:[620,.84]},poses:[still,
    {p:[-20,-380],c:[0,-592],h:[54,-714,.05],f1:[-170,0],f2:[122,0],g:[-60,-590],a:.04,hair:[2.4,.4],scarf:[2.8,.4],tail:[2.1,.3],tw:.9},
    {p:[-84,-308],c:[-92,-524],h:[-24,-634,.06],f1:[-276,0],f2:[112,0],g:[-236,-552],a:-.02,hair:[2.0,.6],scarf:[2.3,.7],tail:[1.9,.5],tw:1.2},
    {p:[130,-338],c:[238,-524],h:[324,-612,.18],f1:[-210,-12],f2:[384,-90],g:[150,-548],a:0,hair:[-3.05,-.2],scarf:[-3.05,-.2],tail:[3.1,-.2],tw:1.0},
    {p:[380,-326],c:[512,-500],h:[604,-582,.22],f1:[60,-60],f2:[644,-50],g:[580,-552],a:0,hair:[-3.0,-.2],scarf:[-3.05,-.2],tail:[-3.1,-.2],tw:.8},
    {p:[600,-306],c:[752,-470],h:[846,-548,.28],f1:[196,0],f2:[874,0],g:[1030,-560],a:-.05,hair:[-2.95,-.2],scarf:[-3.0,-.2],tail:[-3.05,-.2],tw:.45},
    {p:[660,-288],c:[806,-456],h:[900,-534,.3],f1:[270,0],f2:[930,0],g:[1070,-548],a:-.03,hair:[-2.6,-.6],scarf:[-2.7,-.6],tail:[-2.9,-.4],tw:.45},settled]},
};
/* The other one's drawings, before, during and after. Whoever is hit needs these as much as the attacker does. */
export const HURT={
  cloak:{
    stand:{hip:[0,-480],chest:[0,-835],hood:[-14,-985,0],hand:[-236,-590],a:-1.57,hem:[0,0,0]},
    wake:{hip:[14,-470],chest:[-34,-820],hood:[-84,-960,-.16],hand:[-262,-700],a:-1.8,hem:[10,0,20]},
    raise:{hip:[34,-500],chest:[74,-880],hood:[34,-1040,-.05],hand:[170,-1190],a:-.5,hem:[-40,0,30]},
    chop:{hip:[-30,-450],chest:[-110,-800],hood:[-200,-925,-.32],hand:[-250,-1120],a:-2.0,hem:[70,0,40]},
    hit:{hip:[200,-470],chest:[80,-760],hood:[-90,-800,-.95],hand:[-300,-1000],a:-2.2,hem:[190,40,40]},
    thrown:{hip:[210,-500],chest:[320,-800],hood:[425,-930,.62],hand:[70,-1090],a:-2.5,hem:[-190,70,30]},
    reel:{hip:[230,-430],chest:[285,-770],hood:[320,-925,.3],hand:[60,-690],a:-4.08,hem:[60,0,60]},
    sag:{hip:[250,-380],chest:[225,-705],hood:[165,-835,-.3],hand:[40,-400],a:-4.53,hem:[20,0,70]},
  },
  person:{
    stand:still,
    wake:{p:[-6,-408],c:[14,-624],h:[48,-752,.06],f1:[-110,0],f2:[100,0],g:[110,-520],a:-.9,hair:[2.2,.4],scarf:[2.7,.4],tail:[1.9,.3],tw:.7},
    raise:{p:[-24,-404],c:[-30,-624],h:[14,-752,-.04],f1:[-140,0],f2:[104,0],g:[-96,-800],a:-2.3,far:-1,hair:[2.0,.5],scarf:[2.4,.6],tail:[1.8,.4],tw:1.1},
    chop:{p:[56,-384],c:[116,-592],h:[186,-702,.2],f1:[-140,0],f2:[200,0],g:[196,-850],a:-1.35,far:-1,hair:[2.7,.2],scarf:[2.9,.2],tail:[2.4,.2],tw:.8},
    hit:{p:[-104,-396],c:[-14,-560],h:[82,-606,.8],f1:[-70,0],f2:[104,-24],g:[190,-740],a:-1.0,far:-1,hair:[-.5,.6],scarf:[-.3,.5],tail:[.4,.4],tw:.6},
    thrown:{p:[-214,-380],c:[-312,-574],h:[-388,-678,-.7],f1:[-270,0],f2:[0,-96],g:[-160,-880],a:-2.0,hair:[.9,.5],scarf:[.5,.5],tail:[.9,.4],tw:1.1},
    reel:{p:[-236,-350],c:[-276,-564],h:[-262,-694,-.12],f1:[-340,0],f2:[-100,0],g:[-130,-470],a:.8,hair:[1.9,.3],scarf:[2.2,.5],tail:[1.8,.3],tw:.9},
    sag:{p:[-250,-214],c:[-212,-428],h:[-150,-542,.45],f1:[-420,0],f2:[-110,0],g:[-60,-176],a:.3,hair:[1.3,.2],scarf:[1.7,.3],tail:[1.8,.3],tw:.8},
    down:{p:[-214,-72],c:[0,-74],h:[136,-66,1.42],f1:[-620,0],f2:[-590,0],g:[214,-34],a:.02,hair:[3.0,.1],scarf:[3.0,.1],tail:[3.1,.1],tw:.5},
  },
};
export const blend=(p,q,v)=>Object.fromEntries(Object.keys(p).map(k=>[k,k==='far'?p[k]:Array.isArray(p[k])?p[k].map((n,i)=>mix(n,q[k][i],v)):mix(p[k],q[k],v)]));
/** The pose at t from marks [second, name]: he leaves each one fast and settles slowly. */
export const poseAt=(set,marks,t)=>{let i=0;while(i<marks.length-1&&t>=marks[i+1][0]) i++;const n=marks[i+1];if(!n) return set[marks[i][1]];const u=clamp((t-marks[i][0])/(n[0]-marks[i][0]));return blend(set[marks[i][1]],set[n[1]],1-(1-u)**3);};
