/* The rest of the "rough brush" cast, drawn from scratch from the side like the first three in rough-cast.js. Where the books
 * describe someone, that is what is drawn: Aragorn's grey eyes, dark hair flecked with grey and the green stone; Galadriel's
 * deep gold hair and white; Gollum's pale lamp eyes and thin lank hair; Treebeard's bark, smooth brown arms, seven fingers and
 * toes and brown eyes shot with green; Sauron's yellow cat's eye rimmed with fire, and four fingers on the Black Hand.
 * The books do not describe Sauron's armour or the King of the Dead's face and crown: those are ours. */
import {noteArm} from '../runtime/figure-log.js';
import {INK,noise,slip,closed,figure,bough,supple,rnd,mix,clamp} from '../runtime/rough-brush.js';
import {ROUGH_CAST,ROUGH_MOODS,HOBBIT_ACTS,OBJECTS,hobbitHead,hand,armTo,elbow,blink} from './rough-cast.js';
const soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
/** One lock of hair: outlined, filled, with a strand or two in it. */
function lock(F,q,w,col,strand,dry=.4) {const p=soft(q).map(([x,y],i,a)=>[x,y,Math.max(.6,w*Math.sin(Math.PI*Math.min(1,.16+.84*i/(a.length-1)))**.7)]),d=bough(p);F.line(d,3.2,INK);F.fill(d,col);F.ink(q.map(([x,y])=>[x+w*.2,y]),1.4,strand,{dry});}

/* ---------- Heads. Each is about 100 units high; the eye and mouth sit where hobbitHead puts them ---------- */
const HEADS={
  Aragorn:{skin:'#d9b28c',hair:'#2e2724',lit:'#8d8780',eye:'#7d8d94',eyes:.5,seed:14,brow:4,cheek:[[8,16],[16,28],[18,42]],
    face:[[-36,-30],[6,-54],[30,-42],[34.5,-26],[34,-17],[41,-6],[48,6.5],[44.5,11],[36,13],[36,16],[40,20.5],[37.5,25],[39.5,29.5],[36,36],[41,45],[38,56],[27,61],[2,50],[-24,28],[-36,-30]],
    hairdo(F,{t}) {
      // Stubble
      for(let i=0;i<62;i++){const u=rnd(i),x=mix(-14,38,u),y=mix(26,56,rnd(i+7))+(x>20?0:(20-x)*-.34);if(y<18||(x>24&&y<31&&y>18)) continue;F.ink([[x,y],[x+.6,y+1.6],[x+1,y+3]],.75,'#5a4a42',{dry:0});}
      const w=i=>3*Math.sin(t*2.2+i*.8),L=(q,k,i)=>lock(F,q,k,i%4===1?'#3d3430':this.hair,i%3?'#5b504a':this.lit);
      [[[-20,-44],[-56,-30],[-62+w(1),20],[-74+w(1),66]],[[-10,-50],[-48,-44],[-54+w(2),6],[-52+w(2),78]],[[-24,-30],[-44,0],[-40+w(3),40],[-60+w(3),86]],[[-8,-44],[-34,-20],[-32,22],[-34+w(4),72]],[[-2,-40],[-22,-22],[-20,8],[-26+w(5),48]]].forEach((q,i)=>L(q,[15,15,13,12,8][i],i));
      F.fill(closed(soft([[-40,-10],[-46,-34],[-22,-58],[8,-62],[31,-46],[14,-44],[0,-32],[-12,-14],[-40,-10]])),this.hair);
      [[[26,-46],[4,-60],[-26,-54],[-48,-28]],[[30,-42],[14,-52],[-10,-44],[-28,-12]],[[31,-41],[25,-37],[27,-30],[22,-24]]].forEach((q,i)=>L(q,[8,7,3][i],i+1));
    }},
  Galadriel:{skin:'#f0dcc0',hair:'#d1a13c',lit:'#f0d58a',eye:'#5d7f9c',eyes:.62,seed:21,brow:2,cheek:[[10,20],[15,27],[16,33]],
    face:[[-34,-28],[6,-51],[28,-41],[32,-26],[31.5,-16],[36.5,-5],[43,5],[42,9.5],[35.5,12],[35.5,15.5],[41,20.5],[38,24.5],[40,29],[35,34],[37,41],[33,48],[24,51.5],[2,43],[-24,24],[-34,-28]],
    hairdo(F,{t}) {
      const w=(i,k)=>k*Math.sin(t*1.7+i*.7);
      for(let i=0;i<9;i++){const x=-44+i*5.4,l=250-15*Math.abs(i-3);lock(F,[[-10+i*2,-52+i*1.4],[x-14,-24],[x-22+w(i,3),60],[x-34-7*noise(i,3)+w(i,8),150],[x-52+16*noise(i,1)+w(i,15),l]],i<6?13:9,i%3===1?'#bb8a2e':this.hair,i%2?this.lit:'#8a6220');}
      F.fill(closed(soft([[-38,6],[-46,-26],[-24,-56],[8,-60],[29,-45],[16,-40],[4,-20],[-6,10],[-38,6]])),this.hair);
      [[[27,-45],[2,-56],[-28,-44],[-42,-4]],[[29,-42],[12,-44],[-2,-22],[-12,14]],[[24,-44],[4,-46],[-14,-26],[-26,12]]].forEach((q,i)=>lock(F,q,6,this.hair,i%2?'#8a6220':this.lit));
      F.ink([[31,-32],[10,-36],[-16,-30],[-44,-16]],3.6,INK,{dry:0});F.ink([[31,-32],[10,-36],[-16,-30],[-44,-16]],2.2,'#e8e6da',{dry:0});F.fill(disc(28,-32,2.8),'#fff');
    }},
  'King of the Dead':{skin:'#b9cbb9',hair:'#dfe8da',lit:'#8fa79d',eye:'#eef8e4',eyes:.42,seed:31,brow:3,cheek:[[4,10],[12,24],[10,42]],
    face:[[-34,-30],[6,-52],[28,-42],[35,-26],[31,-15],[39,-5],[50,8.5],[46,13],[35,14],[34,17],[38,21],[35,25],[37,29.5],[33,35],[37,46],[33,57],[24,61],[0,44],[-22,20],[-34,-30]],
    hairdo(F,{t}) {
      // Hollows under the eye and the cheekbone
      F.fill(closed(soft([[2,-4],[16,0],[31,-4],[24,4],[10,5],[2,-4]])),'#6f8880');F.fill(closed(soft([[-4,16],[10,18],[18,30],[12,46],[2,34],[-4,16]])),'#93aaa0');
      const w=(i,k)=>k*Math.sin(t*1.5+i),L=(q,k,i)=>lock(F,q,k,i%3?this.hair:'#b8c9be',this.lit,.8);
      [[[-10,-48],[-44,-30],[-62+w(1,4),40],[-92+w(1,10),120]],[[-6,-44],[-40,-14],[-48+w(2,4),60],[-58+w(2,9),150]],[[-4,-40],[-26,-10],[-30+w(3,3),50],[-44+w(3,8),110]],[[-2,-36],[-14,-8],[-16,30],[-26+w(4,6),84]]].forEach((q,i)=>L(q,8,i));
      [[[24,54],[32,80],[26+w(5,4),120],[34+w(5,8),168]],[[14,54],[18,84],[8+w(6,5),130],[12+w(6,9),190]],[[4,46],[4,80],[-6+w(7,5),120],[-4+w(7,8),150]],[[33,18],[40,30],[38,52],[44+w(8,3),84]]].forEach((q,i)=>L(q,[8,8,6,4][i],i+1));
      F.fill(closed(soft([[-38,-4],[-44,-30],[-20,-56],[10,-60],[30,-45],[8,-34],[-10,-6],[-38,-4]])),this.hair);
      // The crown: an old iron band, two of its points broken off
      const b=closed([[-47,-28],[-50,-46],[-46,-62],[-40,-46],[-31,-50],[-26,-74],[-19,-54],[-8,-56],[-2,-68],[4,-57],[14,-56],[20,-79],[27,-52],[33,-50],[35,-32],[8,-38],[-20,-36]].map(([a,q])=>slip(a,q,4,1.4)));F.line(b,5,INK);F.fill(b,'#5c706c');for(const [x,y] of [[-36,-42],[-6,-47],[22,-44]]) F.ink([[x,y],[x+5,y-3],[x+11,y+1]],1.8,'#a9bfb4');
    }},
};

/* ---------- Tall folk: one skeleton, and clothes that are nothing alike ---------- */
const HIP=-520,TURN=2.2,STEP=205;
/** Hobbit actions, stretched to arms this long. */
const long=o=>o&&({...o,...(o.x===undefined?{}:{x:(o.x-2)*1.72+4,y:(o.y+392)*1.72-820})}),REST={near:{x:26,y:-548,a:1.5,hand:'rest'},far:{x:62,y:-552,a:1.4,hand:'rest'}};
/** The Sword that was Broken, from the fist along a. */
function anduril(F,x,y,a) {const {c,fill,line,ink}=F;c.save();c.translate(x,y);c.rotate(a);const b=closed([[14,-9],[120,-10.5],[250,-8.5],[318,-6],[350,0],[318,6],[250,8.5],[120,10],[14,9]].map(([u,v])=>slip(u,v,5,1.2)));c.save();c.shadowColor='#f6e6b8';c.shadowBlur=26;fill(b,'#e4e2d2');c.restore();line(b,5.4,INK);fill(b,'#dcdcd0');ink([[18,0],[160,-1],[330,0]],2.4,'#8a8d86',{dry:0});for(let i=0;i<9;i++) ink([[44+i*24,-4],[50+i*24,-1],[46+i*24,4]],1.4,'#b08a3a',{dry:0});ink([[12,-34],[17,0],[12,34]],13,INK,{dry:0});ink([[12,-32],[17,0],[12,32]],8,'#b99a55',{dry:0});ink([[8,0],[-22,1],[-46,0]],13,INK,{dry:0});ink([[8,0],[-22,1],[-44,0]],8,'#3c2c26',{dry:0});const p=disc(-51,0,9);line(p,5,INK);fill(p,'#b99a55');c.restore();}

const FOLK={
  Aragorn:{skin:HEADS.Aragorn.skin,sleeve:'#5a5140',far:'#403a30',head:1.34,legs:{hose:'#3d3936',boot:'#4d382a'},
    under({cloth,fold,hairs,at,limbs,F}) {
      limbs([at([[-26,-545],[-84,-400],[-138,-262]]).map(([x,y],i)=>[x,y,[13,12,8][i]])],'#33271f',3.4);F.ink(at([[-20,-540],[-70,-424],[-122,-290]]),2,'#8a7550');
      cloth([[[-58,-846],[-82,-700],[-72,-548],[-100,-392]],[[-100,-392],[-62,-376],[-34,-392]],[[-34,-392],[10,-372],[78,-394]],[[78,-394],[88,-550],[86,-700],[66,-848]],[[66,-848],[10,-872],[-58,-846]]],'#5f5642',{w:5.4,inner:()=>{for(const [q,w] of [[[[20,-840],[6,-700],[16,-560]],4.6],[[[56,-820],[62,-690],[50,-570]],3.4],[[[-30,-800],[-44,-690],[-30,-570]],4],[[[10,-520],[-4,-450],[8,-380]],4.4],[[[50,-520],[58,-460],[46,-392]],3.4],[[[-44,-520],[-66,-460],[-58,-392]],4]]) fold(q,w);hairs(at([[-46,-790],[-60,-660],[-52,-570]]),8,'#241f1c',5);fold([[-84,-540],[0,-528],[90,-546]],12,'#2b201a');fold([[36,-556],[60,-540],[42,-522]],4,'#c0a058');}});
    },
    over({cloth,fold,hairs,at,W,F}) {
      cloth([[[24,-872],[-62,-852],[-122,-700],[-146,-480]],[[-146,-480],[-176,-260],[-226,-96]],[[-226,-96],[-186,-104],[-168,-130]],[[-168,-130],[-148,-62],[-100,-70]],[[-100,-70],[-88,-124],[-62,-152]],[[-62,-152],[-44,-108],[-16,-134]],[[-16,-134],[-46,-420],[-26,-660],[50,-834]],[[50,-834],[46,-866],[24,-872]]],'#56634f',{w:6,inner:()=>{for(const [q,w] of [[[[0,-850],[-74,-690],[-92,-470],[-168,-130]],6],[[[20,-816],[-44,-640],[-66,-420],[-100,-70]],5],[[[-92,-470],[-66,-450],[-50,-476]],3.4],[[[-126,-560],[-138,-380],[-200,-130]],4.6]]) fold(q,w);hairs(at([[-80,-760],[-116,-520],[-160,-240]]),11,'#22281f',6);hairs(at([[-10,-800],[-48,-660],[-62,-520]]),7,'#22281f',5);}});
      cloth([[[52,-836],[24,-884],[-20,-904]],[[-20,-904],[-76,-900],[-100,-856]],[[-100,-856],[-80,-820],[-16,-816]],[[-16,-816],[26,-812],[52,-836]]],'#616f59',{w:5,inner:()=>{fold([[-78,-880],[-36,-868],[6,-832]],3.6);fold([[-46,-896],[-8,-876],[30,-842]],3);}});
      const [x,y]=W(47,-836),g=disc(x,y,9,12,.2);F.line(disc(x,y,13,16,.2),4,INK);F.fill(disc(x,y,13,16,.2),'#cfd2c8');F.fill(g,'#3f9a5c');F.fill(disc(x-2,y-4,2.6),'#c9f0cf');
    }},
  Galadriel:{skin:HEADS.Galadriel.skin,sleeve:'#ece6d6',far:'#cfc8b8',head:1.26,wide:'#ece6d6',
    under({cloth,fold,hairs,at,sway}) {
      cloth([[[-40,-856],[-58,-730],[-40,-604],[-70,-400],[-126,-130],[-196+sway,-10]],[[-196+sway,-10],[-120,18],[-40,2]],[[-40,2],[40,20],[136+sway,2]],[[136+sway,2],[98,-200],[66,-420],[40,-604],[62,-730],[44,-852]],[[44,-852],[4,-872],[-40,-856]]],'#efeadb',{w:5,stain:.45,inner:()=>{for(const [q,w] of [[[[24,-590],[36,-400],[52,-200],[100,-10]],4.2],[[[0,-590],[-6,-380],[10,-180],[24,4]],3.4],[[[-24,-590],[-44,-380],[-60,-180],[-70,2]],4.4],[[[-46,-420],[-90,-200],[-150,-20]],3.6],[[[10,-840],[2,-740],[12,-640]],3],[[[40,-300],[24,-270],[34,-230]],2.6],[[[-60,-240],[-40,-214],[-52,-170]],2.6]]) fold(q,w,'#6d6a6c');hairs(at([[-30,-560],[-70,-330],[-130,-60]]),9,'#a8a49c',6);fold([[-46,-612],[4,-596],[48,-614]],8,'#b7b9b4');fold([[20,-602],[30,-520],[24,-440]],4.4,'#b7b9b4');}});
    },
    over({cloth,fold,at,hairs}) {cloth([[[16,-870],[-50,-852],[-92,-700],[-120,-480]],[[-120,-480],[-190,-250],[-290,-40]],[[-290,-40],[-240,-20],[-190,-34]],[[-190,-34],[-150,-8],[-104,-20]],[[-104,-20],[-70,-330],[-50,-640],[24,-840]],[[24,-840],[26,-862],[16,-870]]],'#dcd8cc',{w:5,stain:.5,inner:()=>{for(const q of [[[-20,-820],[-70,-600],[-120,-330],[-240,-30]],[[4,-810],[-40,-600],[-84,-330],[-150,-20]],[[-100,-560],[-150,-330],[-270,-60]]]) fold(q,4,'#6d6a6c');hairs(at([[-60,-700],[-100,-450],[-180,-140]]),10,'#a8a49c',6);}});}},
  Sauron:{skin:'#2f2629',sleeve:'#322d33',far:'#242026',head:1.62,edge:'#0d0b0e',lost:true,big:1.17,
    under({cloth,fold,hairs,at,sway,F,W}) {
      const E='#a5472c';
      cloth([[[-92,-846],[-108,-700],[-78,-560],[-110,-300],[-150+sway,-30]],[[-150+sway,-30],[-112,-56],[-88,-14]],[[-88,-14],[-40,-50],[-6,-4]],[[-6,-4],[40,-52],[70,-10]],[[70,-10],[96,-50],[136+sway,-26]],[[136+sway,-26],[104,-300],[82,-560],[112,-700],[92,-846]],[[92,-846],[10,-884],[-92,-846]]],'#2b272d',{w:6.4,inner:()=>{
        for(const y of [-770,-700,-634]) {fold([[-104,y-8],[0,y+22],[108,y-14]],6,'#0d0b0e');fold([[10,y+30],[60,y+18],[104,y-2]],2.6,E);}
        fold([[-90,-566],[0,-548],[92,-570]],15,'#0d0b0e');fold([[-80,-566],[0,-550],[88,-570]],5,'#6d5a4a');
        for(const q of [[[40,-540],[60,-300],[92,-50]],[[4,-540],[-6,-300],[14,-20]],[[-44,-540],[-66,-300],[-92,-30]]]){fold(q,5.6,'#0d0b0e');fold(q.map(([x,y])=>[x+9,y+10]),2.2,E);}hairs(at([[-60,-520],[-90,-320],[-130,-80]]),10,'#4c434a',5);}});
      for(const [x,y,l] of [[60,-860,54],[96,-830,46]]){const q=at([[x-20,y+26],[x,y-l*.4],[x+l*.7,y-l]]);F.ink(q,12,'#0d0b0e',{dry:0});F.ink(q.map(([a,b])=>[a+3,b+2]),3,E,{dry:.3});}
    },
    over({cloth,fold,hairs,at,F}) {
      cloth([[[40,-890],[-70,-872],[-150,-720],[-190,-470]],[[-190,-470],[-250,-260],[-330,-120]],[[-330,-120],[-280,-124],[-262,-150]],[[-262,-150],[-276,-70],[-230,-10]],[[-230,-10],[-196,-40],[-186,-90]],[[-186,-90],[-150,-20],[-110,-24]],[[-110,-24],[-90,-380],[-60,-660],[56,-846]],[[56,-846],[60,-880],[40,-890]]],'#1e1a20',{w:6.4,inner:()=>{for(const q of [[[0,-850],[-90,-680],[-130,-440],[-262,-150]],[[20,-820],[-60,-620],[-96,-380],[-186,-90]],[[-150,-600],[-190,-380],[-300,-140]]]){fold(q,6,'#0b090c');fold(q.map(([x,y])=>[x+10,y+6]),2.4,'#7d3a2c');}hairs(at([[-100,-760],[-150,-500],[-230,-220]]),12,'#463c42',6);}});
      const p=closed(soft(at([[-80,-836],[-92,-884],[-30,-918],[44,-906],[84,-856],[60,-816],[-10,-800],[-80,-836]])));F.line(p,8,'#0d0b0e');F.fill(p,'#38323a');F.ink(at([[-60,-866],[0,-890],[64,-858]]),4,'#a5472c');F.ink(at([[-70,-836],[0,-850],[66,-828]]),4,'#0d0b0e');
      for(const [x,l,k] of [[-70,-70,1.05],[-30,-24,1.3],[16,20,1]]){const q=at([[x,-890],[x+l*.4,-930*1],[x+l,-900-78*k]]);F.ink(q,12,'#0d0b0e',{dry:0});F.ink(q.map(([a,b])=>[a+3,b+2]),2.8,'#a5472c',{dry:.3});}
    },
    headdraw:sauronHelm},
  'King of the Dead':{skin:HEADS['King of the Dead'].skin,sleeve:'#8aa298',far:'#6b827a',head:1.36,wide:'#8aa298',mist:true,
    under({cloth,fold,hairs,at,sway,limbs}) {
      cloth([[[-50,-850],[-66,-700],[-50,-560],[-84,-300],[-120+sway,-96]],[[-120+sway,-96],[-98,-150],[-80,-60]],[[-80,-60],[-52,-130],[-26,-40]],[[-26,-40],[0,-120],[30,-56]],[[30,-56],[52,-136],[96+sway,-84]],[[96+sway,-84],[74,-300],[56,-560],[74,-700],[56,-850]],[[56,-850],[6,-872],[-50,-850]]],'#9db4a8',{w:5,inner:()=>{for(const q of [[[24,-840],[14,-700],[22,-560]],[[-20,-840],[-34,-700],[-22,-560]],[[30,-540],[40,-300],[52,-136]],[[0,-540],[-14,-300],[0,-120]],[[-34,-540],[-52,-300],[-52,-130]]]) fold(q,4.2);for(let i=0;i<6;i++) fold([[-26+3*i,-790+34*i],[14,-774+34*i],[48-2*i,-794+34*i]],3,'#5b726c');hairs(at([[-40,-520],[-66,-320],[-100,-130]]),9,'#5b726c',6);fold([[-56,-560],[0,-546],[60,-562]],8,'#48605b');}});
    },
    over({cloth,fold,hairs,at}) {cloth([[[20,-872],[-58,-854],[-104,-700],[-130,-480]],[[-130,-480],[-176,-300],[-262,-190]],[[-262,-190],[-206,-196],[-190,-230]],[[-190,-230],[-196,-150],[-160,-96]],[[-160,-96],[-128,-170],[-110,-200]],[[-110,-200],[-90,-140],[-66,-130]],[[-66,-130],[-60,-420],[-36,-660],[38,-838]],[[38,-838],[36,-866],[20,-872]]],'#7a938a',{w:5.4,inner:()=>{for(const q of [[[-6,-846],[-74,-680],[-96,-460],[-190,-230]],[[14,-816],[-44,-630],[-70,-420],[-110,-200]]]) fold(q,5);hairs(at([[-70,-740],[-110,-500],[-170,-300]]),11,'#48605b',6);}});}},
};
/** A black helm with a crown of iron thorns and one lidless eye burning in the slit. */
function sauronHelm(F,{x,y,s,a,flip,mood,t,roar=0}) {
  const {c,fill,line,ink,inside}=F,E='#b04d2c',K='#0d0b0e';c.save();c.translate(x,y);c.scale(s*flip,s);c.rotate(a);
  for(const [q,w] of [[[[-34,-38],[-50,-70],[-74,-104]],10],[[[-14,-48],[-22,-90],[-26,-146]],12],[[[10,-50],[18,-88],[26,-124]],10.5],[[[28,-40],[44,-60],[64,-92]],8],[[[-40,-18],[-66,-34],[-100,-50]],8.5]]){const p=soft(q),b=bough(p.map(([u,v],i)=>[u,v,Math.max(.4,w*(1-i/(p.length-1))**.9)]));line(b,2.2,K);fill(b,'#2d282f');ink(q.map(([u,v])=>[u+2,v+2]),1.6,E,{dry:.3});}
  // Roaring, the jaw drops from a hinge under the cheek plate, and the fire inside shows
  if(roar>0){const Q=([u,v])=>[u-(v-36)*.1*roar,36+(v-36)*(.5+.5*roar)],m=closed(soft([[52,6],[20,6],[-6,18],[-16,44],[-4,72],[18,90],[46,90],[33,76],[23,60],[21,42],[31,22],[52,6]].map(Q)));fill(m,'#160907');
    c.save();c.shadowColor='#ff6a20';c.shadowBlur=16;for(const [l,col] of ['#a8321c','#e0651f','#f6b23a','#fde9a0'].entries()){const k=[1,.76,.52,.3][l],w=i=>4*noise(Math.floor(t*10)*.8+i,l),P=(u,v)=>Q([mix(2,u,k),mix(52,v,k)]),tl=(u0,v0,u,v,u1,v1)=>[P(u0,v0),P(mix(u0,u,.55),mix(v0,v,.25)),P(u,v),P(mix(u1,u,.42),mix(v1,v,.62)),P(u1,v1)];fill(closed([P(-10,30),...tl(6,16,46+w(1),20+w(2),24,31),...tl(24,31,80+w(3),36+w(4),32,47),...tl(32,47,64+w(5),54+w(6),28,61),...tl(28,61,56+w(7),76+w(8),12,82),P(-6,74)]),col);}c.restore();
    for(const [u,v,h] of [[4,76,-22],[20,86,-28],[36,86,-21]]){const z=closed([[u-6,v+4],[u+6,v+4],[u-1,v+h]].map(Q));line(z,2.6,K);fill(z,'#4a434c');}
    const j=closed([[-42,26],[-38,54],[-24,82],[-8,94],[2,116],[14,104],[30,107],[44,128],[50,104],[55,82],[46,80],[38,88],[18,86],[0,72],[-10,46],[-6,26]].map(Q));line(j,6,K);fill(j,'#332e35');inside(j,()=>{F.stain(-400,-400,800,800,.8);ink([[-30,52],[-14,80],[14,100],[44,98]].map(Q),2.2,E,{dry:.3});ink([[-34,40],[-20,70],[6,94]].map(Q),3,K,{dry:.3});});}
  // Upper fangs, rooted behind the lip of the helm
  if(roar>0) for(const [u,v,h] of [[13,15,21],[28,11,28],[44,8,17]]){const z=closed([[u-6.5,v-8],[u+6.5,v-8],[u+4,v+h*.35],[u-1,v+h*(.5+.5*roar)],[u-4,v+h*.3]]);line(z,2.6,K);fill(z,'#4a434c');}
  const d=closed((roar>0?[[-44,4],[-50,-26],[-34,-50],[-6,-62],[20,-58],[38,-38],[41,-22],[60,6],[50,11],[34,12],[16,15],[2,24],[-6,38],[-12,56],[-26,52],[-40,42]]:[[-44,4],[-50,-26],[-34,-50],[-6,-62],[20,-58],[38,-38],[41,-22],[60,6],[50,12],[53,30],[45,33],[46,50],[37,52],[30,78],[14,64],[-2,70],[-14,50],[-40,42]]).map(([u,v])=>slip(u,v,6,1.6)));line(d,6,K);fill(d,'#332e35');
  inside(d,()=>{F.stain(-400,-400,800,800,.8);fill(closed([[-60,-14],[0,-23],[46,-27],[70,10],[56,14],[40,2],[6,6],[-6,34],[-16,60],[-60,60]]),'#262128');ink([[-50,-15],[-4,-24],[44,-28]],4.4,K,{dry:0});ink([[-48,-20],[-4,-29],[42,-33]],1.6,E,{dry:.4});ink([[42,3],[8,7],[-5,34],[-15,58]],4.4,K,{dry:0});ink([[40,7],[13,11],[1,36],[-9,58]],1.6,E,{dry:.3});ink([[-36,-44],[-18,-34],[-6,-24]],2.6,K);for(const [u,v] of [[-34,-4],[-30,16],[-26,36],[-14,-8]]) ink([[u,v],[u+2,v+2],[u+3,v]],3.4,'#6d5a4a',{dry:0});for(let i=0;i<4;i++) ink([[24+i*4,24+i*3],[25+i*3,38],[20+i*3,56]],2.4,K,{dry:0});ink([[4,-52],[14,-30],[30,-24]],2,E);ink([[42,14],[36,34],[26,58]],2.4,E,{dry:.3});
    // The slit, and the Eye in it
    const wide=mood==='shocked'?1.3:mood==='pained'?.6:1,f=1+.1*Math.sin(t*5)+.08*noise(t*7,2),slit=closed(soft([[2,-8],[16,-19*wide],[34,-18*wide],[43,-9],[32,-1],[14,0],[2,-8]]));line(slit,4,K);fill(slit,'#1a0b08');inside(slit,()=>{c.save();c.shadowColor='#ff6a20';c.shadowBlur=16;fill(disc(25,-9.5,13*f,8*wide*f),'#d8501c');c.restore();fill(disc(25.5,-9.5,9.6,6.6*wide),'#f7b52e');fill(disc(26,-9.5,4,5*wide),'#ffe27a');fill(disc(26.5,-9.5,1.5,6.2*wide),'#120806');});});
  {const g=c.createRadialGradient(26,-9,0,26,-9,58);g.addColorStop(0,'rgba(255,120,40,.4)');g.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=g;c.fillRect(-36,-70,124,124);}
  c.restore();
}
/** Someone tall, head to foot from the side, facing right, feet at 0,0 and about 1060 high. */
function folk(c,name,{t,action='stays still',v=1,mood='serious',object=null,nib=1,pose=null,helm=null}) {
  const D=FOLK[name],P=pose??HOBBIT_ACTS[action](v,object),walk=action==='walks',ph=(t/TURN)%1,swing=walk?Math.sin(ph*Math.PI*2):0,kneel=action==='kneels',drop=kneel?236*v:P.drop??0,lean=(P.lean??0)*.8,bob=walk?-9*Math.abs(swing):2*Math.sin(t*1.8),big=D.big??1;c.scale(big,big);
  // swirl throws the skirts out behind a fall: the hem goes furthest, and late
  const place=(x,y)=>{if(y>=HIP) {const j=(y-HIP)/-HIP;return [x+(P.swirl??0)*j**1.7+(P.swirl?34*j*Math.sin(t*9-j*4):0),y*(1-drop/-HIP)+bob*clamp(y/HIP)-Math.abs(P.swirl??0)*.3*j*j];}const k=clamp((HIP-y)/90),Y=y-HIP,a=lean*k;return [x*Math.cos(a)-Y*Math.sin(a),x*Math.sin(a)+Y*Math.cos(a)+HIP+drop+bob];};
  const W=(x,y,k)=>{const [a,b]=slip(x+400,y+1300,k,4),d=clamp((-x-70)/190),[X,Y]=place(a-400,b-1300),f=t*(walk?3.6:2.4)+y*.012;return [X-d*((walk?22:6)+20*Math.sin(f)),Y+d*12*Math.sin(f+1.2)];};
  const F=figure(c,W,nib),{limbs,ink,fill,hairs,line}=F,sway=walk?26*swing:5*Math.sin(t*1.6),edge=D.edge??INK,kit={...F,F,W,sway};
  const foot=u=>{u%=1;if(u<.55) return [mix(STEP/2,-STEP/2,u/.55),0,u>.44?(u-.44)*2.2:0];const w=(u-.55)/.45;return [mix(-STEP/2,STEP/2,w*w*(3-2*w)),-46*Math.sin(Math.PI*w),mix(.24,-.12,w)];};
  if(D.mist){const g=c.createRadialGradient(0,-480,60,0,-480,620);g.addColorStop(0,'rgba(196,232,214,.34)');g.addColorStop(1,'rgba(170,220,200,0)');c.fillStyle=g;c.fillRect(-640,-1120,1280,1280);}
  const arm=(o,shoulder,col,far)=>{
    const s=place(...shoulder),w=place(o.x,o.y),{e,end}=elbow(s,w,154,146),dx=end[0]-e[0],dy=end[1]-e[1],d=Math.hypot(dx,dy)||1,u=[dx/d,dy/d],n=[-u[1],u[0]],cuff=[end[0]-u[0]*24,end[1]-u[1]*24],A=o.a+lean,h=[end[0]+u[0]*3,end[1]+u[1]*3];noteArm(c,{who:name,from:s,want:w,end,r:12});
    limbs([[[...cuff,13],[...end,11.5]]],D.skin,3,edge);if(o.blade!==undefined) anduril(F,h[0]+Math.cos(A)*28,h[1]+Math.sin(A)*28,o.blade+lean);
    const thing=object&&!far&&P.near?.hand;if(thing&&object!=='lantern') OBJECTS[object](F,h[0]+Math.cos(A)*28,h[1]+Math.sin(A)*28-5,t);hand(F,...h,A,o.hand,{skin:D.skin,up:o.up??1,s:far?1.28:1.36,lost:D.lost&&!far});if(thing&&object==='lantern') OBJECTS.lantern(F,h[0]+24,h[1]+10,t);
    // A wide sleeve hangs from the forearm; a narrow one ends at the wrist
    if(D.wide){const dn=(p,q,l)=>[p[0]+q,p[1]+l],k=u[1]<.5?1:.35,z=8*Math.sin(t*2.2),q=[dn(cuff,-n[0]*18,-16),dn(cuff,8,20),dn(cuff,-16+z,20+120*k),dn(e,z,30+110*k),dn(e,-18,20),dn(e,-6,-20)],p=closed(soft([...q,q[0]]));line(p,6,INK);fill(p,far?D.far:D.wide);ink([dn(cuff,-4,6),dn(cuff,-30,60*k+20),dn(e,10,90*k)],3.2,'#6d7472');}
    limbs([[[...s,33],[mix(s[0],e[0],.35),mix(s[1],e[1],.35),36],[...e,28],[...cuff,20]]],col,3.8,edge);const E=D.lost?'#a5472c':INK;ink([[cuff[0]+n[0]*21,cuff[1]+n[1]*21],[cuff[0]+u[0]*4,cuff[1]+u[1]*4],[cuff[0]-n[0]*21,cuff[1]-n[1]*21]],4,E);
    if(!far){for(let i=0;i<3;i++) ink([[e[0]+(i-1)*14-n[0]*6,e[1]+(i-1)*14-22],[e[0]+(i-1)*12+4,e[1]+(i-1)*12-6],[e[0]+(i-1)*14+13,e[1]+(i-1)*11+11]],3.4,E,{dry:.3});hairs([[mix(s[0],e[0],.2)-20,mix(s[1],e[1],.2)],[mix(s[0],e[0],.6)-18,mix(s[1],e[1],.6)],[e[0]-13,e[1]-9]],7,'#2a2624',4);}
  };
  const mv=(o,k)=>armTo(REST[k],{hand:'rest',...long(o)},v),near=walk?{x:40-104*swing,y:-556-22*Math.abs(swing),a:1.25+.5*swing,hand:'rest'}:mv(P.near,'near'),far=walk?{x:56+104*swing,y:-556-22*Math.abs(swing),a:1.25-.5*swing,hand:'rest'}:mv(P.far,'far');
  arm(far,[26,-818],D.far,true);
  if(D.legs){
    const {hose,boot}=D.legs,dim='#2b2826',shoe=(ax,ay,tip,col)=>{const p=Math.cos(tip),q=Math.sin(tip),z=(a,b)=>[ax+a*p-b*q,ay+a*q+b*p];limbs([[[...z(0,-120),27],[...z(0,-50),23],[...z(2,2),21],[...z(26,20),16.5],[...z(64,26),13],[...z(84,28),9]]],col,3.6);ink([z(-26,-126),z(0,-116),z(28,-128)],4);ink([z(-16,-40),z(2,-34),z(20,-42)],3);ink([z(-14,-8),z(6,-6),z(22,-14)],2.6);};
    const leg=(ox,[x,l,tip],a,b)=>{const hy=HIP+drop+bob,ax=x+ox*.5-10-60*Math.sin(tip),ay=l-36-30*Math.abs(tip),kx=(ox+ax)/2+22-l*.9,ky=(hy+ay)/2-10;limbs([[[ox,hy,46],[kx,ky,34],[ax,ay-70,25]]],a,3.6);ink([[kx-20,ky+6],[kx+4,ky+14],[kx+26,ky+4]],3);shoe(ax,ay,tip,b);};
    if(kneel&&v>.5){const y=HIP+drop;limbs([[[-10,y,44],[-10,-50,32],[-90,-34,26],[-160,-30,20]]],dim,3.6);limbs([[[-150,-30,20],[-200,-24,18],[-226,-4,12]]],'#33261e',3.6);limbs([[[14,y,46],[158,-262,34],[140,-130,25]]],hose,3.6);shoe(134,-36,0,boot);}
    else{leg(-14,walk?foot(ph+.5):P.feet?.[1]??[52,0,0],dim,'#33261e');leg(14,walk?foot(ph):P.feet?.[0]??[-20,0,0],hose,boot);}
  }
  D.under(kit);// Collars stop at the base of the neck, so it shows between them and the jaw
  const hy=D.lost?-1034:-976;{const p=place(16,-838),q=place(24,hy+34);const n=D.lost?2.1:1;limbs([[[...p,30*n],[...place(D.lost?2:18,-890),23*n],[...(D.lost?place(4,hy+34):q),22*n]]],D.lost?'#1a161b':D.skin,3.4,edge);if(!D.lost) ink([place(24,-918),place(28,-896),place(36,-878)],2.2,'#7a5a4a',{dry:.3});}D.over(kit);
  if(name!=='Sauron') F.cloth([[[-14,-880],[16,-852],[42,-836]],[[42,-836],[62,-852],[58,-878]],[[58,-878],[30,-858],[-14,-880]]],{Aragorn:'#cbb994',Galadriel:'#f6f1e4','King of the Dead':'#c3d3c6'}[name],{w:3.6});
  {const [x,y]=place(22,hy),o={x,y,s:D.head,a:lean+(P.nod??0)*v+.012*Math.sin(t*1.7),flip:P.flip??1,shut:P.shut,mood,t,who:name};helm?helm(F.c,{...o,nib}):D.headdraw?D.headdraw(F,o):hobbitHead(F,HEADS[name],o);}
  arm(near,[2,-820],D.sleeve,false);
  // Sauron's shoulder plate laps over the top of the arm
  if(D.lost){const q=closed(soft([[-62,-812],[-74,-868],[-18,-906],[44,-880],[58,-816],[26,-772],[-24,-768],[-62,-812]].map(([x,y])=>place(x,y))));line(q,7,edge);fill(q,'#38323a');ink([[-60,-846],[-8,-872],[46,-846]].map(([x,y])=>place(x,y)),4,'#a5472c',{dry:.2});ink([[-46,-800],[0,-812],[42,-796]].map(([x,y])=>place(x,y)),4,'#0d0b0e',{dry:.2});}
  // The dead do not quite reach the ground
  if(D.mist) for(let i=0;i<34;i++){const x=-230+460*rnd(i)+26*Math.sin(t*.9+i),y=-128+140*rnd(i+4),l=80+150*rnd(i+7);ink([[x-l*.5,y+8],[x,y-7],[x+l*.5,y+6]],5+12*rnd(i+2),i%3?'rgba(206,228,214,.55)':'rgba(150,186,174,.5)',{dry:.8,k:i});}
}

/* ---------- Gollum ---------- */
const G={skin:'#a3a688',dark:'#7f8369',lit:'#c9cba9'};
const GOLLUM_ACTS={'stays still':()=>({}),walks:()=>({}),'looks away':v=>({flip:v>.5?-1:1}),'bows head':v=>({nod:.5,dy:26}),'leans in':()=>({dx:56,dy:10,nod:-.1}),points:v=>({arm:{x:262,y:-232,a:-.12,hand:v>.4?'point':'rest'}}),'raises hand to refuse':v=>({dx:-34,dy:-6,arm:{x:226,y:-268,a:-1.2,hand:v>.35?'palm':'rest',up:-1}}),'holds out an object':(v,object)=>({dx:-10,arm:{x:236,y:-214,a:-.12,hand:object==='lantern'?'hold':v>.35?'offer':'rest',up:-1}})};
/** Gollum on his haunches, facing right, feet at 0,0 and about 420 high. */
function gollum(c,{t,action='stays still',v=1,mood='serious',object=null,nib=1}) {
  const F=figure(c,(x,y)=>slip(x+300,y+700,1,2).map((q,i)=>q-[300,700][i]),nib),{limbs,ink,fill,line,hairs,inside}=F,P=GOLLUM_ACTS[action](v,object),walk=action==='walks',ph=(t/1.1)%1,sn=o=>Math.sin((ph+o)*6.283),m=ROUGH_MOODS[mood],br=2*Math.sin(t*2.6),dx=(P.dx??0)*v,dy=(P.dy??0)*v+(walk?-8*Math.abs(sn(0)):0);
  const hip=[-84,-150+dy*.3+br*.4],neck=[58+dx,-272+dy+br],step=o=>walk?[46*sn(o),Math.min(0,-34*Math.cos((ph+o)*6.283))]:[0,0];
  const leg=(o,x,col)=>{const [a,b]=step(o),fx=x+a,fy=b,knee=[x+74+a*.5,-216+b*.5];limbs([[[...hip,30],[mix(hip[0],knee[0],.5),mix(hip[1],knee[1],.5)-6,22],[...knee,17],[knee[0]-34,knee[1]+92,12],[fx-22,fy-34,10.5]]],col,3);ink([[knee[0]-12,knee[1]-10],[knee[0]+6,knee[1]-13],[knee[0]+14,knee[1]+3]],2.6);
    limbs([[[fx-26,fy-34,11],[fx-22,fy-12,12],[fx+18,fy-9,10],[fx+58,fy-3,7]],...[0,1,2].map(i=>[[fx+50,fy-8+i*3,5],[fx+72+i*3,fy-8+i*4,4.4],[fx+90+i*2,fy-2+i*2,3]])],col,2.6);ink([[knee[0]-28,knee[1]+30],[knee[0]-32,knee[1]+80],[fx-14,fy-60]],2,G.dark);};
  const arm=(o,far,col)=>{const s=[neck[0]-(far?-14:16),neck[1]+34],[a,b]=step(o),e=walk||far||!P.arm?{x:(far?166:118)+a*1.2+dx*.7,y:-14+b,a:.3,hand:'flat'}:armTo({x:118,y:-14,a:.3,hand:'flat'},P.arm,v),{e:el,end}=elbow(s,[e.x,e.y],148,146);
    if(object&&!far&&P.arm&&object!=='lantern') OBJECTS[object](F,end[0]+Math.cos(e.a)*22,end[1]+Math.sin(e.a)*22-4,t);hand(F,...end,e.a,e.hand,{skin:col,up:e.up??1,s:1.14});if(object==='lantern'&&!far) OBJECTS.lantern(F,end[0]+20,end[1]+8,t);
    limbs([[[...s,21],[mix(s[0],el[0],.5),mix(s[1],el[1],.5),13],[...el,13.5],[mix(el[0],end[0],.5),mix(el[1],end[1],.5),11],[...end,8.4]]],col,3);if(!far){ink([[el[0]-9,el[1]-6],[el[0]+1,el[1]-10],[el[0]+9,el[1]-2]],2.4);ink([[mix(s[0],el[0],.2),mix(s[1],el[1],.2)],[mix(s[0],el[0],.6)+3,mix(s[1],el[1],.6)],[el[0]+2,el[1]-14]],2,G.dark);}};
  arm(.5,true,G.dark);leg(0,-20,G.dark);
  // A back like a row of knuckles, ribs you can count
  const back=[[...hip,40],[-74,-232+dy*.6+br,44],[-16,-288+dy*.9+br,43],[neck[0]+2,neck[1]+18,29],[neck[0]+24,neck[1]+22,3]],b=bough(soft(back));line(b,7,INK);fill(b,G.skin);inside(b,()=>{F.stain(-260,-420,800,800,.7);for(let i=0;i<7;i++){const x=-66+dx*.4+i*15,y=-250+dy*.7+br-i*4;ink([[x-10,y+4],[x+6,y+30],[x-2,y+64]],2.8,INK,{dry:.5,k:i});ink([[x-4,y+8],[x+11,y+32],[x+4,y+60]],1.8,G.lit,{dry:.6,k:i});}});
  for(let i=0;i<10;i++){const u=i/9,x=mix(-128,30+dx,u),y=-196+dy*u+br-140*Math.sin(Math.PI*(.06+.5*u))**1.1+16*u;ink([[x-7,y+4],[x,y-5],[x+8,y+3]],3.6,INK,{dry:0,k:i});}
  // What is left of his clothes
  F.cloth([[[-136,-164],[-132,-108],[-146,-60]],[[-146,-60],[-116,-78],[-104,-46]],[[-104,-46],[-84,-76],[-58,-54]],[[-58,-54],[-40,-110],[-46,-178]],[[-46,-178],[-92,-190],[-136,-164]]],'#5b4f40',{w:4,inner:()=>{F.fold([[-110,-170],[-116,-120],[-110,-60]],3.4);F.fold([[-74,-176],[-70,-120],[-80,-64]],3);}});
  leg(.5,-56,G.skin);
  limbs([[[neck[0]-14,neck[1]+20,23],[neck[0]+14,neck[1]-6,14],[neck[0]+36,neck[1]-40,12.5]]],G.skin,2.8);
  // The head: too big for him, bald but for a few strands, with eyes like lamps
  c.save();c.translate(neck[0]+56,neck[1]-68);c.scale(1.08*(P.flip??1),1.08);c.rotate((P.nod??0)*v+.03*Math.sin(t*2.3));
  const j=5*m.open,face=closed(soft([[-50,4],[-54,-28],[-34,-54],[2,-62],[30,-48],[38,-26],[36,-14],[44,0],[52,10],[46,16],[40,17],[45,23],[40,28+j*.3],[42,33+j],[34,40+j],[22,48+j],[-8,40],[-34,28],[-50,4]]));line(face,6,INK);fill(face,G.skin);inside(face,()=>{F.stain(-400,-400,800,800,.6);ink([[-6,14],[8,24],[10,38]],2.4,G.dark);ink([[-30,-40],[-10,-50],[14,-48]],1.8,G.lit);});
  {const shut=blink(t,8),o=(1-Math.max(0,m.lid)*.7)*(m.lid<0?1.14:1),e=closed(soft([[4,-10],[10,-24*o],[22,-29*o],[35,-22*o],[37,-9],[28,0],[14,1],[4,-10]]));if(shut) ink([[4,-10],[20,-4],[36,-10]],3.4,INK,{dry:0});else{const g=c.createRadialGradient(22,-13,0,22,-13,62);g.addColorStop(0,'rgba(226,240,170,.42)');g.addColorStop(1,'rgba(210,230,150,0)');c.fillStyle=g;c.fillRect(-42,-76,130,130);line(e,4.6,INK);fill(e,'#e9efbf');inside(e,()=>{fill(disc(25,-13,9.4,11),'#b8cf8a');line(disc(25,-13,9.4,11),1.8,'#64794a');fill(disc(26.5,-13,3.4,4.6),INK);fill(disc(23,-18,2.4,2.8),'#fff');});ink([[2,-9],[10,-26*o],[23,-31*o],[38,-21*o]],3.4,INK,{dry:0});}}
  ink([[2,-30+m.outer],[14,-39+m.inner*.6],[30,-38+m.inner],[38,-28+m.inner]],2.8,G.dark,{dry:0});ink([[4,4],[16,8],[30,5]],2,'#6b6e55');
  ink([[41,12],[45,10],[49,12]],2,'#4c4a38',{dry:0});if(m.open>.05){const q=closed(soft([[18,26],[32,23],[42,26],[38,31+j],[26,32+j],[18,26]]));line(q,2.6,INK);fill(q,'#3b2a28');for(const x of [25,33]) ink([[x,25],[x+1,29],[x+2,25]],1.9,'#d9d2a8',{dry:0});}else ink([[14,29-3*m.smile],[24,28],[34,25],[43,26]],2.4,INK,{dry:0});
  {const q=closed(soft([[-20,14],[-32,2],[-36,-18],[-26,-20],[-14,-6],[-12,8],[-20,14]]));line(q,4.4,INK);fill(q,G.skin);ink([[-20,8],[-26,-2],[-28,-12]],1.8,G.dark);}
  for(let i=0;i<13;i++){const x=-46+i*5.6,z=4*Math.sin(t*2+i);ink([[x+16,-55-4*Math.sin(i/13*3.1)],[x-4,-50+5*noise(i,1)],[x-20+z,-18+10*noise(i,2)],[x-24+z*1.6,20+32*rnd(i+3)]],1.8,i%4?'#26241f':'#6f6d5c',{dry:.5,k:i});}
  c.restore();arm(0,false,G.skin);
}

/* ---------- Treebeard ---------- */
const E={bark:'#7a7f5c',dark:'#4e523b',lit:'#a9ad84',arm:'#8c6846',beard:'#a9a88c',moss:'#77864c'};
const ENT_ACTS={'stays still':()=>({}),walks:()=>({}),'looks away':v=>({flip:v>.5?-1:1}),'bows head':()=>({nod:.2,lean:.06}),'leans in':()=>({lean:.15,nod:-.03}),points:v=>({arm:{x:640,y:-1420,a:-.08,hand:v>.4?'point':'rest'}}),'raises hand to refuse':v=>({lean:-.05,arm:{x:470,y:-1560,a:-1.25,hand:v>.35?'palm':'rest',up:-1}})};
/** Seven long fingers, smooth and brown. */
function entHand(F,x,y,a,shape,col,up=1) {
  const co=Math.cos(a),si=Math.sin(a),at=([u,v,w])=>[x+u*co-v*up*si,y+u*si+v*up*co,w],n=6,q=[];
  for(let i=0;i<n;i++){const k=i/(n-1),b=shape==='palm'?mix(-.62,.62,k):shape==='point'&&!i?-.04:shape==='point'?.5+.2*k:mix(-.1,.5,k),l=(shape==='point'&&i?64:118)-26*Math.abs(k-.4),curl=shape==='palm'?.1:shape==='point'&&!i?.02:shape==='point'?1:.3,p=[[60,mix(-34,34,k),13]];let u=60,v=mix(-34,34,k),e=b;for(const s of [.45,.33,.25]){u+=Math.cos(e)*l*s;v+=Math.sin(e)*l*s;e+=curl;p.push([u,v,p.length===3?6:11.5]);}q.push(p.map(at));}
  F.limbs([[[-10,0,24],[24,0,36],[62,0,38]].map(at),...q,[[14,-26,14],[44,-66,12],[80,-88,7]].map(at)],col,5);for(const p of q) F.ink([[p[1][0]-7,p[1][1]-7],[p[1][0]+2,p[1][1]],[p[1][0]-5,p[1][1]+8]],2.6,'#5b412b');
}
/** Treebeard from the side, facing right, feet at 0,0 and about 2050 high: about fourteen feet, against a hobbit's 560. */
function treebeard(c,{t,action='stays still',v=1,mood='serious',nib=1}) {
  const P=ENT_ACTS[action](v),walk=action==='walks',ph=(t/3)%1,sn=Math.sin(ph*6.283),lean=(P.lean??0)*v+.008*Math.sin(t*1.1),bob=walk?-16*Math.abs(sn):3*Math.sin(t*1.2),co=Math.cos(lean),si=Math.sin(lean),place=(x,y)=>{const Y=y+640;return Y>0?[x,y]:[x*co-Y*si,x*si+Y*co-640+bob];},W=(x,y,k=0)=>place(...slip(x+800,y+2400,k,7).map((q,i)=>q-[800,2400][i]));
  const F=figure(c,W,nib),{limbs,ink,fill,line,inside,hairs,at}=F,m=ROUGH_MOODS[mood];
  const foot=u=>{u%=1;if(!walk) return [u<.5?-40:70,0];if(u<.56) return [mix(150,-150,u/.56),0];const w=(u-.56)/.44;return [mix(-150,150,w*w*(3-2*w)),-90*Math.sin(Math.PI*w)];};
  const bark=(d,x,y,w,h,n,k)=>inside(d,()=>{F.stain(x,y,w,h,1);for(let i=0;i<n;i++){const X=x+w*rnd(i+k),Y=y+h*rnd(i+k+5),l=60+170*rnd(i+3);ink([[X,Y],[X+16*noise(i,1),Y+l*.5],[X+24*noise(i,2),Y+l]],4+8*rnd(i+1),i%4?E.dark:E.lit,{dry:.7,k:i});}});
  const leg=(ox,[x,l],dim)=>{const q=[[ox,-700+bob,122],[(ox+x)/2+30,-380+l*.6,96],[x,-130+l,84],[x+6,-50+l,100]],b=bough(soft(q));
    // Seven toes, spread like roots
    limbs([...Array.from({length:7},(_,i)=>{const a=mix(-.16,.44,i/6)+(i%2?.05:0),L=[196,232,206,240,208,226,178][i];return [[x+30,-46+l+i*3,30],[x+30+Math.cos(a)*L*.55,-46+l+i*3+Math.sin(a)*L*.3,22],[x+30+Math.cos(a)*L,-14+l+i*4,9]];}),[[x-20,-50+l,34],[x-90,-26+l,24],[x-130,-4+l,9]]],dim?E.dark:E.bark,6);
    for(let i=0;i<6;i++){const a=mix(-.1,.38,i/5);ink([[x+70,-42+l+i*5],[x+30+Math.cos(a)*150,-44+l+i*5+Math.sin(a)*70],[x+30+Math.cos(a)*190,-30+l+i*5+Math.sin(a)*40]],1.8,INK,{dry:0,k:i});}
    line(b,13,INK);fill(b,dim?'#5f6448':E.bark);bark(b,Math.min(ox,x)-150,-800,400,760+l,34,dim?20:3);};
  const arm=(o,far)=>{const s=place(far?60:-10,-1420),w=place(o.x,o.y),{e,end}=elbow(s,w,350,330),u=Math.atan2(end[1]-e[1],end[0]-e[0]);entHand(F,...end,o.a+lean,o.hand,far?'#6b4f36':E.arm,o.up??1);limbs([[[...s,64],[mix(s[0],e[0],.5),mix(s[1],e[1],.5),50],[...e,46],[mix(e[0],end[0],.5),mix(e[1],end[1],.5),38],[...end,29]]],far?'#6b4f36':E.arm,7);
    if(!far){for(let i=0;i<5;i++){const k=.15+.17*i,x=mix(s[0],e[0],k),y=mix(s[1],e[1],k);ink([[x-34,y+8*noise(i,1)],[x,y+13],[x+32,y-5]],4,'#5b412b',{dry:.5});}for(let i=0;i<3;i++){const k=.25+.25*i,x=mix(e[0],end[0],k),y=mix(e[1],end[1],k);ink([[x+Math.sin(u)*26,y-Math.cos(u)*26],[x+8,y+4],[x-Math.sin(u)*26,y+Math.cos(u)*26]],3.6,'#5b412b',{dry:.4});}}};
  const rest=(x)=>({x,y:-790,a:1.45,hand:'rest'}),near=walk?{...rest(-20-150*sn),y:-810}:armTo(rest(10),P.arm,v),far=walk?{...rest(110+150*sn),y:-810}:rest(130);
  arm(far,true);leg(40,foot(ph+.5),true);leg(-30,foot(ph),false);
  // One trunk from hip to shoulder, with no neck to speak of
  {const q=[[[-150,-1560],[-196,-1300],[-170,-1000],[-150,-640]],[[-150,-640],[-60,-590],[30,-630],[130,-600]],[[130,-600],[176,-900],[190,-1200],[150,-1560]],[[150,-1560],[0,-1610],[-150,-1560]]],d=F.cloth(q,E.bark,{w:12,stain:1});bark(d,-240,-1640,480,1100,90,8);for(const [x,y,r] of [[60,-1130,36],[-90,-860,28]]) for(const k of [1,.55]) ink(Array.from({length:9},(_,i)=>{const e=i*.76;const [a,b]=place(x+Math.cos(e)*r*k,y+Math.sin(e)*r*1.5*k);return [a,b];}),5,E.dark,{dry:.2});
    for(let i=0;i<9;i++){const [x,y]=place(-176+16*noise(i,2),-1480+88*i);ink([[x,y],[x-26,y+30],[x-20+10*noise(t+i,1),y+80+40*rnd(i)]],9,i%2?E.moss:'#5d6b3b',{dry:.4,k:i});}}
  // The bark runs on down into the legs, with no hem
  for(let i=0;i<15;i++){const u=i/14,x=mix(-128,116,u),l=70+110*rnd(i+3);fill(bough(soft([[...place(x,-800-70*rnd(i+9)),3],[...place(x+4*noise(i,4),-720),20],[...place(x+6*noise(i,1),-640),24],[...place(x+10*noise(i,2),-600+l),5]])),E.bark);}
  for(let i=0;i<20;i++){const x=mix(-136,124,rnd(i+2)),y=-760+80*rnd(i+5),l=90+150*rnd(i+3);ink([place(x,y),place(x+10*noise(i,1),y+l*.5),place(x+16*noise(i,2),y+l)],5+6*rnd(i),i%4?E.dark:E.lit,{dry:.6,k:i});}
  // Head
  {const [X,Y]=place(24,-1690);c.save();c.translate(X,Y);c.scale(P.flip??1,1);c.rotate(lean+(P.nod??0)*v+.01*Math.sin(t*1.3));
    const T=(q,k=3)=>q.map(([x,y])=>slip(x,y,k,5)),h=closed(soft(T([[-150,150],[-170,-60],[-140,-250],[-40,-330],[70,-310],[116,-220],[112,-130],[150,-50],[196,28],[176,56],[128,62],[132,96],[120,170],[40,210],[-150,150]])));line(h,13,INK);fill(h,E.bark);bark(h,-190,-340,400,560,64,31);
    // Twigs and leaves where hair would be
    for(let i=0;i<12;i++){const u=i/11,x=mix(-158,84,u),y=-240-84*Math.sin(Math.PI*(.15+.75*u)),a=mix(-2.5,-1.1,u)+.2*noise(i,2)+.04*Math.sin(t*1.5+i),l=100+90*rnd(i+2),p=k=>[x+Math.cos(a+k*.3*noise(i,5))*l*k,y+Math.sin(a)*l*k];ink([[x,y+14],p(.5),p(1)],8,INK,{dry:0});ink([[x,y+14],p(.5),p(1)],4.4,'#6b5a3e',{dry:0});for(let j=0;j<4;j++){const [g,r]=p(.45+.18*j),e=a+(j%2?-1:1)*(.8+.3*rnd(i+j)),z=30+16*rnd(i*3+j),f=closed(soft([[g,r],[g+Math.cos(e-.4)*z*.6,r+Math.sin(e-.4)*z*.6],[g+Math.cos(e)*z,r+Math.sin(e)*z],[g+Math.cos(e+.4)*z*.6,r+Math.sin(e+.4)*z*.6],[g,r]]));line(f,5,INK);fill(f,[E.moss,'#93a05a','#5d6b3b'][(i+j)%3]);}}
    // The eye: brown, deep, with a green light in it
    const shut=blink(t,5),o=1-Math.max(0,m.lid)*.8,e=closed(soft([[16,-84],[44,-118*o-10],[80,-118*o-8],[106,-88],[78,-68],[42,-66],[16,-84]]));if(shut) ink([[14,-86],[58,-70],[108,-90]],9,INK,{dry:0});else{line(e,11,INK);fill(e,'#e6e0bd');inside(e,()=>{const q=disc(72,-92,24,28);fill(q,'#7a4f26');line(q,4,INK);for(let i=0;i<9;i++){const g=i/9*6.283;ink([[72+Math.cos(g)*9,-92+Math.sin(g)*10],[72+Math.cos(g)*16,-92+Math.sin(g)*18],[72+Math.cos(g)*20,-92+Math.sin(g)*23]],2,'#7fae4c',{dry:0});}fill(disc(74,-92,9,12),INK);fill(disc(65,-103,5.4,6),'#f4ffd8');});ink([[10,-82],[42,-122*o-8],[82,-122*o-8],[112,-90]],8,INK,{dry:0});}
    for(const y of [0,16]) ink([[18,-56+y],[56,-46+y],[96,-58+y]],4,E.dark);ink([[2,-142+m.outer*3],[44,-166+m.inner*2],[90,-160+m.inner*3],[128,-132+m.inner*3]],19,E.dark,{dry:.1});ink([[4,-148+m.outer*3],[48,-172+m.inner*2],[96,-164+m.inner*3]],8,E.moss,{dry:.4});ink([[150,42],[166,34],[182,44]],6,INK,{dry:0});
    // Beard: bushy, almost twiggy at the roots, thin and mossy at the ends
    const w=(i,k)=>k*Math.sin(t*1.4+i*.8);for(let i=0;i<15;i++){const u=i/14,x=mix(-96,140,u),y=mix(96,104,u)+24*Math.sin(u*3.1),l=300+190*Math.sin(Math.PI*(.2+.6*u))+60*noise(i,4);lock(F,[[x,y],[x+16+20*noise(i,1),y+l*.3],[x-10+w(i,8)+24*noise(i,2),y+l*.68],[x+10+w(i,20)+34*noise(i,3),y+l]],i%3?19:13,i%4===1?E.moss:i%4===3?'#8f9077':E.beard,i%2?'#5a5b47':'#d0cfb2');}
    {const j=10*m.open;ink([[70,92-10*m.smile],[104,84],[138,88]],8,INK,{dry:0});if(m.open>.05){const q=closed(soft([[76,90],[108,82],[136,90],[126,104+j*2],[94,104+j*2],[76,90]]));line(q,7,INK);fill(q,'#3a2a22');}for(let i=0;i<5;i++) lock(F,[[136-i*20,70],[128-i*22,86],[110-i*24,112],[112-i*26+w(i,5),150]],9,E.beard,'#5a5b47');}
    c.restore();}
  arm(near,false);
  // Bark grows over the top of the arm
  {const [x,y]=place(-10,-1420),q=soft([[x-96,y+44],[x-104,y-60],[x-40,y-118],[x+44,y-104],[x+92,y-40],[x+74,y+30],[x+34,y+70],[x+10,y+36],[x-22,y+84],[x-44,y+40],[x-70,y+92],[x-96,y+44]]),d=closed(q);line(d,9,INK);fill(d,E.bark);bark(d,x-130,y-150,260,240,18,51);}
}

const person=(name,o)=>({tall:1048*(FOLK[name].big??1),speed:STEP/(.55*TURN),face:[26,-976].map(q=>q*(FOLK[name].big??1)),look:[28,-13].map(q=>q*(FOLK[name].big??1)),big:true,panel:.76,size:{wide:[.68,.53],medium:[.64,.66],'close-up':[.76,.76]},draw:(c,q)=>folk(c,name,q),...o});
/** Everyone in the rough brush style. big people share a "two people" picture at their true height beside a hobbit. size is
 * their scale beside a hobbit's in each shot, tall pictures then wide; panel the same for a face in a panel; look is how far
 * the eye itself is from face. */
export const ROUGH_FOLK={
  Sam:ROUGH_CAST.Sam,Frodo:ROUGH_CAST.Frodo,Gandalf:{...ROUGH_CAST.Gandalf,big:true,panel:.57,look:[37,-4]},
  Aragorn:person('Aragorn'),Galadriel:person('Galadriel'),
  Gollum:{tall:442,speed:150,face:[122,-340],look:[14,-14],panel:.86,size:{wide:[1.12,1.12],medium:[1.06,1.06],'close-up':[.86,.86]},draw:gollum},
  Sauron:person('Sauron',{tall:1400,face:[30,-1210],panel:.56,size:{wide:[.6,.4],medium:[.54,.54],'close-up':[.54,.54]}}),
  'King of the Dead':person('King of the Dead'),
  Treebeard:{tall:2120,speed:300/(.56*3),face:[84,-1770],look:[12,-12],big:true,panel:.2,size:{wide:[.48,.29],medium:[.31,.3],'close-up':[.24,.24]},draw:treebeard},
};

/** Sauron's helm on its own for close views, facing right, about 110 wide before s. roar 0-1 drops the face plate on the fire inside. */
export function sauronHead(c,{x,y,s=1,a=0,flip=1,t=0,mood='serious',roar=0,nib=1}={}) {sauronHelm(figure(c,(u,v)=>[u,v],nib),{x,y,s,a,flip,mood,t,roar});}
