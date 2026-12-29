import {INK,SAND,drawInkNeck,createInkArm} from '../runtime/taisho-ink.js';
import {PRINT_OBJECTS} from './lotr-print.js';
import {drawAnduril,drawInkGrip,drawInkBlade,drawInkStaff} from './lotr-ink-props.js';
import {waistcoat,collar,drawLeafBrooch} from './lotr-ink.js';

/* The cast head to foot, in the same units as their close-ups and under the same heads: the chin is at 950,
 * the belt near 2270 and the soles at FEET. Clothes below the shoulders are our own design. */
export const FEET={stand:4600,kneel:3420};
/** Where the soles of someone's feet are, standing or down on one knee. */
export const feetOf=(name,kneel=false)=>(INK_BODIES[name].feet??FEET)[kneel?'kneel':'stand'];
const mix=(a,b,v)=>a+(b-a)*v,point=(a,b,v)=>({x:mix(a.x,b.x,v),y:mix(a.y,b.y,v)});
const disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p;};
const shape=(K,p,col,w)=>{K.line(p,w,INK);K.fill(p,col);};
/** A tapered limb through [x,y,half-width] points. */
function limb(K,pts,col,w) {
  const L=[],R=[];pts.forEach(([x,y,r],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;L.push([x+nx*r,y+ny*r]);R.unshift([x-nx*r,y-ny*r]);});
  const run=q=>q.map(([x,y],i)=>i&&i<q.length-1?`Q${x} ${y} ${(x+q[i+1][0])/2} ${(y+q[i+1][1])/2}`:i?`L${x} ${y}`:`${x} ${y}`).join('');
  shape(K,`M${run(L)}L${run(R)}Z`,col,w);
}
/** A boot with its sole at y, toe out to side s. */
function boot(K,x,y,s,w,{boot:col,leather}) {
  shape(K,`M${x-96} ${y-620}C${x-86} ${y-400} ${x-80} ${y-240} ${x-84} ${y-120}C${x-120} ${y-60} ${x-(s<0?230:120)} ${y-40} ${x-(s<0?240:124)} ${y}H${x+(s>0?240:124)}C${x+(s>0?230:120)} ${y-40} ${x+120} ${y-60} ${x+84} ${y-120}C${x+80} ${y-240} ${x+90} ${y-400} ${x+100} ${y-620}Z`,col,w);
  shape(K,`M${x-112} ${y-650}H${x+114}L${x+106} ${y-550}H${x-104}Z`,leather,w*.8);
  for(const v of [430,300,170]) K.pen([x-78,y-v,x-20,y-v+34,x+30,y-v+34,x+74,y-v],w*.8,INK,.1,.1);
}
const LEGS={
  // Feet apart. When walking toward us each foot lifts in turn; stride counts steps.
  stand(K,w,b,stride) {
    [-1,1].map(s=>({s,up:stride===null?0:Math.max(0,Math.sin(Math.PI*stride)*s)})).sort((a,b)=>a.up-b.up).forEach(({s,up})=>{
      const x=v=>545+s*v,y=4600-300*up;limb(K,[[x(145),2600,190],[x(190+30*up),3150-90*up,165],[x(222),3600-210*up,130],[x(236),y-500,104]],b.hose,w);boot(K,x(236),y,s,w,b);});
  },
  // Knees bent outward, however near the hips (y 2600) the soles at feet are: 3500 is deep, 4600 is upright
  crouch(K,w,b,_,feet) {
    for(const s of [-1,1]){
      const hip=[545+s*145,2600],ankle=[545+s*(236+(4600-feet)*.16),feet-420],dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],d=Math.min(1590,Math.hypot(dx,dy)),out=.62*Math.sqrt(Math.max(0,800*800-d*d/4)), // the rest of the bend comes towards us
        l=Math.hypot(dx,dy);
      const knee=[(hip[0]+ankle[0])/2+s*Math.abs(dy)/l*out,(hip[1]+ankle[1])/2-Math.abs(dx)/l*out*.4];
      limb(K,[[...hip,190],[(hip[0]+knee[0])/2,(hip[1]+knee[1])/2,176],[...knee,146],[(knee[0]+ankle[0])/2,(knee[1]+ankle[1])/2,124],[...ankle,104]],b.hose,w);boot(K,ankle[0],feet,s,w,b);
    }
  },
  // Down on one knee, seen from the front
  kneel(K,w,b) {
    limb(K,[[380,2580,200],[290,2950,190],[250,3330,150]],b.hose,w);limb(K,[[690,2560,190],[800,2620,200],[850,2780,170]],b.hose,w);
    shape(K,'M-40 3420C-60 3250 90 3110 260 3130C420 3160 470 3320 450 3420Z',b.hose,w);
  },
};
/** The raised knee comes forward over the tunic. */
function raisedKnee(K,w,b) {
  boot(K,930,3420,1,w,b);shape(K,'M560 2520C680 2400 960 2330 1060 2440C1130 2540 1100 2720 1050 2850C960 2900 870 2890 820 2840C760 2760 640 2720 560 2700Z',b.hose,w);
  for(const q of [[620,2560,740,2510,860,2480,960,2500],[880,2780,930,2800,990,2790,1030,2750]]) K.pen(q,w*.8,INK,.2,.05);
}

const HANG={shoulder:{x:950,y:1440},elbow:{x:1110,y:2030},wrist:{x:1085,y:2520},hand:{pose:'cover',back:true,angle:1.62,scale:15.5,curl:.3}};
/** An arm on its way from hanging (v 0) to where the gesture ends (v 1). The hand takes its new shape on the way. */
const to=(v,{side=1,elbow,wrist,angle,fist,...hand})=>{const u=Math.max(-.05,Math.min(1.12,v));return {side,over:u>.3,shoulder:HANG.shoulder,elbow:point(HANG.elbow,elbow,u),wrist:point(HANG.wrist,wrist,u),
  hand:{...HANG.hand,...(u>.35?{curl:0,scale:17,pose:'rest',...hand}:{}),...(fist?{fist}:{}),angle:mix(HANG.hand.angle,angle,u)}};};
const hang=side=>({...HANG,side});
/** What the arms do in each action, v running 0 to 1. Actions not listed leave them hanging. */
const ARMS={
  'raises hand to refuse':(v,who)=>[hang(-1),to(v,{elbow:{x:1230,y:1930},wrist:{x:1270,y:1420},angle:-1.5,back:false,pose:who.gestures?.refuse?.pose??'firm'})],
  'holds out an object':(v,who,object)=>[hang(-1),{...to(v,{elbow:{x:1190,y:1990},wrist:{x:1290,y:1590},angle:-1.2,back:false,pose:who.gestures?.offer?.pose??'cup',fist:object==='lantern'}),object}],
  'crosses arms':v=>[to(v,{side:-1,elbow:{x:1110,y:1960},wrist:{x:520,y:1880},angle:3.2,none:v>.6}),to(v,{elbow:{x:1110,y:1980},wrist:{x:500,y:1800},angle:3.36})],
  'puts hand on heart':v=>[hang(-1),to(v,{elbow:{x:1120,y:2010},wrist:{x:770,y:1700},angle:3.72,pose:'claw'})],
  points:v=>[hang(-1),to(v,{elbow:{x:1250,y:1840},wrist:{x:1500,y:1470},angle:-.95,back:false,pose:'point'})],
  thinks:v=>[hang(-1),to(v,{elbow:{x:1010,y:1830},wrist:{x:738,y:1235},angle:4.46,back:false,pose:'chin',scale:13.5})],
  'clasps hands':v=>[-1,1].map(side=>to(v,{side,elbow:{x:1090,y:1990},wrist:{x:724,y:side<0?1690:1660},angle:3.86,pose:'clasp'})),
  'hides face':v=>[-1,1].map(side=>to(v,{side,elbow:{x:1000,y:1690},wrist:{x:side<0?664:650,y:side<0?1010:1000},angle:side<0?4.6:4.56,pose:'cover',scale:14.4})),
  shouts:v=>[-1,1].map(side=>to(v,{side,elbow:{x:1210,y:1960},wrist:{x:1300,y:2370},angle:1.35,fist:true,scale:18})),
  walks:(v,who,o,stride)=>[-1,1].map(side=>{const s=Math.sin(Math.PI*stride)*side;return {...HANG,side,elbow:{x:1110+20*s,y:2030-40*Math.max(0,s)},wrist:{x:1075-60*Math.max(0,s),y:2520-130*Math.max(0,s)},hand:{fist:true,angle:1.7,scale:17}};}),
  kneels:()=>[{side:1,shoulder:HANG.shoulder,elbow:{x:1010,y:1960},wrist:{x:590,y:1960},hand:{fist:true,scale:18}},{side:-1,shoulder:HANG.shoulder,elbow:{x:1040,y:1960},wrist:{x:725,y:2090},hand:{fist:true,scale:18},grip:{x:612,y:2090}}],
  'holds sword':v=>[{...HANG,side:1,wrist:{x:1090,y:2500},hand:{fist:true,scale:18},grip:{x:1085,y:2640,angle:1.5}},{...HANG,side:-1,elbow:{x:1110+30*v,y:2030},wrist:{x:1085+50*v,y:2520-40*v},hand:{fist:true,scale:18},grip:{x:1096+50*v,y:2650-40*v,angle:.2}}],
};
const SWORD={kneels:()=>({x:470,y:2050,angle:Math.PI,size:1.38}),'holds sword':v=>({x:-20-50*v,y:2650-40*v,angle:-2.98+.07*v,size:1.5})};

/** Positions are written for Aragorn. Each body moves them to suit: arms, hands and whatever they hold. */
const fitArm=(a,{fit,hand=1})=>fit?{...a,...Object.fromEntries(['shoulder','elbow','wrist','grip'].filter(k=>a[k]).map(k=>[k,{...a[k],...fit(a[k])}])),hand:{...a.hand,scale:a.hand.scale*hand}}:a;
const fitSword=(s,{fit,blade=1})=>s&&{...s,...(fit?fit(s):{}),size:s.size*blade};

/** Keeps only what lies past the elbow, wide enough at the end for the hand. */
function forearmOnly(c,{elbow:e,wrist:v}) {
  const a=Math.atan2(v.y-e.y,v.x-e.x),l=Math.hypot(v.x-e.x,v.y-e.y),p=new Path2D(),q=new Path2D();q.rect(l*.3,-124,l,248);q.rect(l*.72,-330,1200,660);p.addPath(q,new DOMMatrix().translate(e.x,e.y).rotate(a*180/Math.PI));c.clip(p);
}
function drawArm(c,who,body,{side=1,grip=null,over=false,object=null,...a},t,on) {
  if(on&&!over) return;
  c.save();if(side<0){c.translate(1080,0);c.scale(-1,1);}if(on) forearmOnly(c,a);
  body.arm(c,{width:body.width??104,solid:true,upper:!on,...a,hand:{...a.hand,build:who.build}});if(grip) drawInkGrip(c,{scale:a.hand.scale,...(who.shade?{skin:who.skin,shade:who.shade[0],nail:who.skin,ink:who.shade[1]}:{}),...grip});
  if(object&&(on||!over)){const h=a.hand,r=h.scale*9;PRINT_OBJECTS[object](c,{x:a.wrist.x+Math.cos(h.angle)*r,y:a.wrist.y+Math.sin(h.angle)*r},h.scale/12.5,t,who.skin);}
  c.restore();
}

/** An arm swung straight out from the shoulder with a sword in its hand: a is 0 hanging, pi/2 level, pi overhead.
 * Returns what a pose needs: {arm, sword}. bend 0-1 folds the elbow. */
export function swingSword(a,{side=-1,size=1.25,bend=0,body=null}={}) {
  const {fit,long=1,blade=1}=INK_BODIES[body]??{},S=fit?fit(HANG.shoulder):HANG.shoulder,dir=v=>[Math.sin(v),Math.cos(v)],[ex,ey]=dir(a-.12-bend),[wx,wy]=dir(a+.04+bend),elbow={x:S.x+610*long*ex,y:S.y+610*long*ey},wrist={x:elbow.x+490*long*wx,y:elbow.y+490*long*wy},grip={x:wrist.x+118*wx,y:wrist.y+118*wy};
  return {arm:{side,shoulder:S,elbow,wrist,hand:{fist:true,scale:18,angle:Math.atan2(wy,wx)},grip:{...grip,angle:Math.atan2(wx,-wy)+Math.PI}},sword:{x:side<0?1080-grip.x:grip.x,y:grip.y,angle:side*Math.atan2(wx,-wy),size:size*blade}};
}
/** The rest of a swinging pose: what is in the hand, for this person. */
export const inHand=(name,g)=>INK_BODIES[name].raise?.(g)??{sword:g.sword};
/** The arms and sword of someone kneeling on a planted blade. */
export const plantedSword=name=>{const b=INK_BODIES[name];return b.planted?b.planted():{arms:ARMS.kneels().map(a=>fitArm(a,b)),sword:fitSword(SWORD.kneels(),b)};};
/** Returns {feet, wear, reach}: wear takes the place of who.wear on the face rig, and reach draws the hands that
 * come in front of the body or face, afterwards. feetAt is the canvas transform the legs stay planted in.
 * pose replaces the action for hand-made moves: {stance (a name in LEGS), feet, arms, sword, staff}.
 * drag -1..1 is how far the cloth trails, wind 0-1 how hard it blows, w the ink width: more when they are small. */
export function dressInkBody(name,who,{action,value,t,object=null,drag=0,breath=0,wind=.6,w=9,feetAt=null,pose=null}) {
  const body=INK_BODIES[name],stance=pose?.stance??(action==='kneels'?'kneel':'stand'),kneel=stance==='kneel',legs=body.legs??LEGS,feet=pose?.feet??feetOf(name,kneel),stride=action==='walks'?t*2.4:null;
  const own=body.acts?.[action],plain=()=>(ARMS[action]??(()=>[hang(-1),hang(1)]))(value,who,object,stride).map(a=>fitArm(a,body));
  // What they hold: their own way in this action, then the usual one
  const held=pose??own?.(value,{t,stride})??{},base=held.arms??plain(),carry=pose||held.arms||held.empty?null:body.carries?.(base,stride);
  const arms=carry?.arms??base,sword=pose||held.arms?held.sword:held.empty?null:fitSword(SWORD[action]?.(value),body),staff=held.staff??carry?.staff;
  return {feet,
    wear(K) {
      const planted=fn=>{const {c}=K;c.save();if(feetAt) c.setTransform(feetAt);fn();c.restore();};
      if(staff?.behind) drawInkStaff(K.c,{t,...staff}); // it runs along the back of a raised arm
      body.draw(K,{t,w,kneel,feet,wind:wind+.5*drag,breath,drag,stride,legs:()=>planted(()=>legs[stance](K,w,body.cols,stride,feet)),knee:()=>kneel&&planted(()=>(legs.knee??raisedKnee)(K,w,body.cols)),
        arms:()=>{for(const a of arms) drawArm(K.c,who,body,a,t);}});
      if(staff&&!staff.behind) drawInkStaff(K.c,{t,...staff});if(sword) (body.sword??drawAnduril)(K.c,sword);
      if(sword||staff){for(const a of arms) drawArm(K.c,who,body,{...a,over:true},t,true);}
    },
    reach:c=>{for(const a of arms) drawArm(c,who,body,a,t,true);}};
}

const GREEN='#38553c',EDGE='#8fa884',LEATHER='#6e4a38',TUNIC='#6b6152';
/** Aragorn as a captain on the road: the green cloak and Elessar of his close-ups over a plain belted tunic and high boots. */
const Aragorn={smear:[GREEN,'#263c2b',TUNIC,'#0a070c',EDGE],cols:{hose:'#3f362f',boot:'#5a3d2e',leather:LEATHER},arm:createInkArm({col:'#58503f',edge:'#a39a80',cuff:LEATHER,lace:SAND}),
  draw(K,{t,w,kneel,feet,wind:b,breath,drag,legs,knee,arms}) {
    const {c,fill,inside,pen}=K,f=i=>30*Math.sin(t*2.3+i)+16*Math.sin(t*3.9+i*2),hem=feet-(kneel?10:330);
    const back=`M60 1300C-60 1900 ${-170+b*240} 2700 ${-260+b*420+f(0)} ${hem}Q${60+b*380} ${hem+90+f(1)*.4} ${250+b*470} ${hem-40}Q${520+b*520} ${hem+110} ${760+b*560} ${hem-50+f(2)*.4}Q${1000+b*640} ${hem+60} ${1240+b*900+f(3)} ${hem-120-Math.abs(b)*160}C${1210+b*500} 2600 1130 1900 1020 1300Z`;
    shape(K,back,'#263c2b',w);
    inside(back,()=>{for(let i=0;i<9;i++){const u=i/8,x=130+820*u,X=-200+1400*u+b*(420+440*u)+f(i)*.8;pen([x,1700,x+(X-x)*.25,2300,x+(X-x)*.6,(2300+hem)/2,X,hem+40],w*1.05,i%3===1?'#4d6b50':INK,.2,.05);}});
    legs();
    const T=kneel?2820:3080,tunic=`M150 1330C190 1700 250 2000 262 2240C220 2500 160 2800 ${130+30*drag} ${T}Q340 ${T+70} ${512+20*drag} ${T+10}L540 2560L${580+20*drag} ${T+10}Q780 ${T+70} ${960+30*drag} ${T-10}C930 2800 860 2500 822 2240C840 2000 900 1700 930 1330Z`;
    shape(K,tunic,TUNIC,w);
    inside(tunic,()=>{for(const q of [[330,1500,360,1700,340,1950,350,2180],[720,1500,700,1720,730,1950,716,2180],[440,1700,452,1850,440,2050,446,2190],[330,2360,300,2600,250,2800,230,3020],[420,2360,410,2600,390,2800,380,3060],[670,2360,690,2600,720,2800,730,3060],[770,2360,810,2600,850,2800,870,3000],[540,1400,536,1700,544,2000,540,2560]]) pen(q,w*.8,INK,.2,.05);
      for(const q of [[820,1500,800,1740,790,1960,786,2180],[800,2360,846,2600,890,2800,910,2980]]) pen(q,w*1.2,'#a39a80',.2,.05);});
    shape(K,'M250 2200Q540 2270 834 2200L842 2310Q540 2384 242 2310Z',LEATHER,w*.9);
    shape(K,'M490 2222H600V2366H490Z','#d2a84c',w*.8);fill('M518 2252H572V2336H518Z',LEATHER);
    knee();drawInkNeck(K);arms();
    // The mantle, open at the front. It swells with each breath and swings after the shoulders.
    c.save();c.translate(540,1130);c.transform(1,.02*drag,.09*drag+.006*breath,1+.006*breath,0,0);c.translate(-540,-1130);
    const L='M404 1040C250 1090 60 1150 6 1330C-40 1500 -40 1700 -20 1830C120 1890 260 1850 330 1740C400 1600 470 1440 546 1330Z',R='M682 1040C840 1090 1030 1150 1080 1330C1124 1500 1124 1700 1104 1830C960 1890 830 1850 760 1740C690 1600 620 1440 546 1330Z';
    for(const d of [L,R]) shape(K,d,GREEN,w);
    inside(L,()=>{for(const q of [[330,1100,300,1300,300,1500,230,1800],[210,1150,150,1350,150,1550,90,1840],[90,1230,40,1400,40,1600,20,1800]]) pen(q,w*.7,INK,.2,.03);});
    inside(R,()=>{for(const q of [[770,1100,800,1300,810,1500,870,1800],[890,1150,950,1350,950,1550,1000,1840]]) pen(q,w*.7,INK,.2,.03);for(const q of [[830,1090,960,1130,1040,1220,1072,1360],[840,1200,900,1400,910,1560,960,1800]]) pen(q,w*1.4,EDGE,.15,.03);});
    c.restore();
    for(const d of ['M404 1000C360 1030 346 1080 372 1126C420 1200 490 1250 546 1330L540 1262C484 1200 436 1140 418 1070Z','M682 1000C730 1030 746 1080 722 1126C676 1200 606 1250 546 1330L552 1262C608 1200 650 1140 668 1070Z']) shape(K,d,GREEN,w*.7);
    for(const s of [-1,1]) for(let i=0;i<6;i++) pen([546+s*14,1330+i*5,546+s*34,1320+i*7,546+s*58,1304+i*9,546+s*(88-i*9),1280+i*17],9-i*.6,i%2?'#dfe6ea':'#9fb0b8',.4,.02);
    shape(K,disc(546,1344,24),'#1c8a50',w*.5);
  }};

/* Hobbits: about five heads tall, in breeches, with bare feet and curly hair on them. */
const HOBBIT={feet:{stand:3350,kneel:2740},width:84,hand:.92,long:.74,blade:.86,frame:{wide:.92,medium:1.26},
  fit:({x,y})=>({x:x>760?760+(x-760)*.7:x<320?320-(320-x)*.7:x,y:y>1440?1440+(y-1440)*.7:y})};
/** A broad bare foot with its sole at y, toes toward us and a little out to side s. */
function bareFoot(K,x,y,s,w,{skin,tone,curl}) {
  const X=v=>x+s*v,d=`M${X(-62)} ${y-190}C${X(-66)} ${y-120} ${X(-96)} ${y-70} ${X(-92)} ${y-24}Q${X(-84)} ${y} ${X(-50)} ${y}H${X(120)}Q${X(168)} ${y-4} ${X(160)} ${y-44}C${X(140)} ${y-96} ${X(74)} ${y-120} ${X(62)} ${y-190}Z`;
  shape(K,d,skin,w);K.inside(d,()=>{for(const v of [-48,2,48,92]) K.pen([X(v),y+4,X(v-2),y-14,X(v-3),y-28,X(v-1),y-40],w*.5,tone,.6,.1);});
  // The ankle runs into the foot without a line, and brown curls cover the top of it
  K.fill(`M${x-55} ${y-206}H${x+55}L${x+58} ${y-172}H${x-58}Z`,skin);
  for(let r=0;r<4;r++) for(let i=0;i<6;i++){const a=X(-50+i*20+(r%2)*10+r*9),b=y-196+r*27+7*Math.sin(i*2.3+r),l=30+8*Math.sin(i*1.9+r*2),d=(i+r)%2?11:-11;K.pen([a,b,a+d,b+l*.3,a+d,b+l*.8,a-d*.6,b+l],w*.9,(i+r)%3===1?curl[1]:curl[0],.4,.08);}
}
/** A leg from hip through knee: breeches buttoned below the knee, then a bare shin. */
function hobbitLeg(K,w,b,s,hip,knee,foot) {
  const an=[foot[0]-s*6,foot[1]-150],at=(p,q,v)=>[mix(p[0],q[0],v),mix(p[1],q[1],v)],end=at(knee,an,.42);
  limb(K,[[...at(knee,an,.2),84],[...at(knee,an,.6),80],[...an,60]],b.skin,w);bareFoot(K,foot[0],foot[1],s,w,b);
  limb(K,[[...hip,172],[...at(hip,knee,.55),158],[...knee,128],[...end,106]],b.hose,w);
  const a=Math.atan2(end[1]-knee[1],end[0]-knee[0])-Math.PI/2,{c}=K;c.save();c.translate(end[0],end[1]);c.rotate(a);shape(K,'M-120 -30H120V30H-120Z',b.band,w*.8);c.restore();
  K.pen([mix(hip[0],knee[0],.5)+s*30,mix(hip[1],knee[1],.5),mix(hip[0],knee[0],.7)+s*34,mix(hip[1],knee[1],.7),mix(hip[0],knee[0],.9)+s*20,mix(hip[1],knee[1],.9),end[0]+s*20,end[1]-40],w*.8,INK,.2,.05);
}
const HIP=2150,inFit=(K,fn)=>{const {c}=K;c.save();c.translate(545,HIP-20);c.scale(.8,.72);c.translate(-545,-2600);fn();c.restore();};
HOBBIT.legs={
  stand(K,w,b,stride) {
    [-1,1].map(s=>({s,up:stride===null?0:Math.max(0,Math.sin(Math.PI*stride)*s)})).sort((p,q)=>p.up-q.up).forEach(({s,up})=>hobbitLeg(K,w,b,s,[545+s*122,HIP],[545+s*(165+26*up),2660-130*up],[545+s*178,3350-210*up]));
  },
  crouch(K,w,b,_,feet) {
    for(const s of [-1,1]){const hip=[545+s*122,HIP],foot=[545+s*(178+(3350-feet)*.16),feet],dy=feet-150-HIP,out=.62*Math.sqrt(Math.max(0,530*530-dy*dy/4));hobbitLeg(K,w,b,s,hip,[(hip[0]+foot[0])/2+s*out,HIP+dy*.5-20],foot);}
  },
  kneel(K,w,b) {inFit(K,()=>{limb(K,[[400,2560,210],[320,2950,200],[270,3330,160]],b.hose,w*1.3);limb(K,[[690,2560,200],[800,2620,206],[850,2780,176]],b.hose,w*1.3);shape(K,'M-20 3440C-40 3260 100 3120 270 3140C430 3170 480 3330 460 3440Z',b.hose,w*1.3);});},
  knee(K,w,b) {
    limb(K,[[838,2280,86],[846,2440,82],[850,2590,60]],b.skin,w);bareFoot(K,852,2740,1,w,b);
    inFit(K,()=>{shape(K,'M560 2520C680 2400 960 2330 1060 2440C1130 2540 1120 2760 1070 2900C980 2950 860 2940 800 2880C750 2780 640 2720 560 2700Z',b.hose,w*1.3);for(const q of [[620,2560,740,2510,860,2480,960,2500],[880,2780,930,2800,990,2790,1030,2750]]) K.pen(q,w,INK,.2,.05);});
  },
};
/** Jacket, waistcoat and collar as in the close-ups, over the breeches. */
function hobbitClothes(K,{t,w,wind:b,breath,drag,legs,knee,arms},{coat,edge,vest,shirt,neck,behind,over}) {
  const {c,inside,pen}=K,f=i=>16*Math.sin(t*2.6+i)*Math.abs(b),tail=70*b+40*drag;
  behind?.();
  // The back of the jacket shows between its tails
  shape(K,`M250 1500L${200+tail*.6} ${2330+f(1)}Q545 2400 ${880+tail} ${2330+f(2)}L840 1500Z`,coat.dark,w);
  legs();
  shape(K,'M300 1900H790L812 2230Q545 2300 280 2230Z',shirt.hose,w);
  const v='M-100 900H1200V2110L700 2170L546 2110L392 2170L-100 2110Z';c.save();c.clip(new Path2D(v));waistcoat(K,vest);c.restore();
  pen([410,2160,460,2140,500,2126,546,2106],w,INK,.6,.6);pen([546,2106,592,2126,640,2140,690,2160],w,INK,.6,.6);
  knee();arms();
  c.save();c.translate(540,1130);c.transform(1,.02*drag,.05*drag,1+.006*breath,0,0);c.translate(-540,-1130);
  const half=s=>{const X=x=>s<0?1080-x:x,q=s<0?-1:1;return `M${X(690)} 1040C${X(800)} 1080 ${X(960)} 1110 ${X(1004)} 1270C${X(1026)} 1380 ${X(1020)} 1500 ${X(994)} 1600Q${X(930)} 1630 ${X(864)} 1590C${X(852)} 1750 ${X(842)} 1880 ${X(862)} 2020C${X(880)} 2120 ${X(900)+tail*.5} 2220 ${X(912)+tail} ${2330+f(s+2)}Q${X(800)+tail*.7} ${2400+f(s)} ${X(700)+tail*.3} 2352C${X(660)} 2100 ${X(650)} 1700 ${X(652)} 1500C${X(650)} 1400 ${X(636)} 1300 ${X(620)} 1230Z`;};
  for(const s of [-1,1]){const d=half(s),X=x=>s<0?1080-x:x;shape(K,d,coat.col,w);
    inside(d,()=>{for(const q of [[780,1110,800,1260,790,1400,750,1560],[864,1590,852,1500,846,1420,852,1330],[790,1700,780,1850,790,2000,770,2150],[860,1960,840,2100,860,2220,850,2340]]) pen(q.map((n,i)=>i%2?n:X(n)),w*.75,INK,.2,.04);
      if(s>0) for(const q of [[830,1085,930,1120,978,1200,996,1330],[838,1780,830,1900,846,2030,872,2160]]) pen(q,w*1.3,edge,.15,.03);
      // A pocket
      pen([X(730),1990,X(770),2002,X(810),2000,X(846),1984],w*.8,INK,.7,.5);});}
  c.restore();
  drawInkNeck(K,neck);collar(K,shirt.col,shirt.fold);over?.();
}
/** A blade of the Barrow-downs: leaf-shaped, damasked with serpent-forms in red and gold. */
const BARROW={length:560,wide:36,leaf:.35,grip:'#5f3a1e',marks:({pen})=>{for(const [s,col] of [[1,'#b3332f'],[-1,'#d2a84c']]) for(let i=0;i<4;i++) pen([s*14,-130-i*95,-s*16,-155-i*95,s*20,-190-i*95,-s*12,-222-i*95],5,col,.5,.5);}};
const Sam={...HOBBIT,smear:['#8a5426','#5f3a1e','#e0ae35',INK,'#d39a58'],cols:{hose:'#5d5a3c',band:'#3f3d29',skin:'#eebf92',tone:'#8a4a24',curl:['#6b4320','#a5713c']},
  arm:createInkArm({col:'#8a5426',edge:'#d39a58',cuff:'#e6cf9e',skin:'#eebf92',shade:['#d99a68','#a5633a']}),sword:(c,s)=>drawInkBlade(c,s,BARROW),
  draw(K,o) {
    const {w,t}=o,{inside,pen}=K;
    hobbitClothes(K,o,{coat:{col:'#8a5426',dark:'#5f3a1e'},edge:'#d39a58',vest:{col:'#e0ae35',edge:'#f7dc86',button:'#8a5426'},shirt:{col:'#e6cf9e',fold:'#8a6a3a',hose:'#5d5a3c'},neck:{skin:'#eebf92',tone:'#8a4a24',wide:1.12},
      // His pack, with a blanket roll and a pan, for he never left his cooking gear behind while he could help it
      behind(){
        const s=10*Math.sin(t*2.1);shape(K,'M150 1180C100 1300 96 1700 130 1960H960C996 1700 990 1300 930 1180Q540 1080 150 1180Z','#6d5a34',w);
        const roll='M70 1930C20 1950 20 2120 70 2140H1010C1064 2120 1064 1950 1010 1930Z';shape(K,roll,'#7d8a5a',w);inside(roll,()=>{for(const x of [220,860]) shape(K,`M${x} 1900H${x+44}V2170H${x}Z`,'#5f3a1e',w*.7);pen([60,1985,34,2020,40,2070,70,2096],w*.8,INK,.4,.3);});
        const {c}=K;c.save();c.translate(1010,2120);c.rotate(.05*s/10+.04);K.line('M0 0V120',30,INK);K.line('M0 0V120',16,'#8f9399');const pan=new Path2D();pan.ellipse(0,220,112,118,0,0,7);shape(K,pan,'#4a4750',w);K.inside(pan,()=>pen([60,140,90,190,90,250,56,300],w,'#9a96a2',.2,.05));c.restore();},
      over(){for(const s of [0,1]){const X=x=>s?1080-x:x,d=`M${X(262)} 1090L${X(340)} 1066C${X(380)} 1230 ${X(392)} 1420 ${X(372)} 1640L${X(320)} 1900H${X(226)}L${X(276)} 1640C${X(296)} 1430 ${X(296)} 1260 ${X(262)} 1090Z`;shape(K,d,'#5f3a1e',w);
        for(let i=0;i<10;i++){const u=i/10,y=1120+i*74,x=(u<.7?318+20*Math.sin(u*3):318-(u-.7)*170);pen([X(x),y,X(x+2),y+10,X(x+2),y+20,X(x+2),y+32],w*.45,'#d39a58',.6,.6);}const b=`M${X(276)} 1392H${X(396)}V1466H${X(276)}Z`;K.line(b,17,INK);K.line(b,9,'#d8b04a');}}});
  }};
const Frodo={...HOBBIT,smear:['#2c7566','#1c4d44','#b3332f',INK,'#93cdb8'],cols:{hose:'#6a4c34',band:'#4a3322',skin:'#fbeee4',tone:'#a86a54',curl:['#3c2010','#734522']},
  arm:createInkArm({col:'#2c7566',edge:'#93cdb8',cuff:'#f3eee2',skin:'#fbeee4',shade:['#e6bfa6','#a86a54']}),
  // Sting: an Elvish knife, long enough to be a hobbit's sword, shining pale blue
  sword:(c,s)=>drawInkBlade(c,s,{length:580,wide:28,leaf:.12,col:'#d3ecf6',shade:'#8fc4de',metal:'#c9d3dc',marks:({pen})=>pen([-10,-140,-14,-240,-6,-340,-12,-460],4,'#5b93b4',.2,.05)}),
  draw(K,o) {hobbitClothes(K,o,{coat:{col:'#2c7566',dark:'#1c4d44'},edge:'#93cdb8',vest:{col:'#b3332f',edge:'#ea8a76',button:'#e2b43c'},shirt:{col:'#f3eee2',fold:'#9a94a0',hose:'#6a4c34'},neck:{skin:'#fbeee4',tone:'#a86a54',wide:.94},over:()=>drawLeafBrooch(K)});}};
// Down on one knee, spent: one hand on the raised knee, the other hanging. The surge plants their blade instead.
for(const who of [Sam,Frodo]) who.acts={kneels:()=>({arms:[fitArm(hang(-1),HOBBIT),{side:1,over:true,shoulder:{x:893,y:1440},elbow:{x:1030,y:1840},wrist:{x:930,y:2060},hand:{...HANG.hand,scale:14.5,angle:2.5,pose:'rest',curl:.2}}]})};

/* Gandalf: the long cloak over a robe to the ankles, his silver scarf, and immense black boots. */
const ROBE='#737884',GREY='#8b8f99',LIT='#d5d9e0';
const staffArm=(side,x=1250,y=1850)=>({side,shoulder:HANG.shoulder,elbow:{x:1130,y:2050},wrist:{x:x-112,y:y+16},hand:{fist:true,scale:18,angle:-.1},grip:{x,y,angle:Math.PI}});
const staffAt=(arm,feet)=>({x:arm.side<0?1080-arm.grip.x:arm.grip.x,y:arm.grip.y,up:1150,down:feet-arm.grip.y});
const Gandalf={smear:[GREY,ROBE,'#dfe5f0',INK,'#3560b4'],cols:{boot:'#26232b',leather:'#3a3640'},frame:{top:-60},arm:createInkArm({col:GREY,edge:LIT,cuff:'#b9bec8',shade:['#dcb7a0','#8a5a48']}),
  // Glamdring, the sword he found in the trolls' cave
  sword:(c,s)=>drawInkBlade(c,{...s,size:s.size*.95},{length:900,wide:34,col:'#eaf2f8',shade:'#b9cbdc',grip:'#3a3640',metal:'#c9d3dc',marks:({pen})=>{for(let i=0;i<5;i++) pen([-8,-170-i*60,6,-186-i*60,-6,-200-i*60,8,-214-i*60],4,'#6d86a4',.4,.4);}}),
  // His free hand keeps the staff, unless he needs both
  carries(arms,stride) {
    const i=arms.findIndex(a=>a.side<0&&!a.over&&a.wrist.y>2400);if(i<0||arms.some(a=>a.side<0&&a.over)) return null;
    const s=stride===null?0:Math.sin(Math.PI*stride),a=staffArm(-1,1250+20*s,1850-40*Math.max(0,s)),lift=stride===null?0:150*Math.max(0,s);
    return {arms:arms.map((q,j)=>j===i?a:q),staff:{...staffAt(a,FEET.stand-lift),angle:.03*s}};
  },
  // Raised, the staff takes the place of a sword
  raise:g=>({staff:{x:g.sword.x,y:g.sword.y,angle:g.sword.angle,up:1500,down:1100,behind:true}}),
  acts:{
    'holds sword':v=>{const [,a]=ARMS['holds sword'](v),b=staffArm(1);return {arms:[a,b],sword:SWORD['holds sword'](v),staff:staffAt(b,FEET.stand)};},
    kneels:()=>Gandalf.planted(),
  },
  planted:()=>{const a=staffArm(-1,1010,1760);a.elbow={x:1090,y:2080};return {arms:[a,{side:1,shoulder:HANG.shoulder,elbow:{x:1150,y:1990},wrist:{x:930,y:2330},over:true,hand:{...HANG.hand,scale:16,angle:2.6,pose:'rest',curl:.2}}],staff:staffAt(a,FEET.kneel)};},
  // The robe hides his legs; only the boots show
  legs:{stand(K,w,b,stride) {for(const s of [-1,1]){const up=stride===null?0:Math.max(0,Math.sin(Math.PI*stride)*s);boot(K,545+s*200,4600-150*up,s,w,b);}},crouch(K,w,b,_,feet) {for(const s of [-1,1]) boot(K,545+s*(200+(4600-feet)*.12),feet,s,w,b);},kneel() {},knee(K,w,b) {boot(K,930,3420,1,w,b);}},
  draw(K,{t,w,kneel,feet,wind:b,breath,drag,stride,legs,knee,arms}) {
    const {c,inside,pen}=K,f=i=>30*Math.sin(t*2.1+i)+14*Math.sin(t*3.7+i*2),hem=feet-(kneel?6:120),T=feet-(kneel?0:170),step=stride===null?0:Math.sin(Math.PI*stride);
    const back=`M60 1300C-60 1900 ${-150+b*200} 2700 ${-240+b*360+f(0)} ${hem}Q${60+b*320} ${hem+50} ${250+b*400} ${hem-30}Q${520+b*440} ${hem+40} ${760+b*480} ${hem-40}Q${1000+b*540} ${hem+30} ${1230+b*760+f(3)} ${hem-90-Math.abs(b)*140}C${1200+b*420} 2600 1130 1900 1020 1300Z`;
    shape(K,back,'#565b67',w);inside(back,()=>{for(let i=0;i<9;i++){const u=i/8,x=130+820*u,X=-180+1360*u+b*(360+380*u)+f(i)*.8;pen([x,1700,x+(X-x)*.25,2300,x+(X-x)*.6,(2300+hem)/2,X,hem+40],w,i%3===1?GREY:INK,.2,.05);}});
    legs();
    const q=30*drag+26*step,robe=`M170 1330C190 1700 240 2000 250 2240C200 2700 ${120+q} ${T-500} ${60+q} ${T}Q300 ${T+(kneel?10:60)} ${540+q} ${T+(kneel?0:20)}Q800 ${T+(kneel?10:60)} ${1030+q} ${T-10}C${970+q} ${T-500} 880 2700 830 2240C840 2000 890 1700 910 1330Z`;
    shape(K,robe,ROBE,w);
    inside(robe,()=>{const m=(2300+T)/2;for(const [x,X] of [[300,170],[380,320],[460,430],[560,560],[650,690],[730,820],[790,940]]) pen([x,2320,x+(X-x)*.3,m-200,x+(X-x)*.7,m+200,X+q,T+30],w*.9,INK,.2,.05);
      for(const e of [[330,1500,350,1700,340,1950,350,2180],[730,1500,712,1720,736,1950,722,2180]]) pen(e,w*.8,INK,.2,.05);pen([800,2360,870,m-200,930+q,m+200,980+q,T],w*1.4,LIT,.15,.03);});
    // A plain cord round his waist
    shape(K,'M244 2190Q540 2270 836 2190L840 2262Q540 2344 240 2262Z','#5a4a38',w*.8);shape(K,`M430 2290C420 2420 ${400+q*.3} 2560 ${392+q*.6} 2700H${440+q*.6}C${446+q*.3} 2560 462 2420 474 2296Z`,'#5a4a38',w*.8);
    knee();
    if(kneel){const lap='M560 2520C700 2380 980 2330 1070 2450C1150 2580 1160 3000 1130 3300Q900 3360 760 3300C740 3000 660 2760 560 2700Z';shape(K,lap,ROBE,w);inside(lap,()=>{for(const e of [[640,2580,760,2520,880,2480,990,2500],[1010,2600,1030,2800,1030,3000,1010,3260],[900,2640,900,2850,890,3050,870,3280]]) pen(e,w*.9,INK,.2,.05);});}
    drawInkNeck(K);arms();
    c.save();c.translate(540,1130);c.transform(1,.02*drag,.08*drag+.005*breath,1+.006*breath,0,0);c.translate(-540,-1130);
    const L='M404 1040C250 1090 60 1150 6 1330C-40 1500 -46 1720 -30 1890C110 1960 250 1920 320 1800C390 1640 450 1460 500 1330Z',R='M682 1040C840 1090 1030 1150 1080 1330C1124 1500 1130 1720 1114 1890C970 1960 840 1920 770 1800C700 1640 640 1460 590 1330Z';
    for(const d of [L,R]) shape(K,d,GREY,w);
    inside(L,()=>{for(const e of [[330,1100,300,1300,300,1500,230,1860],[210,1150,150,1350,150,1550,90,1900],[90,1230,40,1400,40,1600,10,1860]]) pen(e,w*.7,INK,.2,.03);});
    inside(R,()=>{for(const e of [[770,1100,800,1300,810,1500,870,1860],[890,1150,950,1350,950,1550,1000,1900]]) pen(e,w*.7,INK,.2,.03);for(const e of [[830,1090,960,1130,1040,1220,1072,1360],[840,1200,900,1400,910,1560,970,1840]]) pen(e,w*1.4,LIT,.15,.03);});c.restore();
    // The silver scarf, its ends lifting in the wind
    for(const [x,s,l] of [[430,0,400],[640,1,760]]){const e=x+(s?70:-40)+b*(s?190:60)+f(s)*.9,Y=1290+l,d=`M${x-10} 1290C${x-30} ${1290+l*.35} ${e+20} ${1290+l*.6} ${e-60} ${Y}Q${e} ${Y+36} ${e+56} ${Y-14}C${e+110} ${1290+l*.6} ${x+70} ${1290+l*.35} ${x+90} 1290Z`;shape(K,d,'#dfe5f0',w*.8);inside(d,()=>pen([x+40,1330,x+20,1290+l*.35,e+62,1290+l*.6,e+4,Y-20],w*.6,'#7a86a4',.2,.05));}
    const p='M338 1070C420 1170 470 1200 548 1214C630 1200 690 1160 754 1062L806 1130C740 1270 640 1330 548 1336C450 1330 340 1270 284 1134Z';
    shape(K,p,'#dfe5f0',w*.9);inside(p,()=>{for(const e of [[330,1120,400,1220,470,1260,548,1272],[548,1272,640,1262,710,1210,776,1112]]) pen(e,w*.6,'#7a86a4',.2,.05);});
  }};
/** Everyone who can stand in a wide, medium or low-angle shot. Keep BODY_CAST in story-file.js in step. */
export const INK_BODIES={Sam,Frodo,Gandalf,Aragorn};
