/* One big blow as a ready-made scene: stillness, an eye, the wind-up, the enemy's own attack, the leap, the hit in black, white
 * and red, silence, and the end of whoever was hit. Choose who, how and where; everything else follows.
 *   import {duel,LOOKS} from '../../core/runtime/rough-duel.js';
 *   export const draw=duel({hero:{...LOOKS.shieldmaiden},foe:{...LOOKS.wraith},strike:'rise',sky:'storm',end:'split',from:'eye'});
 * strike  leap (down from the air), rise (low, then up through them), thrust (the point)
 * foe     any look; kind 'cloak' is the empty hood, the others are people
 * end     split (cut in two, then ash) and crumble (ash) for the hood; fall (to the knees, then down) for people
 * sky     ember, storm, moon, dawn, or your own {wash:[4 colours, light to dark],sun,glint,land,mark}
 * from    still, eye, wind, foe, rush: leaves out what comes before. LENGTH[from] is how long the rest needs; a longer shot holds the end.
 * The pieces are exported too, for your own scenes: trail, rays, cracks, shards, cutInTwo, crumble, duelSky, eyeShot.
 * Once per short: the flash and the stop lose their force when repeated. */
import {tools,wiped,closed,bough,supple,rnd,mix,noise,INK,redrawn} from './rough-brush.js';
import {LOOKS,STRIKES,HURT,REACH,inked,duelist,cloaked,weaponHead,blend,poseAt} from '../characters/rough-duelists.js';
export {LOOKS,STRIKES,HURT,duelist,cloaked,weaponHead,inked,blend,poseAt};
const soft=q=>supple(supple(q)),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),RED='#d3140c',BLACK='#0b090b';
export const SKIES={
  ember:{wash:['#f0a45a','#c9512f','#6f2229','#22121d'],sun:'#f7dfa6',glint:'#d9713c',land:'#1c1219',mark:'#a5442c'},
  storm:{wash:['#b9c4bd','#6f8488','#39464f','#151a22'],sun:'#e9ead6',glint:'#8fa3a2',land:'#14171c',mark:'#5f7274'},
  moon:{wash:['#8f9bc0','#4a4f7c','#2a2748','#0f0d1c'],sun:'#eef0e4',glint:'#8d93b8',land:'#0f0e19',mark:'#5b5f8c'},
  dawn:{wash:['#fbe3ae','#e7a768','#a86a5c','#41303f'],sun:'#fff4cf',glint:'#e39a55',land:'#2a1f22',mark:'#c08347'},
};
/** The land with a huge sun behind it. sky moves the middle of the light sideways. */
export function duelSky(T,t,name='ember',{sun=[540,900,330],y=1330,sky=0}={}) {
  const S=typeof name==='string'?SKIES[name]:name,c=T.c,flat='M-4000 -4000H7000V6000H-4000Z';T.fill(flat,S.wash[3]);
  c.save();c.translate(sky,0);wiped(c,'duel'+S.wash.join(''),[[0,S.wash[0]],[.3,S.wash[1]],[.62,S.wash[2]],[1,S.wash[3]]],{x:-1200,y:-1200,W:3500,H:3400},(x,z)=>Math.hypot((x-540)*.8,z-960)/1350);c.restore();
  const o=new Path2D();o.arc(...sun,0,7);T.fill(o,S.sun);for(let i=0;i<9;i++){const z=sun[1]+sun[2]*(.1+.1*i);T.ink([[sun[0]-sun[2]*1.1,z],[sun[0],z-6],[sun[0]+sun[2]*1.1,z+5]],3+2.2*i,S.glint,{dry:.8,k:i});}
  const land=closed([[-4000,y],[540,y-8],[7000,y],[7000,6000],[-4000,6000]]);T.fill(land,S.land);T.inside(land,()=>{T.stain(-1400,y-40,4800,1800,.8);for(let i=0;i<110;i++){const v=rnd(i)**1.7,X=-900+3700*rnd(i+3),z=y+8+620*v;T.ink([[X,z],[X+70+90*v,z-5],[X+150+200*v,z+3]],2+9*v,i%3?INK:S.mark,{dry:.8,k:i});}});
  for(let i=0;i<90;i++){const X=-500+2900*rnd(i+9),h=50+90*rnd(i+4),z=y+20+40*rnd(i),s=Math.sin(t*5+X*.01);T.ink([[X,z],[X-10-8*s,z-h*.6],[X-34-20*s,z-h]],4,S.land,{dry:0,k:i});}
}
/** The blade's path between two drawings: a crescent whose outer edge follows the tip, round x,y from [angle, distance] to [angle, distance]. */
export function trail(T,[x,y],[a0,r0],[a1,r1],thick,col,line) {const o=[],n=[],R=u=>mix(r0,r1,u);for(let j=0;j<=24;j++){const u=j/24,e=mix(a0,a1,u),w=thick*Math.sin(Math.PI*Math.min(1,.04+u*.9))*(.25+.75*u);o.push([x+Math.cos(e)*R(u),y+Math.sin(e)*R(u)]);n.unshift([x+Math.cos(e)*(R(u)-w),y+Math.sin(e)*(R(u)-w)]);}
  const d=closed([...o,...n]);T.fill(d,col);T.inside(d,()=>{for(let j=1;j<7;j++) T.ink([.1,.3,.5,.7,.9].map(u=>{const e=mix(a0,a1,u);return [x+Math.cos(e)*(R(u)-36*j),y+Math.sin(e)*(R(u)-36*j)];}),4,line,{dry:.9,k:j});});}
/** The same, worked out from the drawing before and this one. A thrust leaves a straight line; sweep is the least it turns. */
export function trailOf(T,was,now,look,thick,col,line,straight=false,sweep=0) {
  const r=REACH[look.weapon],tip=p=>[p.g[0]+Math.cos(p.a)*r,p.g[1]+Math.sin(p.a)*r],A=tip(was),B=tip(now),C=[now.c[0],now.c[1]];
  if(straight){const q=[A[0]-420,A[1]+10],n=[];for(let i=0;i<=8;i++){const u=i/8;n.push([mix(q[0],B[0]-30,u),mix(q[1],B[1],u),Math.max(1,thick*.3*Math.sin(Math.PI*Math.min(1,.05+u*.8))*(.3+.7*u))]);}T.fill(bough(n),col);T.ink(n.map(([x,y])=>[x,y-4]),5,line,{dry:.8});return;}
  const pol=p=>[Math.atan2(p[1]-C[1],p[0]-C[0]),Math.hypot(p[0]-C[0],p[1]-C[1])],a=pol(A),b=pol(B);while(a[0]-b[0]>Math.PI) a[0]-=2*Math.PI;while(b[0]-a[0]>Math.PI) a[0]+=2*Math.PI;const d=Math.sign(b[0]-a[0]),far=Math.max(Math.abs(b[0]-a[0])*.88,sweep);
  // Nothing of it shows under the ground
  T.c.save();T.c.clip(new Path2D('M-9000 -9000H9000V6H-9000Z'));trail(T,C,[b[0]-d*far,Math.max(a[1],b[1]*.8)],b,thick,col,line);T.c.restore();
}
/** Wedges flying out from the blow, leaving its middle clear. */
export const rays=(T,x,y,r,n,col,k=0)=>{for(let i=0;i<n;i++){const a=i/n*6.283+.2*rnd(i+k),q=r*(1+.5*rnd(i*3+k)),w=.012+.035*rnd(i+k*2);T.fill(closed([[x+Math.cos(a)*q,y+Math.sin(a)*q],[x+Math.cos(a-w)*4200,y+Math.sin(a-w)*4200],[x+Math.cos(a+w)*4200,y+Math.sin(a+w)*4200]]),col);}};
/** The ground gives way: cracks run out from x,y; v is 0 to 1. */
export const cracks=(T,x,y,v,col,{n=11,s=1}={})=>{for(let i=0;i<n;i++){const a=.12+2.9*i/(n-1),q=[[x,y]];for(let j=1;j<6;j++){const l=s*(150+130*rnd(i))*j*(.35+.65*Math.sqrt(v));q.push([x+Math.cos(a)*l*1.5+50*noise(j*2.3,i),y+Math.sin(a)*l*.62+34*noise(j*1.7,i+4)]);}T.fill(bough(q.map(([X,Y],j)=>[X,Y,Math.max(1,(13-2.3*j)*(.6+rnd(i)))])),col);}};
const lump=(T,x,y,z,a,j,col)=>T.fill(closed([0,1,2,3,4].map(m=>{const e=m*1.257+a;return [x+Math.cos(e)*z*(.6+.6*rnd(j+m)),y+Math.sin(e)*z*.75];})),col);
/** Splinters thrown out from x,y, and stones that jump from the ground at height g. */
export function shards(T,x,y,g,v,cols,{n=60,stones=20}={}) {
  for(let j=0;j<n;j++){const a=-2.4+3.6*rnd(j),r=170+(500+1300*rnd(j+5))*Math.sqrt(v),X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r,l=30+110*rnd(j+8);T.ink([[X,Y],[X+Math.cos(a)*l,Y+Math.sin(a)*l]],5+22*rnd(j+2),cols[j%3?0:1],{dry:0,k:j});}
  for(let j=0;j<stones;j++) lump(T,x-660+1280*rnd(j+3),g-(80+420*rnd(j+6))*Math.sin(Math.min(1.57,v*1.8)),14+44*rnd(j+9),j+v*2,j,cols[0]);
}
/** Whatever body() draws, cut in two along a line through x,y; the upper part slides off as cut goes from 0 to 1. */
export function cutInTwo(c,x,y,cut,body,{slope=.42,col='#ffb45a',w=10,wide=196}={}) {
  if(cut<=0) return body();const T=tools(c),line=X=>y+slope*(X-x),far=2600,go=cut*cut;
  for(const top of [false,true]){c.save();const e=top?-1:1;if(top){c.translate(150*go,330*go);c.translate(x,y);c.rotate(.55*go);c.translate(-x,-y);}c.save();c.clip(new Path2D(closed([[x-far,line(x-far)],[x+far,line(x+far)],[x+far,e*far*2],[x-far,e*far*2]])));body();c.restore();T.ink([[x-wide,line(x-wide)],[x,line(x)],[x+wide,line(x+wide)]],w,col,{dry:0});c.restore();}
}
/** Something about 300 wide and 760 tall, standing at x, bursts into ash on the wind; b is seconds since it burst. */
export function crumble(T,x,b,t,{col='#0f0b12',hot=['#ff7a3a','#ffd98a'],streak=['#1c1219','#f7dfa6']}={}) {
  if(b<0) return;const g=clamp(b/.5);for(let j=0;j<260;j++){const v=clamp(b*1.25-.1*rnd(j+3)),e=-3+3.3*rnd(j+11),q=(1-(1-v)**3)*(300+900*rnd(j+6)),z=(14+52*rnd(j+5)**2)*(1-v);if(z>1.5) lump(T,x+300*(rnd(j)-.5)+Math.cos(e)*q+900*v*v*rnd(j+13),-760*rnd(j+8)-60+Math.sin(e)*q*.7+240*v*v,z,j+t*5,j,j%4?col:j%8?hot[0]:hot[1]);}
  for(let j=0;j<22;j++){const y=-60-980*rnd(j),X=x-25+(200+2400*g)*rnd(j+4);T.ink([[X,y],[X+240,y-14],[X+520,y+6]],(4+12*rnd(j+2))*(1-g)+.01,streak[j%2],{dry:.7,k:j});}
}
/** Dust and clods kicked up at x,y; u runs 0 to 1. */
const dust=(T,x,y,u,{s=1,col,seed=1,n=18}={})=>{if(u<=0||u>=1) return;for(let i=0;i<n;i++){const e=-Math.PI*(.04+.92*rnd(i+seed)),r=s*(50+280*rnd(i+seed+3))*(1-(1-u)**3),X=x+Math.cos(e)*r*1.25,Y=y+Math.sin(e)*r*.7+110*s*u*u,l=s*(24+60*rnd(i+5))*(1-u);T.ink([[X,Y],[X+Math.cos(e)*l*.5,Y+Math.sin(e)*l*.4],[X+Math.cos(e)*l,Y+Math.sin(e)*l*.6]],s*(5+12*rnd(i+8))*(1-u*.7),i%3?col:INK,{dry:.4,k:i});}};
/** An eye fills the picture and narrows as u goes 0 to 1; mirror(c) draws, on 0,0 and about 1000 tall, what stands in it. */
export function eyeShot(T,t,u,look,mirror,{iris=look.iris,light='#f7dfa6'}={}) {
  const c=T.c,shut=clamp((u-.52)/.16),lid=mix(118,52,shut*shut*(3-2*shut)),hair=look.hairs;T.fill('M-1400 -400H2600V2400H-1400Z',look.skin);T.stain(-1400,-400,4000,2800,.55);
  T.fill(closed(soft([[-1400,1180],[60,1150],[330,1250],[700,1290],[1100,1160],[2600,1300],[2600,2600],[-1400,2600],[-1400,1180]])),look.shade);
  const E=[540,985],l=[[95,1010],[300,E[1]-lid*.8],[560,E[1]-lid*1.12],[800,E[1]-lid*.72],[1010,955]],w=[[1010,955],[840,E[1]+58],[560,E[1]+88],[300,E[1]+66],[95,1010]],top=soft(l),d=closed([...top,...soft(w)]);
  T.fill(d,'#fbf1dc');T.inside(d,()=>{const q=(r,col,x=0,y=0)=>{const o=new Path2D();o.arc(E[0]+26+x,E[1]-18+y,r,0,7);T.fill(o,col);};q(128,INK);q(116,iris[0]);for(let i=0;i<26;i++){const a=i/26*6.283;T.ink([[566+Math.cos(a)*52,967+Math.sin(a)*52],[566+Math.cos(a)*108,967+Math.sin(a)*108]],4,iris[1+(i+1)%2],{dry:.2,k:i});}q(56,INK);
    c.save();c.translate(566,1012);c.scale(.068,.068);mirror(c,light);c.restore();q(15,'#ffffff',-58,-52);c.save();c.globalAlpha=.44;T.fill(closed([...top.map(([x,y])=>[x,y+34]),[1010,900],[95,900]]),look.shade);c.restore();});
  T.ink(l,24,INK,{dry:0});T.ink([[1010,955],[1070,930],[1160,925]],15,INK,{dry:0});T.ink(w,8,INK,{dry:.2});for(let i=0;i<8;i++){const x=640+52*i,y=E[1]-lid*(1.06-.13*i);T.ink([[x,y],[x+26,y-26],[x+62,y-46-3*i]],8,INK,{dry:0,k:i});}
  const by=mix(700,775,shut);T.fill(bough(soft([[40,by+110,16],[300,by+62,46],[640,by-20,42],[930,by-50,26],[1130,by-6,6]])),hair);T.ink([[60,by+190],[36,by+130],[60,by+70]],6,look.shade,{dry:0});
  if(['tail','loose','short'].includes(look.hair)) for(let i=0;i<9;i++){const x=1130-150*i*(i%2?1:.45),s=70*Math.sin(t*6+i)+260*u;T.ink([[x+200,-420],[x+60-s*.3,300],[x-60-s,(look.hair==='short'?640:900)+90*(i%3)]],9+9*rnd(i),hair,{dry:0,k:i});}
  T.fill(closed([[-1400,-900],[2600,-900],[2600,mix(120,420,shut)],[-1400,mix(80,380,shut)]]),INK);T.fill(closed([[-1400,mix(1840,1560,shut)],[2600,mix(1800,1520,shut)],[2600,3200],[-1400,3200]]),INK);
}

const CUTS={still:0,eye:1.1,wind:1.75,foe:2.17,rush:2.46,dark:2.79,hit:2.87,after:3.25},FULL=5.9,SPOT=1190,Y=1420;
export const LENGTH=Object.fromEntries(['still','eye','wind','foe','rush'].map(k=>[k,+(FULL-CUTS[k]).toFixed(2)]));
const pick=(list,t)=>{let i=0;list.forEach(([a],j)=>{if(t>=a-.002) i=j;});return [list[i][1],t-list[i][0],i];};
/** The scene. Returns draw(c,{t,length,W,H}). */
export function duel({hero=LOOKS.wanderer,foe=LOOKS.hood,strike='leap',sky='ember',end,from='still'}={}) {
  const A=STRIKES[strike],cloak=foe.kind==='cloak',set=HURT[cloak?'cloak':'person'],S=typeof sky==='string'?SKIES[sky]:sky,how=end??(cloak?'split':'fall');
  if(!A||!S||!(from in LENGTH)) throw Error(`duel: unknown strike, sky or start (${strike}, ${sky}, ${from})`);
  if(cloak?!['split','crumble'].includes(how):how!=='fall') throw Error('duel: an empty hood can split or crumble; a person falls');
  // A person is drawn facing right, so as the enemy they are turned round
  const other=(c,p,t,look,o={})=>{if(cloak) return cloaked(c,p,t,look,o);c.save();c.scale(-1.12,1.12);duelist(c,p,t,look,o);c.restore();},P=n=>A.poses[n],hand=p=>cloak?p.hand:[-1.12*p.g[0],1.12*p.g[1]];
  return function draw(c,{t:now,W,H}) {
    const t=Math.min(FULL-.02,Math.floor((now+CUTS[from])*24+.001)/24),live=now+CUTS[from],tall=W<H,k=tall?W/1080:H/1240,T=tools(c),flip=Math.floor(t*24)%2?1:-1,back=(o={})=>duelSky(T,live,S,o);
    const shot=(fn,{zoom=1,x=540,y=960,tilt=0,shake=0}={})=>{c.save();c.fillStyle=INK;c.fillRect(0,0,W,H);c.imageSmoothingQuality='high';c.translate(W/2,H/2);c.scale(k*zoom,k*zoom);c.rotate(tilt+shake*.0006*flip);c.translate(-x+shake*flip,-(tall?y:y+130)+shake*.7*(Math.floor(t*12)%2?1:-1));redrawn(Math.floor(live*6)%3,fn);c.restore();};
    const place=(x,y,s,fn)=>{c.save();c.translate(x,y);c.scale(s,s);fn();c.restore();},ground=fn=>place(0,Y,1,fn),enemy=(p,look=foe,o)=>place(SPOT,0,1,()=>other(c,p,live,look,o));
    if(t<CUTS.eye) return shot(()=>{back();place(755,1372,.5,()=>other(c,poseAt(set,[[0,'stand'],[.62,'stand'],[.95,'wake']],t),live,foe,{nib:1.4}));place(255,1376,.52,()=>duelist(c,P(0),live,hero,{nib:1.4}));},{zoom:mix(1,1.09,t/CUTS.eye),y:1000});
    if(t<CUTS.wind){const u=(t-CUTS.eye)/(CUTS.wind-CUTS.eye);return shot(()=>eyeShot(T,t,u,hero,(g,light)=>other(g,blend(set.wake,set.raise,clamp(u*1.5)),t,{...foe,body:light,behind:INK,lit:INK,skin:light,shade:light,hairs:light,steel:light,boot:light,red:light,edge:light},{nib:2}),{light:S.sun}),{zoom:mix(1,1.05,u)});}
    if(t<CUTS.foe){const [i,since,n]=pick(A.wind,t-CUTS.wind);return shot(()=>{back({sun:[-20,840,400],y:Y-20});ground(()=>duelist(c,P(i),live,hero));},{x:n?-110:-10,y:Y-560,zoom:n?.98+.14*(since/.32)**2:.96,tilt:n?-.05:0,shake:n?5*since/.32:0});}
    // The enemy is no post: seen from low down, their own weapon comes round
    if(t<CUTS.rush){const s=t-CUTS.foe,p=poseAt(set,[[0,'raise'],[.08,'raise'],[.3,'chop']],s),e=clamp((s-.12)/.14);return shot(()=>{back({sun:[540,900,520],y:2050});place(cloak?640:560,2090,cloak?1.12:1.45,()=>{if(s>.12&&cloak) trail(T,[-20,-900],[-.55,760],[mix(-.7,-2,e),700],190,S.sun,S.glint);other(c,p,live,foe,{nib:.9});});},{zoom:1+.3*s,tilt:.09,y:930,shake:6});}
    if(t<CUTS.dark){const [i,,n]=pick(A.rush,t-CUTS.rush),cam=A.cams[i];return shot(()=>{back({sun:[cam[0]+60,840,400],y:Y-20});for(let j=0;j<46;j++){const y=Y-1500*rnd(j+i*9),x=cam[0]-1000+1700*rnd(j*3+i);T.ink([[x,y+90],[x+320,y+36],[x+700,y]],3+14*rnd(j),j%3?S.land:S.sun,{dry:.8,k:j});}
      ground(()=>{enemy(set.chop);if(!n) dust(T,-220,0,.35,{s:1.5,col:S.mark,seed:3});if(n&&(strike!=='leap'||n>1)) trailOf(T,P(i-1),P(i),hero,170+30*n,S.sun,S.glint,A.line);duelist(c,P(i),live,hero);});},{x:cam[0],y:Y-560,zoom:cam[1],tilt:.07+.015*n,shake:4});}
    const p7=P(A.hit),HX=SPOT+20,HY=Y-640,cutAt=p=>[mix(p.hip[0],p.chest[0],.55),mix(p.hip[1],p.chest[1],.55)],slope=strike==='rise'?-.42:.42,parts=(p,cut,look,o)=>cloak&&how==='split'?place(SPOT,0,1,()=>cutInTwo(c,...cutAt(p),cut,()=>other(c,p,live,look,o),{slope,col:look.mode?RED:foe.glow,w:look.mode?17:10+8*cut})):enemy(p,look,o);
    // Two drawings in the dark, close in: only shapes and the red of the blade
    if(t<CUTS.hit) return shot(()=>{T.fill('M-4000 -4000H7000V6000H-4000Z',BLACK);rays(T,HX,HY,520,26,'#ffffff',3);ground(()=>{enemy(blend(set.chop,set.hit,.5),inked(foe,'dark'));trailOf(T,P(A.hit-1),p7,hero,260,RED,'#ffffff',A.line,A.sweep);duelist(c,p7,live,inked(hero,'dark'));});},{x:HX-190,y:HY+40,zoom:1.22,tilt:.1});
    const flyer=(x,y,a,look)=>weaponHead(T,x,y,a,foe.weapon,look);
    if(t<CUTS.after){const s=t-CUTS.hit,v=clamp(s/.38),h=inked(hero,'hit'),f=inked(foe,'hit');return shot(()=>{T.fill('M-4000 -4000H7000V6000H-4000Z','#ffffff');rays(T,HX,HY,980-90*v,30,BLACK,Math.floor(t*12)%3);
        T.fill(closed([[-4000,Y+4],[SPOT-300,Y],[SPOT-60,Y+46],[SPOT+120,Y+40],[SPOT+380,Y-4],[7000,Y-6],[7000,6000],[-4000,6000]]),BLACK);cracks(T,SPOT-40,Y+44,v,'#ffffff');
        ground(()=>{parts(poseAt(set,[[0,'chop'],[.1,'hit'],[.6,'hit']],s+.05),.12,f,{snapped:true});flyer(SPOT-330+120*v,-1370-190*v,-2.6+2.2*v,{...f,steel:BLACK});trailOf(T,P(A.hit-1),p7,hero,330,RED,'#ffffff',A.line,A.sweep);duelist(c,p7,live,h);shards(T,HX,-640,0,v,[BLACK,RED]);});
      },{x:SPOT-300,y:Y-600,zoom:mix(.92,.72,1-(1-v)**4),tilt:.05-.03*v,shake:54*Math.exp(-s*7)});}
    // Straight through and past. Nothing moves; then the end comes behind the hero's back
    const s=t-CUTS.after,slide=1-Math.exp(-s*6.5),[i,,n]=pick(A.after,s),b=(live-CUTS.after)-1.62,X=mix(560,1290,slide)-(n?0:60),falls=how==='fall';
    return shot(()=>{back({sun:[1560,800,560],y:Y-20,sky:1000});ground(()=>{
      for(let j=0;j<16;j++) dust(T,mix(SPOT+150,X+700,rnd(j)),0,clamp((s-.25*rnd(j+2))/.8),{s:.9+.8*rnd(j+4),col:S.mark,seed:j,n:5});dust(T,SPOT-60,0,clamp(s/.7+.12),{s:2.2,col:S.glint,seed:21,n:26});T.ink([[SPOT+140,16],[mix(SPOT,X+700,.6),24],[X+420,14]],13,INK,{dry:.3});
      if(falls||b<.09){const p=poseAt(set,[[0,'hit'],[.22,'thrown'],[.62,'reel'],[1.15,'sag'],...(falls?[[1.5,'sag'],[1.95,'down']]:[]),[3,falls?'down':'sag']],s);parts(p,s<1.02?.05+.1*clamp(s/.9):mix(.2,1.02,clamp((s-1.02)/.56)),foe,{snapped:true});}
      // The end of the weapon comes down last and sticks
      const f=clamp(s/.92),land=SPOT-(falls?430:270);if(f<1&&-1560+1456*f*f<-60) flyer(mix(SPOT-210,land,f),-1560+1456*f*f,-.4+11*f,foe);else{flyer(land,foe.weapon==='sword'?-100:foe.weapon==='spear'?-60:-66,(foe.weapon==='sword'||foe.weapon==='spear'?1.75:2.75)+.12*Math.exp(-(s-.92)*8)*Math.sin((s-.92)*50),foe);if(foe.weapon==='sword'||foe.weapon==='spear') T.fill(closed([[land-90,-4],[land+90,-6],[land+110,190],[land-110,190]]),S.land);dust(T,land,0,(s-.86)/.5,{s:.9,col:S.mark,seed:8});}
      if(falls) dust(T,SPOT+60,0,(s-1.86)/.6,{s:1.8,col:S.mark,seed:31,n:24});else crumble(T,SPOT+225,b,live,{hot:[foe.eyes,foe.glow],streak:[S.land,S.sun]});
      // The blast throws hair and cloth forward
      const gust=!falls&&b>0?Math.exp(-b*2.6)*clamp(b/.06):0,p=P(i),turn=(q,to)=>[mix(q[0],to,gust),q[1]*(1-gust)];place(X,0,1,()=>duelist(c,gust?{...p,hair:turn(p.hair,-.25),scarf:turn(p.scarf,-.15),tail:turn(p.tail,.5)}:p,live,hero));
    });},{x:mix(1420,1545,slide),y:Y-520,zoom:mix(.76,.69,slide)+.035*clamp((s-.5)/1.1)-.02*clamp(b/.3),shake:30*Math.exp(-s*8)+(b>0&&!falls?34*Math.exp(-b*7):falls&&s>1.9?20*Math.exp(-(s-1.9)*8):0)});
  };
}
