/* Fighters of the First Age in the "rough brush" style, for scenes drawn by hand. One jointed figure takes any pose, and
 * each person has their own build, head and clothes. From the books: Húrin is golden-haired, broad and shorter than his
 * kin, and fights without the dragon-helm, two hands on an axe; Huor, the younger, is very tall; Turgon wears white with a gold belt
 * and a crown set with garnets. The Balrog is a man-shape of shadow with a streaming mane of fire and a whip; the books give it no
 * horns, so it has none. Faces, beards, armour and colours are ours. */
import {INK,noise,slip,closed,figure,bough,supple,rnd,mix,clamp} from '../runtime/rough-brush.js';
import {hobbitHead,hand} from './rough-cast.js';
import {noteArm,noteFace,noteFist,noteGrip} from '../runtime/figure-log.js';
const soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
const dim=(h,k)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*k)).toString(16).padStart(2,'0')).join('');
function lock(F,q,w,col,strand,dry=.4) {const p=soft(q).map(([x,y],i,a)=>[x,y,Math.max(.6,w*Math.sin(Math.PI*Math.min(1,.16+.84*i/(a.length-1)))**.7)]),d=bough(p);F.line(d,3.2,INK);F.fill(d,col);F.ink(q.map(([x,y])=>[x+w*.2,y]),1.4,strand,{dry});}
/** Where a limb bends between p and q. side 1 or -1 picks which way. */
function joint([x,y],[X,Y],a,b,side=1) {const dx=X-x,dy=Y-y,d=Math.max(1,Math.hypot(dx,dy)),k=Math.min(1,(a+b-1)/d),D=d*k,m=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-m*m))*side,u=dx/d,w=dy/d;return {e:[x+u*m-w*h,y+w*m+u*h],end:[x+dx*k,y+dy*k]};}

/* ---------- Heads, about 100 high, facing right ---------- */
const FACE=[[-36,-30],[6,-54],[30,-42],[34.5,-26],[34,-17],[41,-6],[48,6.5],[44.5,11],[36,13],[36,16],[40,20.5],[37.5,25],[39.5,29.5],[36,36],[40,45],[36,55],[26,60],[2,50],[-24,28],[-36,-30]];
const cap=(F,col)=>F.fill(closed(soft([[-40,-6],[-47,-34],[-22,-59],[8,-63],[31,-47],[14,-44],[0,-32],[-12,-12],[-40,-6]])),col);
const HEADS={
  hurin:{skin:'#d8ab84',hair:'#c79335',lit:'#efcf7e',eye:'#5b7f99',eyes:.5,seed:41,brow:4.4,cheek:[[8,14],[15,22],[17,32]],face:FACE,
    hairdo(F,{t,open=0}) {
      const w=(i,k=4)=>k*Math.sin(t*2.6+i*.9),L=(q,k,i)=>lock(F,q,k,i%3===1?'#a87428':this.hair,i%2?this.lit:'#7c5520'),j=6*open;
      [[[-18,-46],[-54,-32],[-62+w(1),8],[-82+w(1,9),44]],[[-12,-50],[-48,-40],[-58+w(2),14],[-64+w(2,8),70]],[[-22,-30],[-44,-4],[-42+w(3),32],[-66+w(3,8),62]],[[-8,-44],[-32,-18],[-32,18],[-42+w(4),56]]].forEach((q,i)=>L(q,[14,15,12,10][i],i));
      cap(F,this.hair);[[[27,-46],[4,-61],[-26,-55],[-50,-26]],[[31,-42],[12,-54],[-12,-44],[-30,-10]],[[32,-41],[36,-50],[26,-58],[8,-60]]].forEach((q,i)=>L(q,[8,7,4][i],i+1));
      // A short beard, along the jaw and over the lip. Its root stays at the ear: an open mouth stretches it, never turns it
      const b=closed(soft([[-14,-14],[-6,-8],[-2,8],[8,20],[17,27+j*.3],[24,31+j],[34,33+j],[39,34+j],[43,46+j*.8],[39,60+j*.8],[27,67+j*.7],[8,63+j*.4],[-11,47],[-22,26],[-20,2],[-14,-14]]));F.line(b,4,INK);F.fill(b,this.hair);
      for(let i=0;i<15;i++){const u=rnd(i+3),x=mix(-10,34,u),y=mix(30,44,rnd(i+9))+x*.22+j*u;F.ink([[x,y],[x+2.5,y+7],[x+3,y+14]],1.5,i%3?'#8a5f24':this.lit,{dry:.2});}
      lock(F,[[40,17],[32,17.5],[24,22],[17,30+j*.3]],3.6,this.hair,'#8a5f24');
    }},
  huor:{skin:'#e2bd96',hair:'#d8ae55',lit:'#f6e2a0',eye:'#5b8aa8',eyes:.62,seed:52,brow:3,cheek:[[10,18],[15,26],[16,34]],face:FACE.map(([x,y])=>[x-(y>30?2:0),y]),
    hairdo(F,{t}) {
      const w=(i,k=4)=>k*Math.sin(t*2.2+i*.8),L=(q,k,i)=>lock(F,q,k,i%3===1?'#b98d3a':this.hair,i%2?this.lit:'#8f6a2a');
      [[[-18,-46],[-52,-30],[-60+w(1),30],[-72+w(1,9),104]],[[-12,-50],[-46,-38],[-52+w(2),30],[-54+w(2,9),122]],[[-20,-32],[-40,0],[-38+w(3),50],[-48+w(3,8),112]],[[-6,-42],[-28,-14],[-26,30],[-34+w(4),84]]].forEach((q,i)=>L(q,[13,14,12,9][i],i));
      cap(F,this.hair);[[[27,-46],[4,-60],[-26,-54],[-46,-20]],[[30,-42],[10,-52],[-10,-42],[-26,-6]]].forEach((q,i)=>L(q,[8,7][i],i+1));
      F.ink([[31,-34],[8,-38],[-18,-32],[-46,-18]],5,INK,{dry:0});F.ink([[31,-34],[8,-38],[-18,-32],[-46,-18]],3,'#8d5a35',{dry:0});
    }},
  turgon:{skin:'#efdcc2',hair:'#2b2830',lit:'#77788c',eye:'#6f8798',eyes:.6,seed:63,brow:2.8,cheek:[[10,18],[14,26],[15,34]],face:FACE.map(([x,y])=>[x-(y>25?2:0),y*.98]),
    hairdo(F,{t}) {
      const w=(i,k=4)=>k*Math.sin(t*1.9+i*.8),L=(q,k,i)=>lock(F,q,k,i%3===1?'#3a3742':this.hair,this.lit);
      [[[-18,-46],[-54,-28],[-62+w(1),50],[-86+w(1,12),160]],[[-12,-50],[-46,-36],[-54+w(2),50],[-62+w(2,12),186]],[[-20,-32],[-38,4],[-38+w(3),70],[-50+w(3,10),170]],[[-6,-42],[-27,-10],[-24,50],[-32+w(4,8),140]]].forEach((q,i)=>L(q,[13,14,12,9][i],i));
      cap(F,this.hair);L([[27,-44],[4,-56],[-22,-48],[-38,-10]],7,1);
      const b=closed([[-46,-26],[-50,-44],[-40,-54],[-30,-46],[-20,-66],[-8,-52],[4,-60],[14,-88],[22,-56],[32,-58],[37,-36],[8,-41],[-22,-38]].map(([a,q])=>slip(a,q,4,1.2)));F.line(b,5,INK);F.fill(b,'#d9b255');for(const [x,y,r] of [[14,-60,5.4],[-20,-52,3.6],[31,-46,3]]){F.fill(disc(x,y,r+1.6),INK);F.fill(disc(x,y,r),'#a3242c');F.fill(disc(x-1,y-1.6,r*.3),'#f2a59a');}
    }},
  man:{skin:'#cfa27c',hair:'#8f6a34',lit:'#c8a35a',eye:'#5f7482',eyes:.45,seed:71,brow:4,cheek:[[8,16],[15,25],[17,36]],face:FACE,
    hairdo(F,{t}) {
      const w=(i,k=4)=>k*Math.sin(t*2.2+i);[[[-20,-20],[-46,0],[-46+w(1),40],[-60+w(1,8),76]],[[-12,-20],[-32,10],[-30,40],[-38+w(2),74]]].forEach((q,i)=>lock(F,q,12,this.hair,this.lit));
      const b=closed(soft([[-14,10],[0,25],[20,30],[37,34],[41,47],[32,66],[8,60],[-14,42],[-14,10]]));F.line(b,4,INK);F.fill(b,this.hair);for(let i=0;i<8;i++) F.ink([[-4+i*5,34+i],[-2+i*5,42+i],[i*5,50+i]],1.5,'#5e431f',{dry:.2});
      // An iron cap with a bar down the nose
      const d=closed([...soft([[-52,-10],[-54,-40],[-34,-70],[-4,-88],[24,-66],[40,-34]]),[44,-14],[47,4],[40,5],[36,-15],[8,-20],[-20,-14]]);F.line(d,6,INK);F.fill(d,'#7c858a');F.inside(d,()=>{F.stain(-300,-300,600,600,1);F.ink([[-30,-62],[-34,-40],[-32,-14]],3,'#c3cac8');});F.ink([[-52,-14],[-8,-23],[40,-19]],5,INK,{dry:0});F.ink([[-52,-18],[-8,-27],[38,-23]],2.4,'#b98f4b',{dry:0});F.ink([[-4,-88],[-2,-56],[4,-26]],3,INK);
    }},
};
/** An orc: low brow, broken nose, long jaw, small hot eyes. Each seed has its own iron. */
function orcHead(F,{x,y,s,a,flip=1,t,open=.5,seed=1}) {
  const {c,fill,line,ink,inside}=F,skin=['#6c6f52','#7a7358','#5d6657'][seed%3],j=15*open;c.save();c.translate(x,y);c.scale(s*flip,s);c.rotate(a);
  const ear=closed(soft([[-14,4],[-40,-12],[-74,-34],[-46,6],[-16,18],[-14,4]]));line(ear,4,INK);fill(ear,dim(skin,.8));
  const d=closed(soft([[-38,-26],[-4,-46],[28,-34],[42,-22],[37,-12],[47,-2],[54,8],[45,13],[38,14],[42,21],[34,24],[46,30+j],[50,42+j],[40,56+j],[16,56+j*.8],[-20,34],[-38,-26]]));line(d,6,INK);fill(d,skin);inside(d,()=>{F.stain(-300,-300,600,600,.9);ink([[-6,16],[8,24],[10,42]],3);ink([[8,2],[20,5],[30,2]],2.4);});
  const m=closed(soft([[12,24],[26,20],[41,21],[46,31+j],[34,36+j],[18,30+j*.6],[12,24]]));line(m,3,INK);fill(m,'#2a1216');for(const [u,v,w,h] of [[20,22,4,8],[29,21,4,7],[38,22,5,11]]) fill(closed([[u-w,v],[u+w,v-1],[u+1,v+h]]),'#d8cda4');for(const [u,h] of [[25,-9],[37,-13]]) fill(closed([[u-4,33+j],[u+4,34+j],[u,33+j+h]]),'#d8cda4');
  const e=closed(soft([[14,-11],[22,-17],[33,-13],[26,-8],[14,-11]]));line(e,3.4,INK);fill(e,'#e8b23c');fill(disc(26,-12.6,1.9,3),INK);ink([[6,-20],[20,-21],[38,-14]],6.5,INK,{dry:0});ink([[44,6],[48,5],[50,9]],2.4,INK,{dry:0});
  const k=seed%4,iron=closed(k===0?[[-48,-6],[-46,-40],[-20,-64],[14,-60],[36,-34],[44,-22],[8,-26],[-16,-14]]:k===1?[[-46,0],[-48,-36],[-24,-58],[-14,-98],[0,-60],[30,-42],[40,-24],[4,-26],[-20,-6]]:k===2?[[-44,-10],[-40,-44],[-8,-60],[28,-44],[38,-26],[0,-30]]:[[-50,18],[-52,-30],[-28,-60],[10,-62],[38,-36],[46,-16],[30,-22],[0,-24],[-18,6],[-24,26]]);line(iron,5,INK);fill(iron,k%2?'#3d3b40':'#57504a');inside(iron,()=>{F.stain(-300,-300,600,600,1);ink([[-34,-40],[-20,-50],[0,-54]],2.6,'#9a8f80');ink([[-26,-20],[-18,-34],[-20,-50]],2.4);});c.restore();
}
/** A troll: a boulder of a head, with hardly any brow to spare. */
function trollHead(F,{x,y,s,a,flip=1,open=.6}) {
  const {c,fill,line,ink,inside}=F,j=16*open;c.save();c.translate(x,y);c.scale(s*flip,s);c.rotate(a);
  const d=closed(soft([[-46,-14],[-30,-40],[4,-46],[30,-36],[40,-20],[38,-8],[52,4],[54,18],[44,22],[50,30+j],[54,46+j],[38,64+j],[4,62+j],[-30,40],[-46,-14]]));line(d,6,INK);fill(d,'#6e776c');inside(d,()=>{F.stain(-300,-300,600,600,1);for(let i=0;i<14;i++){const u=-36+70*rnd(i),v=-30+80*rnd(i+4);ink([[u,v],[u+4,v+5],[u+3,v+12]],2.2,i%3?'#3a413c':'#9da598');}});
  const m=closed(soft([[8,28],[28,24],[47,25],[52,34+j],[34,42+j],[14,36+j*.6],[8,28]]));line(m,3,INK);fill(m,'#241418');for(const [u,v,h] of [[18,27,8],[30,25,7],[42,26,9]]) fill(closed([[u-5,v],[u+5,v],[u+1,v+h]]),'#cfc6a2');for(const u of [26,41]) fill(closed([[u-6,38+j],[u+5,38+j],[u,20+j]]),'#cfc6a2');
  fill(disc(25,-9,5,3.6),'#e0a03a');fill(disc(26,-9,2,2.6),INK);ink([[2,-18],[20,-20],[42,-10]],8,INK,{dry:0});ink([[42,14],[48,12],[51,17]],3,INK,{dry:0});const e=closed(soft([[-22,-4],[-40,-14],[-52,2],[-36,16],[-20,10],[-22,-4]]));line(e,4,INK);fill(e,'#5a635a');c.restore();
}
/** Tongues of fire from x,y, streaming along angle a. They change with every drawing. */
export function flames(T,x,y,{t,n=14,a=-1.57,len=200,spread=1,w=24,wide=60,seed=1,root=.22,cols=['#a8321c','#e0651f','#f6b23a','#fde9a0']}={}) {
  const k=Math.floor(t*10+.01);
  cols.forEach((col,l)=>{for(let i=0;i<n-l*Math.floor(n/5);i++){const e=a+spread*(rnd(i+seed)-.5)*(1-.12*l)+.16*noise(k*.6+i,seed),L=len*(1-.2*l)*(.45+.75*rnd(i+seed+3))*(1+.22*noise(k*.9+i*3,l)),X=x+wide*(rnd(i+seed+7)-.5)*2*Math.sin(a)*-1,Y=y+wide*(rnd(i+seed+9)-.5)*2*Math.cos(a),b=.3*noise(i+k*.7,seed+2),q=[0,.3,.65,1].map(u=>[X+Math.cos(e+b*u*2)*L*u,Y+Math.sin(e+b*u*2)*L*u-L*.16*u*u]);T.fill(bough(soft(q).map(([p,r],m,z)=>[p,r,Math.max(.5,w*(1-.2*l)*Math.sin(Math.PI*Math.min(1,root+(1-root)*m/(z.length-1)))**.9)])),col);}});
}
/** The Balrog's head: a dark shape with burning eyes and a mane of fire blown back. */
function balrogHead(F,{x,y,s,a,flip=1,t,open=.6,cold,heat=1}) {
  const {c,fill,line,ink}=F,j=14*open,K=cold?['#36454a','#7f9087','#d9e6c8','#f2f7dc','#16222a','#20313a','#2a3f47','#d7dcc4','#4b5d5d','#33454a']:['#07060a','#141017','#ff9a2a','#ffe9a0','#c4400f','#ff8d24','#ffdf7c','#141017','#d4541c','#07060a'];c.save();c.translate(x,y);c.scale(s*flip,s);c.rotate(a);const done=noteFace(c,'balrog',[2,-32,50,48],[[x,y],[s,a*60],[j,0]]);
  if(cold){for(let i=0;i<9;i++) lock(F,[[-30+i*5,-44-3*(i%3)],[-62+i*6,-30+6*(i%2)],[-74+i*7+3*Math.sin(t*2+i),10+8*(i%3)],[-70+i*5+5*Math.sin(t*2+i),54+22*rnd(i)]],8,i%2?'#4b5d5d':'#5d7069','#a9b8a8',.4);}
  else if(heat>.04){c.save();c.shadowColor='#ff6a1c';c.shadowBlur=50*heat;flames(F,-18,-14,{t,n:22,a:-2.75,len:210*heat,spread:1.55,w:15*Math.sqrt(heat),wide:46*heat,seed:11});c.restore();}
  // Low skull, a shelf of a brow, no nose to speak of, and a jaw thrust out past it
  const d=closed(soft([[-44,-6],[-38,-36],[-8,-52],[20,-46],[44,-30],[50,-18],[40,-12],[41,-2],[50,6],[46,14],[50,20],[43,24],[47,30+j],[62,34+j],[60,52+j],[40,66+j],[8,58+j*.7],[-20,34],[-44,-6]]));line(d,7,K[0]);fill(d,K[1]);
  c.save();c.shadowColor='#ff7a20';c.shadowBlur=cold?0:26*heat;fill(closed([[8,-12],[20,-14],[42,-22],[38,-11],[24,-6]].map(([u,v])=>slip(u,v,2,1))),K[2]);fill(closed([[18,-12],[36,-18],[33,-11],[24,-8.6]]),K[3]);
  const m=closed([[-2,18],[14,19],[30,17],[45,20],[50,33+j],[36,37+j],[18,32+j*.8]]);fill(m,K[4]);fill(closed([[6,21],[20,22],[42,21],[44,31+j*.9],[30,33+j*.9],[18,28+j*.7]]),K[5]);fill(closed([[12,24],[28,24],[38,24],[36,29+j*.7],[24,28+j*.6]]),K[6]);c.restore();
  for(const [u,v,h] of [[10,17,7],[19,18,13],[28,16,8],[39,17,16]]) fill(closed([[u-4,v-3],[u+4,v-3],[u+1,v+h]]),K[7]);for(const [u,h] of [[22,9],[32,16],[42,10]]) fill(closed([[u-4,38+j],[u+5,39+j],[u+2,33+j-h]]),K[7]);
  for(const q of [[[-20,-30],[-6,-20],[-2,-4]],[[-22,4],[-8,14],[-2,30]],[[8,-46],[14,-36],[26,-32]]]) ink(q,2.6,K[8],{dry:.3});ink([[-6,-34],[18,-30],[44,-26]],5,K[9],{dry:0});done();c.restore();
}

/* ---------- Builds and clothes ---------- */
export const WAR={
  hurin:{head:HEADS.hurin,size:1.34,scale:.92,wide:1.16,skin:HEADS.hurin.skin,coat:'#3f6078',trim:'#c9a24c',sleeve:'#7d878c',mail:'#6b757b',hose:'#4a3f38',boot:'#4b3425'},
  huor:{head:HEADS.huor,size:1.3,scale:1.08,wide:1,skin:HEADS.huor.skin,coat:'#7c3f34',trim:'#d5b063',sleeve:'#868e90',mail:'#727b7f',hose:'#4d4840',boot:'#54402c'},
  turgon:{head:HEADS.turgon,size:1.26,scale:1.1,wide:.96,skin:HEADS.turgon.skin,coat:'#ece8dc',trim:'#d9b255',sleeve:'#dfdccf',mail:'#c6c9c8',hose:'#8e8c88',boot:'#6d6a6a',cape:'#6f8fae',robe:true},
  man:{head:HEADS.man,size:1.32,scale:1,wide:1.06,skin:HEADS.man.skin,coat:'#5d5a43',trim:'#a08a52',sleeve:'#6e767a',mail:'#5e676b',hose:'#463d36',boot:'#46321f'},
  orc:{draw:orcHead,size:1.4,scale:.86,wide:1.1,skin:'#66694f',coat:'#3a3130',trim:'#7a4a34',sleeve:'#4c4a44',mail:'#37343a',hose:'#3b342e',boot:'#2c2422',rag:true},
  troll:{draw:trollHead,size:1.5,scale:1.55,wide:2.05,limb:1.8,skin:'#6e776c',coat:'#4b3d33',trim:'#6b5340',sleeve:'#6e776c',mail:'#3f3630',hose:'#667063',boot:'#667063',rag:true,bare:true},
  balrog:{draw:balrogHead,size:1.75,scale:1.7,wide:1.75,limb:1.6,skin:'#130f15',coat:'#130f15',trim:'#d4541c',sleeve:'#130f15',mail:'#130f15',hose:'#130f15',boot:'#130f15',edge:'#130f15',fold:'#d4541c',bare:true,rag:true,mass:true},
};
/** A bearded war-axe, gripped at x,y with the shaft along a. edge -1 turns the blade over. */
export function warAxe(F,x,y,a,{len=470,s=1,edge=1,grip=.34}={}) {
  const {c,fill,line,ink,inside}=F,A=-len*grip,B=len*(1-grip);noteGrip(c,x,y);c.save();c.translate(x,y);c.rotate(a);c.scale(s,s*edge);
  ink([[A,0],[0,3],[B+26,-1]],15,INK,{dry:0});ink([[A+4,0],[0,2],[B+22,-1]],9.5,'#7d5836',{dry:0});ink([[A+10,-2],[0,-1],[B-20,-3]],2.4,'#b98f5c',{dry:.4});for(let i=0;i<5;i++) ink([[-34+i*15,-6],[-30+i*15,0],[-36+i*15,7]],2.6,'#33231a',{dry:0});
  const d=closed([...soft([[B-32,-12],[B-36,10],[B-34,34],[B-58,92],[B-66,134]]),...soft([[B-66,134],[B-10,150],[B+38,126],[B+62,84]]),...soft([[B+62,84],[B+28,54],[B+18,20],[B+16,-14]])].map(([u,v])=>slip(u,v,3,1.6)));line(d,7,INK);fill(d,'#8c979c');inside(d,()=>{F.stain(-400,-400,1400,1000,1);fill(closed([...soft([[B-70,112],[B-12,128],[B+30,106],[B+66,66]]),[B+80,170],[B-90,170]]),'#dfe6e4');ink([[B-56,108],[B-10,124],[B+34,102]],2.6,'#4e595e');ink([[B-18,30],[B-10,54],[B-14,84]],3,'#4e595e');});
  c.restore();
}
/** A spear or a crooked blade, gripped at x,y along a. */
export function spear(F,x,y,a,{len=760,grip=.4,col='#6b4e35',tip='#aab3b3'}={}) {const {c,fill,line,ink}=F,A=-len*grip,B=len*(1-grip);noteGrip(c,x,y);c.save();c.translate(x,y);c.rotate(a);ink([[A,0],[0,4],[B,0]],11,INK,{dry:0});ink([[A+3,0],[0,3],[B,0]],6,col,{dry:0});const d=closed(soft([[B-8,-7],[B+26,-17],[B+96,0],[B+26,16],[B-8,7]]));line(d,5,INK);fill(d,tip);ink([[B,0],[B+40,-1],[B+84,0]],2,INK,{dry:0});c.restore();}
export function scimitar(F,x,y,a,{s=1,seed=1}={}) {const {c,fill,line,ink,inside}=F;noteGrip(c,x,y);c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);const d=closed([[12,-9],[90,-14],[170,-30],[236,-62],[262,-50],[270,-20],[236,14],[206,10],[196,24],[150,20],[138,32],[96,18],[12,12]].map(([u,v])=>slip(u,v,seed,4)));line(d,6,INK);fill(d,'#6f6a68');inside(d,()=>{F.stain(-300,-300,800,600,1);ink([[20,10],[120,20],[250,-10]],4,'#c4beb0',{dry:.6});});ink([[10,-24],[13,0],[10,26]],11,INK,{dry:0});ink([[10,0],[-20,2],[-46,0]],14,INK,{dry:0});ink([[8,0],[-20,2],[-42,0]],8,'#5b3a2a',{dry:0});c.restore();}
/** A round shield at x,y, turned by squash (1 is face on, .3 nearly edge on) and rolled by a. */
export function shield(F,x,y,r,{squash=.5,a=0,col='#3f6078',trim='#c9a24c',back=false,seed=1}={}) {
  const {c,fill,line,ink,inside}=F,rim=(k,e=0)=>{const q=[];for(let i=0;i<16;i++){const z=i/16*6.283,m=1+.018*noise(i*1.7,seed);q.push([Math.cos(z)*r*squash*k*m+e,Math.sin(z)*r*k*m]);}return closed(soft([...q,q[0]]));};c.save();c.translate(x,y);c.rotate(a);
  const o=rim(1);fill(rim(1,-r*.09),INK);line(o,8,INK);fill(o,back?'#6a4f38':'#8a8f8c');const i=rim(.89);fill(i,back?'#7d5f43':col);inside(i,()=>{F.stain(-600,-600,1200,1200,1);for(let k=-3;k<4;k++) ink([[k*r*squash*.28,-r],[k*r*squash*.28+4*noise(k,2),0],[k*r*squash*.28,r]],back?4:2.4,back?'#4a3626':INK,{dry:.6});for(let k=0;k<9;k++){const u=(rnd(k+seed)-.5)*r*squash*1.3,v=(rnd(k+seed+4)-.5)*r*1.4;ink([[u,v],[u+r*.07,v+r*.1],[u+r*.16,v+r*.24]],3.4,k%3?INK:'#cfcabb',{dry:.3});}});
  if(back) ink([[-r*squash*.5,-r*.1],[0,r*.04],[r*squash*.5,-r*.06]],15,'#33231a',{dry:0});else{ink([0,1,2,3,4,5,6,7,8].map(k=>[Math.cos(k*.785)*r*squash*.6,Math.sin(k*.785)*r*.6]),7,trim,{dry:.3});const b=disc(0,0,r*.2*(.4+.6*squash),r*.2);line(b,6,INK);fill(b,'#b7bbb5');ink([[-r*.08*squash,-r*.1],[r*.02,-r*.12],[r*.1*squash,-r*.06]],4,'#f0efe4',{dry:0});}c.restore();
}

/** The Balrog with his fire out: "a thing of slime, stronger than a strangling snake". Pass cold:true to warrior. heat, 1 to 0, sinks his
 * mane and glow first; turning() in rough-scene.js spreads the one look over the other. */
const QUENCHED={skin:'#7f9087',coat:'#7f9087',trim:'#4b5d5d',sleeve:'#7f9087',mail:'#7f9087',hose:'#7f9087',boot:'#7f9087',edge:'#788980',fold:'#455759'};
/** His whip of fire along the points q. heat below 1 lets it die down. */
export function fireWhip(T,q,t,{w=1,heat=1}={}) {const p=soft(q);for(const [k,col] of [[17,'#5a130c'],[11,'#d4481a'],[5.4,'#ffd675']]) T.fill(bough(p.map(([x,y],i)=>[x+3*noise(i*.6+t*9,2),y+3*noise(i*.6+t*9,5),w*k*(1.05-.35*i/p.length)*(1+.2*noise(i*.5+t*7,3))])),col);
  if(heat>.1) for(let i=3;i<p.length-2;i+=5) flames(T,p[i][0],p[i][1],{t:t+i*.13,n:4,a:-1.7,len:64*w*heat,spread:1.3,w:9*w,wide:8,seed:i,cols:['#c2421a','#f59a34','#ffe08a']});}
/** A closed fist drawn over whatever it holds at x,y, which runs along a. */
export function fist(c,x,y,a,{s=1,skin='#1a1216',edge='#7a2a18',flip=1}={}) {noteFist(c,x,y,34*s);const F=figure(c,(u,v)=>[u,v],1);c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);F.limbs([[[-26,-30,12],[-8,-34,15],[14,-30,13]]],skin,3,edge);for(let i=0;i<4;i++) F.limbs([[[-24+i*15,-26+i*2,8],[-25+i*15.5,-4,9],[-21+i*15,16-i*2,7.6]]],skin,3,edge);F.limbs([[[-34,-14,9],[-14,6,9],[8,4,7]]],skin,3,edge);c.restore();}

/** A giant's bare hand at x,y along a: four separate fingers that fan from a broad palm and bend at each joint, a thumb, and claws.
 * shut 0-1 curls it. Everything hangs on the palm, so nothing joins at a hard line. */
export function talons(F,x,y,a,{skin='#130f15',fold='#d4541c',claw='#07060a',edge=skin,s=1,up=1,shut=.35}={}) {
  noteFist(F.c,x,y,17*s);const co=Math.cos(a),si=Math.sin(a),at=(u,v)=>[x+(u*co-v*up*si)*s,y+(u*si+v*up*co)*s],one=(u,v,e,ls,w,curl)=>{let U=u,V=v,A=e;const q=[[...at(U,V),w*s]];ls.forEach((l,i)=>{U+=Math.cos(A)*l;V+=Math.sin(A)*l;A+=curl*[1,1.15,.9][i];q.push([...at(U,V),w*s*(i===ls.length-1?.62:[1.02,.9][i])]);});
    const c=(l,o)=>at(U+Math.cos(A)*l-Math.sin(A)*o,V+Math.sin(A)*l+Math.cos(A)*o),d=closed(soft([c(-4,-w*.62),c(5,-w*.6),c(15,1),c(20,8),c(9,w*.62),c(-4,w*.6),c(-4,-w*.62)]));F.line(d,3,edge===skin?'#5a2416':edge);F.fill(d,claw);F.limbs([q],skin,2.6,edge);
    F.ink([at(u+3,v),q[1].slice(0,2),q[2].slice(0,2)],2.4*s*.5+1,fold,{dry:.45,k:Math.round(v+20)});return q;};
  const k=.22+.75*shut;
  one(17,11,.62-.2*shut,[13,11,9],5,k*.9);one(21,4.5,.26-.1*shut,[17,13,10],5.6,k*.95);one(22,-3.5,-.04,[18,14,10],5.7,k);one(20,-11,-.36+.1*shut,[15,12,9],5.4,k*1.05);
  const palm=closed(soft([at(-9,-7),at(2,-12),at(15,-17),at(24,-14),at(27,-4),at(26,5),at(21,14),at(10,15),at(-2,11),at(-9,7),at(-9,-7)]));F.line(palm,4,edge);F.fill(palm,skin);F.fill(bough([[...at(-11,0),7*s],[...at(-2,0),10*s],[...at(8,0),12*s]]),skin);
  one(7,-12,-.95+.35*shut,[13,11],5.6,k*.7);F.fill(bough([[...at(2,-6),7*s],[...at(8,-12),5.6*s]]),skin);
  for(const [u,v] of [[21,-9],[23,-1],[21,7]]) F.ink([at(u-9,v*.8),at(u-3,v*.95),at(u+3,v)],1.1*s+1,fold,{dry:.2});
}
/** Anyone, in any pose, facing right with the ground at y 0; about 1060 high before their own scale.
 * pose: hip, chest [x,y]; near, far {x,y,a,hand,bend} for the hands; feet [near,far] as [x,y,tip]; head {dx,dy,a,flip,open}.
 * hand 'none' leaves the hand to the scene, which then draws it closed round its own whip or rope.
 * armless leaves both arms to the scene, for a grip too special for a pose. toes -1 or 1 points both boots one way in a back view. back:true shows the shoulders square on; cloak is a colour. A cloak makes it plain we see them from behind. held(F,at) draws a weapon after the body, before the near hand. */
export function warrior(c,name,pose={},{t=0,nib=1,mood='serious',seed=1,held,cape=[0,0],cloak,cold,heat,out,both=pose.both}={}) {
  const D={...WAR[name],...(cloak?{cape:cloak}:{}),...(cold?QUENCHED:{})},k0=D.scale;c.save();c.scale(k0,k0);
  const g=D.wide,lm=D.limb??1,F=figure(c,(x,y,k)=>slip(x+seed*400,y+1300,k,4).map((v,i)=>v-[seed*400,1300][i]),nib),{limbs,ink,fill,line,cloth,fold,hairs,inside}=F,edge=D.edge??INK,FO=D.fold??INK;
  const H=pose.hip??[0,-520],C=pose.chest??[8,-826],L=Math.hypot(C[0]-H[0],C[1]-H[1]),u=[(C[0]-H[0])/L,(C[1]-H[1])/L],n=[-u[1],u[0]],lean=Math.atan2(u[0],-u[1]),P=(l,w)=>[H[0]+u[0]*L*l+n[0]*w*g,H[1]+u[1]*L*l+n[1]*w*g],back=pose.back,S=back?[P(.97,-98),P(.97,98)]:[P(.98,-10),P(.98,20)];
  const breathe=2*Math.sin(t*2+seed);
  // Legs
  const leg=(ox,[x,y,tip],hose,boot,bend=-1)=>{const edge=cold?hose:D.edge??INK,turn=back?pose.toes??(ox<0?-1:1):1;
    const a=[H[0]+n[0]*ox*g,H[1]+n[1]*ox*g],ax=x-46*Math.sin(tip),ay=y-40-24*Math.abs(tip),{e,end}=joint(a,[ax,ay-40],228,214,bend),z=(p,q)=>[ax+turn*(p*lm*Math.cos(tip)-q*lm*Math.sin(tip)),ay+p*lm*Math.sin(tip)+q*lm*Math.cos(tip)];
    if(D.mass) limbs([[[...P(.5,0),70*g*.7],[...P(.1,0),58*g*.72],[...a,54*lm]]],hose,3,edge);limbs([[[...a,46*lm],[mix(a[0],e[0],.5),mix(a[1],e[1],.5),45*lm],[...e,34*lm],[mix(e[0],ax,.45),mix(e[1],ay,.45),31*lm],D.mass?[mix(e[0],ax,.72),mix(e[1],ay-40,.72),23*lm]:D.bare?[ax,ay-40,24*lm]:[mix(ax,e[0],.22),mix(ay-40,e[1],.22),25*lm]]],hose,3.8,edge);if(D.mass){limbs([[[mix(a[0],e[0],.6),mix(a[1],e[1],.6),42*lm],[...e,39*lm],[mix(e[0],ax,.5),mix(e[1],ay-40,.5),30*lm],[mix(e[0],ax,.72),mix(e[1],ay-40,.72),23*lm]]],hose,3,edge);for(const o of [-12,8]) ink([[mix(a[0],e[0],.62)+o*lm,mix(a[1],e[1],.62)],[e[0]+o*.4*lm+9,e[1]-8],[e[0]+o*lm-6,e[1]+10],[mix(e[0],ax,.4)+o*.6*lm,mix(e[1],ay,.4)]],o<0?5:3,FO,{dry:.3});}else ink([[e[0]-22*lm,e[1]+4],[e[0]+2,e[1]+13],[e[0]+24*lm,e[1]]],3.2,FO);
    // A giant's bare foot: the calf runs down in one curve over a small heel to rounded toes, claws over the edge
    if(D.mass){const m=[mix(e[0],ax,.6),mix(e[1],ay-40,.6)],claw=cold?'#1a262c':'#07060a';for(const [p,q,r] of [[92,17,8],[96,21,8],[87,22,8]]){const d=closed(soft([z(p-8,q-r*.8),z(p+8,q-r*.7),z(p+20,q+r*.1),z(p+25,q+r*.95),z(p+12,q+r*.7),z(p-8,q+r*.7),z(p-8,q-r*.8)]));line(d,3,cold?FO:'#5a2416');fill(d,claw);}
      const hx=m[0]-z(0,-34)[0],hy=m[1]-z(0,-34)[1],hl=Math.hypot(hx,hy)||1,M=o=>[m[0]-hy/hl*o*lm*turn,m[1]+hx/hl*o*lm*turn];
      for(const q of [[[54,11,10],[76,12,9.4],[92,18,6.9]],[[58,12,12],[80,17,10],[96,21,6.9]],[[54,18,11],[72,20,9.6],[88,22,6.8]]]) limbs([q.map(([p,v,r])=>[...z(p,v),r*lm])],boot,3,cold?FO:edge);
      const sole=closed(soft([M(-29),z(-20,-34),z(-24,-12),z(-31,6),z(-29,20),z(-16,27),z(4,25),z(30,23),z(52,27),z(70,25),z(74,14),z(60,0),z(38,-12),z(24,-26),z(21,-40),M(29)]));line(sole,7,edge);fill(sole,boot);fill(bough([[mix(e[0],ax,.45),mix(e[1],ay-40,.45),29*lm],[...m,27.5*lm],[...z(0,-36),19*lm]]),boot);
      for(const o of [-9,10]) ink([[m[0]+o*lm,m[1]-10],z(o*.8+2,-34),z(o*.6+6,-8)],3,FO,{dry:.4});for(const [p,q] of [[62,8],[60,17]]) ink([z(p-14,q-5),z(p,q),z(p+20,q+4)],3,FO,{dry:0});}
    else if(D.bare){limbs([[[...z(0,-50),25*lm],[...z(4,4),24*lm],[...z(40,22),18*lm],[...z(92,28),13*lm]]],boot,3.8,edge);fill(bough([[mix(e[0],ax,.35),mix(e[1],ay-40,.35),29*lm],[mix(e[0],ax,.7),mix(e[1],ay-40,.7),24*lm],[...z(0,-34),22.5*lm],[...z(3,2),21*lm]]),hose);for(let i=0;i<5;i++){const k=.12+.17*i,o=(i%2?9:-10)*lm;ink([[mix(e[0],ax,k)+o,mix(e[1],ay-40,k)-14],[mix(e[0],ax,k)+o*.6+5,mix(e[1],ay-40,k)+2],[mix(e[0],ax,k)+o*.9,mix(e[1],ay-40,k)+17]],3,FO,{dry:.4});}for(const p of [58,74,90]) ink([z(p,34),z(p+4,24),z(p-2,16)],3,FO,{dry:0});}
    // A boot: the shaft follows the shin, with a turned-down cuff, a heel and a flat sole
    else{const hx=e[0]-ax,hy=e[1]-ay+40,hl=Math.hypot(hx,hy)||1,sx=hx/hl,sy=hy/hl,R=(l,w)=>[ax+sx*l-sy*w*turn,ay-40+sy*l+sx*w*turn];
      const body=closed([...soft([R(92,31),R(48,25),z(23,-22),z(38,2),z(68,13),z(90,24),z(94,34),z(88,40)]),z(12,40),z(9,35),z(4,42),z(-27,42),...soft([z(-28,30),z(-25,6),z(-24,-24),R(44,-27),R(92,-32)])]);
      line(body,8,edge);fill(body,boot);
      fill(closed([z(-28,33),z(4,34),z(9,31),z(93,32),z(88,40),z(12,40),z(9,36),z(4,42),z(-27,42)]),dim(boot,.5));
      const cuff=closed([...soft([R(101,-34),R(105,0),R(101,34)]),...soft([R(72,37),R(66,2),R(73,-37)])]);line(cuff,8,edge);fill(cuff,boot);ink([R(82,-20),R(78,2),R(82,20)],3,FO);
      ink([z(-14,-22),z(4,-14),z(20,-22)],3.4,FO);ink([z(-8,-6),z(12,-2),z(29,-10)],2.8,FO);ink([R(56,-14),R(50,-6),R(40,-10)],2.8,FO);}
    return e;};
  const [nf,ff]=pose.feet??[[-30,0,0],[60,0,0]],bends=pose.knees??(back?[1,-1]:[-1,-1]);
  // A cape hangs behind everything
  if(D.cape&&!back) cloth([[P(1.03,14),P(1,-52),P(.5,-96)],[P(.5,-96),[H[0]-150+cape[0]*.5,H[1]+190+cape[1]*.4],[H[0]-250+cape[0],-50+cape[1]]],[[H[0]-250+cape[0],-50+cape[1]],[H[0]-180+cape[0]*.9,-20+cape[1]],[H[0]-130+cape[0]*.8,-54+cape[1]*.8]],[[H[0]-130+cape[0]*.8,-54+cape[1]*.8],[H[0]-90+cape[0]*.6,-12+cape[1]*.6],[H[0]-30+cape[0]*.4,-30]],[[H[0]-30+cape[0]*.4,-30],P(.3,20),P(1.03,14)]],D.cape,{w:6,inner:()=>{for(const q of [[P(.9,-30),[H[0]-90,H[1]+100],[H[0]-190+cape[0],-60+cape[1]]],[P(.8,-10),[H[0]-40,H[1]+140],[H[0]-90+cape[0]*.7,-40]]]) fold(q,5);}});
  const arm=(o,s,col,far)=>{
    const {e,end}=joint(s,[o.x,o.y],158*(o.long??1),150*(o.long??1),o.bend??1),dx=end[0]-e[0],dy=end[1]-e[1],d=Math.hypot(dx,dy)||1,v=[dx/d,dy/d],m=[-v[1],v[0]],cuff=[end[0]-v[0]*26,end[1]-v[1]*26],sk=D.bare?col:D.skin,draw=()=>{limbs([[[...cuff,14*lm],[...end,12*lm]]],sk,3,edge);if(o.hand!=='none'&&D.mass) talons(F,end[0]+v[0]*4,end[1]+v[1]*4,o.a??Math.atan2(v[1],v[0]),{skin:sk,fold:FO,edge:cold?FO:sk,claw:cold?'#1a262c':'#07060a',s:lm*1.5,up:o.up??1,shut:o.shut??.35});else if(o.hand!=='none') hand(F,end[0]+v[0]*3,end[1]+v[1]*3,o.a??Math.atan2(v[1],v[0]),o.hand??'hold',{skin:sk,up:o.up??1,s:(far?1.36:1.46)*lm});};
    noteArm(c,{who:name,from:s,want:[o.x,o.y],end,r:14*lm,bare:o.hand==='none'});draw();limbs([[[...s,37*g*.96],[mix(s[0],e[0],.35),mix(s[1],e[1],.35),36*lm],[...e,28*lm],[...cuff,(D.mass?12.5:D.bare?15:20)*lm]]],col,4,edge);
    // A bare wrist runs into the hand with no edge between them; a sleeve ends in a cuff
    if(D.bare){const W=(p,q)=>[end[0]+v[0]*p+m[0]*q,end[1]+v[1]*p+m[1]*q];fill(bough([[...W(-70,0),18.5*lm],[...W(-34,0),14.6*lm],[...W(-8,0),12.2*lm],[...W(14,0),11.4*lm],[...W(26,0),8*lm]]),col);for(const q of [-6,5]) ink([W(-52,q*lm),W(-22,q*.6*lm),W(6,q*.9*lm)],q<0?3.6:2.6,FO,{dry:.3});}
    else ink([[cuff[0]+m[0]*22*lm,cuff[1]+m[1]*22*lm],[cuff[0]+v[0]*5,cuff[1]+v[1]*5],[cuff[0]-m[0]*22*lm,cuff[1]-m[1]*22*lm]],4.4,FO);
    if(D.long) for(const [k,o] of [[.3,-9],[.62,8]]) ink([[mix(s[0],e[0],k),mix(s[1],e[1],k)+o],[mix(s[0],e[0],k+.3),mix(s[1],e[1],k+.3)+o],[mix(e[0],cuff[0],k*.5),mix(e[1],cuff[1],k*.5)+o]],3.6,FO,{dry:.5});
    else if(!D.bare) for(let i=0;i<13;i++){const q=rnd(i+seed),z=q<.5?[s,e,q*2]:[e,cuff,q*2-1],X=mix(z[0][0],z[1][0],z[2])+18*(rnd(i+5)-.5),Y=mix(z[0][1],z[1][1],z[2])+18*(rnd(i+8)-.5);ink([[X-6,Y],[X,Y+5],[X+6,Y]],2,i%3?'#3a4146':'#c9d0ce',{dry:0});}
    else for(let i=0;i<4;i++) ink([[mix(s[0],e[0],.3+i*.17)-10,mix(s[1],e[1],.3+i*.17)-8],[mix(s[0],e[0],.34+i*.17),mix(s[1],e[1],.34+i*.17)+4],[mix(s[0],e[0],.4+i*.17)+6,mix(s[1],e[1],.4+i*.17)+16]],3.4,FO,{dry:.4});
    // A bare giant's shoulder is a slope from the neck, never a ball: muscle runs from neck and back over the joint
    if(D.mass&&!far){const K=[mix(P(1.05,0)[0],hx,.5),mix(P(1.05,0)[1],hy,.5)],l=Math.hypot(e[0]-s[0],e[1]-s[1])||1,w=[(e[0]-s[0])/l,(e[1]-s[1])/l],Z=(p,q)=>[s[0]+w[0]*p-w[1]*q,s[1]+w[1]*p+w[0]*q];fill(bough(soft([[...K,30*lm],[...P(1.09,-16),40*lm],[...Z(8,0),39*lm],[...Z(l*.34,0),36*lm]])),col);fill(bough(soft([[...K,26*lm],[...P(1.04,-44),32*lm],[...P(.8,-42),30*lm],[...P(.6,-34),20*lm]])),col);
      ink([[mix(K[0],P(1.09,-16)[0],.35),mix(K[1],P(1.09,-16)[1],.35)],P(1.05,-24),Z(l*.1,-14),Z(l*.4,-8)],4.6,FO,{dry:.35});ink([P(1.08,-46),P(.94,-40),P(.78,-46)],3.4,FO,{dry:.4});}
    // Bare arms: a torn edge of the hide coat laps over the shoulder, or one crack runs from the arm into the chest
    if(D.mass&&!far) for(const o of [-14,12]) ink([[mix(s[0],e[0],.6),mix(s[1],e[1],.6)+o],[mix(s[0],e[0],.25)+6,mix(s[1],e[1],.25)+o*.5-6],P(.8,o),P(.62,o*2.4+10),P(.42,o*1.4)],o<0?6:3.4,FO,{dry:.3});
    else if(D.bare&&!far){const l=Math.hypot(e[0]-s[0],e[1]-s[1])||1,w=[(e[0]-s[0])/l,(e[1]-s[1])/l],k=[-w[1],w[0]],r=37*g*.96+5,Z=(p,q)=>[s[0]+w[0]*p+k[0]*q,s[1]+w[1]*p+k[1]*q],rag=[Z(l*.2,-r),Z(l*.42,-r*.72),Z(l*.24,-r*.4),Z(l*.52,-r*.06),Z(l*.26,r*.32),Z(l*.44,r*.66),Z(l*.18,r)];
      fill(disc(s[0],s[1],r,r),D.coat);fill(closed([P(1.0,-30),...rag,P(.62,10),P(.8,-30)]),D.coat);ink(rag,5,FO,{dry:0});for(const q of [-.5,.05,.55]) fold([Z(-r*.5,r*q*.7),Z(-r*.05,r*q),Z(l*.2,r*q*.9)],4,FO);}
    // The coat runs out over the shoulder, so the arm grows from the body
    if(!D.bare&&!far){const col2=back&&D.cape?D.cape:D.coat,l=Math.hypot(e[0]-s[0],e[1]-s[1])||1,w=[(e[0]-s[0])/l,(e[1]-s[1])/l],k=[-w[1],w[0]],Z=(p,q)=>[s[0]+w[0]*p+k[0]*q*lm,s[1]+w[1]*p+k[1]*q*lm],r=37*g+5,side=back?Math.sign(s[0]-C[0])||1:0,root=back?P(1.06,side*34):P(1.05,-20),root2=back?P(.62,side*70):P(.7,0);
      fill(disc(s[0],s[1],r+1,r+1),col2);fill(closed([Z(0,-r),Z(l*.25,-r),Z(l*.5,-44),Z(l*.45,-14),Z(l*.52,8),Z(l*.47,43),Z(l*.25,r),Z(0,r)]),col2);fill(closed([...soft([root,Z(-r*.7,-r*.75),Z(l*.2,-r),Z(l*.52,-43)]),...soft([Z(l*.52,-43),Z(l*.46,-14),Z(l*.55,8),Z(l*.48,42)]),...soft([Z(l*.48,42),Z(l*.1,r),root2])]),col2);
      const out=back?[-1,1]:[-1,1];for(const o2 of out){const q=[Z(l*.5,o2*43),Z(l*.24,o2*r),Z(-r*.35,o2*r*.86)],inner=Math.hypot(q[2][0]-H[0],q[2][1]-H[1])<Math.hypot(Z(-r*.35,-o2*r*.86)[0]-H[0],Z(-r*.35,-o2*r*.86)[1]-H[1]);ink(inner?q.slice(0,2).concat([Z(l*.12,o2*r*.96)]):[...q,Z(-r*.85,o2*r*.3)],4.6,FO);}
      if(!D.long) ink([Z(l*.52,-43),Z(l*.46,-14),Z(l*.55,8),Z(l*.48,42)],5,FO);fold([Z(-r*.3,-6),Z(l*.2,-12),Z(l*.4,-4)],3.6,FO);fold([Z(-r*.1,20),Z(l*.16,16),Z(l*.3,22)],2.8,FO);}
    return {end,draw,v};};
  const N=pose.near??{x:C[0]+20,y:H[1]-20,a:1.5,hand:'rest'},A=pose.far??{x:C[0]+60,y:H[1]-24,a:1.4,hand:'rest'};
  let fa=null;if(!back&&!pose.armless) fa=arm(A,S[1],dim(D.sleeve,D.long?.92:.72),true);
  const k2=leg(back?34:14,ff,back?D.hose:dim(D.hose,.72),back?D.boot:dim(D.boot,.74),bends[1]),k1=leg(back?-34:-8,nf,D.hose,D.boot,bends[0]);
  // Mail under the coat, then the coat, both hanging off the thighs
  const lo=k1[0]<k2[0]?k1:k2,hi=k1[0]<k2[0]?k2:k1,hem=(k,w)=>[[mix(H[0],lo[0],k)-w*g,mix(H[1],lo[1],k)+26],[mix(H[0],hi[0],k)+w*g,mix(H[1],hi[1],k)+26]],b=back?1.32:1;
  const skirt=(k,w,col,o)=>{const [p,q]=hem(D.robe?1.62*k:k,D.robe?w*1.3:w),mid=[(p[0]+q[0])/2,Math.max(p[1],q[1])+16];cloth([[P(.16,-54*b),[mix(P(0,-58*b)[0],p[0],.5)-6,mix(P(0,0)[1],p[1],.5)],p],D.rag?[p,[mix(p[0],mid[0],.3),p[1]-46],[mix(p[0],mid[0],.55),mid[1]+16]]:[p,[mix(p[0],mid[0],.5),mid[1]],mid],D.rag?[[mix(p[0],mid[0],.55),mid[1]+16],[mix(mid[0],q[0],.3),mid[1]-52],q]:[mid,[mix(mid[0],q[0],.5),mid[1]-2],q],[q,[mix(P(0,58*b)[0],q[0],.5)+6,mix(P(0,0)[1],q[1],.5)],P(.16,56*b)]],col,{w:5.6,edge,...o});};
  const hid=back&&D.cape; // a long cloak covers them from behind
  if(!D.bare&&!hid) skirt(.98,44,D.mail,{inner:()=>{const [p,q]=hem(.98,44);for(let i=0;i<46;i++){const X=mix(p[0],q[0],rnd(i)),Y=mix(H[1],Math.max(p[1],q[1])+20,.35+.65*rnd(i+4));ink([[X-7,Y],[X,Y+6],[X+7,Y]],2.2,i%3?'#363d42':'#c3cbc9',{dry:0});}}});
  if(name!=='balrog'&&!hid) skirt(.78,40,D.coat,{inner:()=>{const [p,q]=hem(.78,30);for(const r of [.12,.38,.63,.86]) fold([[mix(P(.1,-40)[0],P(.1,40)[0],r),H[1]-20],[mix(p[0],q[0],r)+10,H[1]+90],[mix(p[0],q[0],r),mix(p[1],q[1],r)+30]],4.4,FO);}});
  if(D.mass){const d=closed(soft([P(1.05,-30),P(.97,-64),P(.55,-72),P(-.02,-58),P(-.08,0),P(-.02,58),P(.55,66),P(.97,58),P(1.05,30),P(1.05,-30)]));line(d,16,D.coat);fill(d,D.coat);}
  cloth([[P(1.06,-34*b),P(.98,(back?-116:-66)),P(.55,(back?-92:-74)),P(-.03,-60*b)],[P(-.03,-60*b),P(-.09,0),P(-.03,60*b)],[P(-.03,60*b),P(.55,(back?92:68)),P(.98,(back?116:60)),P(1.06,34*b)],[P(1.06,34*b),P(1.09,0),P(1.06,-34*b)]],D.coat,{w:6,edge:D.mass?D.coat:edge,stain:D.mass?0:.8,inner:()=>{
    for(const [q,w] of (back?[[[P(1,-60),P(.7,-40),P(.3,-52)],4.6],[[P(1,54),P(.72,46),P(.36,50)],4.2],[[P(.96,4),P(.6,-3),P(.1,2)],4]]:[[[P(1,-20),P(.66,-36),P(.2,-22)],5],[[P(.96,34),P(.6,42),P(.2,30)],4],[[P(.5,-60),P(.4,-30),P(.36,-50)],3.4]])) fold(q,w*lm,FO);hairs([P(.9,(back?-84:-52)),P(.6,(back?-74:-58)),P(.2,-46)],9,D.fold??'#241f1c',5);
    if(D.fold) for(let i=0;i<16;i++){const l=rnd(i+seed),w=(rnd(i+5)-.5)*150;ink([P(l,w),P(l+.05,w+14*noise(i,2)),P(l+.13,w-10+20*noise(i,4))],3+4*rnd(i+2),cold?(i%3?'#4b5d5d':'#b9c8b4'):i%3?'#a8381a':'#f08a2c',{dry:.4});}}});
  if(name!=='balrog'){fold([P(0,-64*b),P(-.045,0),P(0,64*b)],D.rag?15:13,D.rag?'#241a16':'#2f2119');if(!D.rag){fold([P(.004,-60*b),P(-.04,0),P(.004,60*b)],5,D.trim);if(!back){const [x,y]=P(-.03,30),q=disc(x,y,11,14);line(q,4,INK);fill(q,D.trim);}}}
  // The neck always shows
  const hd=pose.head??{},tall=(name==='orc'?104:name==='troll'?74:name==='balrog'?104:148),hx=C[0]+u[0]*tall+n[0]*(back?0:14)*(name==='orc'?2.4:g>1.5?5:1)+(hd.dx??0),hy=C[1]+u[1]*tall+n[1]*(back?0:14)*(name==='orc'?2.4:1)+(hd.dy??0)+breathe;
  limbs([[[...P(1.0,back?0:6),33*lm],[mix(P(1.05,0)[0],hx,.45),mix(P(1.05,0)[1],hy,.45),(D.rag?31:25)*lm],[hx-2,hy+30,(D.rag?27:23)*lm]]],D.skin,3.6,edge);if(!D.rag) ink([[hx+3,hy+56],[hx+8,hy+78],[hx+16,hy+94]],2.4,'#7a5a4a',{dry:.3});
  if(!D.rag) cloth([[P(1.1,-40),P(1.02,0),P(1.1,42)],[P(1.1,42),P(1.0,58),P(.95,30)],[P(.95,30),P(.94,-10),P(.99,-56)],[P(.99,-56),P(1.06,-54),P(1.1,-40)]],D.mail,{w:4.4,inner:()=>{for(let i=0;i<9;i++){const [X,Y]=P(1+.08*rnd(i),-44+90*rnd(i+3));ink([[X-6,Y],[X,Y+5],[X+6,Y]],2,'#c3cbc9',{dry:0});}}});
  if(D.cape&&back){const z=9*Math.sin(t*2.3+seed),X=(v,y)=>[H[0]+v*g+z*(y+520)/300,y];cloth([[P(1.09,-34),P(1.03,-92),P(.9,-124)],[P(.9,-124),P(.3,-128),X(-150,-330),X(-176,-132)],[X(-176,-132),X(-128,-150),X(-104,-104)],[X(-104,-104),X(-50,-140),X(-14,-96)],[X(-14,-96),X(40,-136),X(72,-108)],[X(72,-108),X(120,-148),X(172,-120)],[X(172,-120),X(150,-330),P(.3,128),P(.9,124)],[P(.9,124),P(1.03,92),P(1.09,34)],[P(1.09,34),P(1.13,0),P(1.09,-34)]],D.cape,{w:6.4,inner:()=>{for(const [q,w] of [[[P(1.02,-60),P(.5,-70),X(-90,-300),X(-104,-110)],6],[[P(1.04,-16),P(.5,-26),X(-34,-330),X(-14,-110)],5],[[P(1.04,30),P(.6,26),X(38,-300),X(72,-120)],6],[[P(1.0,74),P(.5,84),X(100,-300),X(122,-150)],4.6],[[P(.7,-100),P(.4,-90),P(.2,-104)],3.6]]) fold(q,w);hairs([P(.9,-96),P(.4,-104),X(-134,-260)],10,'#241f1c',6);}});
    // The collar turned up behind the neck, and his hair over it
    cloth([[P(1.05,-58),P(1.17,-34),P(1.19,0)],[P(1.19,0),P(1.17,34),P(1.05,58)],[P(1.05,58),P(1.0,0),P(1.05,-58)]],dim(D.cape,1.18),{w:5,inner:()=>fold([P(1.08,-40),P(1.05,0),P(1.08,40)],3.4)});}
  const o={x:hx,y:hy,s:D.size,a:lean*.55+(hd.a??0),flip:hd.flip??1,t,mood,open:hd.open??.5,seed,shut:hd.shut,cold,heat,who:name};if(D.draw) D.draw(F,o);else hobbitHead(F,D.head,o);
  if(back){const p=pose.near===null?null:arm(N,S[0],D.sleeve,false),q=pose.far===null?null:arm(A,S[1],D.sleeve,false);held?.(F,p,q);p?.draw();q?.draw();}
  else if(!pose.armless){held?.(F,fa);if(held&&both!==false) fa.draw();const p=arm(N,S[0],D.sleeve,false);if(name==='troll') D.draw(F,o);if(out) out.near=p.end.map(v=>v*k0);}
  c.restore();
}
/** A dark press of orcs far off: hunched backs, helms, spears. feet on y; about h high. */
export function horde(T,{x0,x1,y,h,n,col='#241c22',rim='#8a4a34',seed=1,t=0,spears=.6}) {
  for(let i=0;i<n;i++){
    const x=mix(x0,x1,(i+.7*rnd(i+seed))/n),k=h*(.78+.4*rnd(i+seed+2)),Y=y+h*.16*(rnd(i+seed+4)-.5),b=k*.012*Math.sin(t*5+i*2.1),d=rnd(i+seed+9)>.5?1:-1,q=[[x-k*.2,Y],[x-k*.24,Y-k*.4],[x-k*.17,Y-k*.72+b],[x+d*k*.02,Y-k*.84+b],[x+d*k*.07-k*.08,Y-k*.98+b],[x+d*k*.08,Y-k*(1.02+.14*rnd(i+3))+b],[x+d*k*.08+k*.09,Y-k*.92+b],[x+d*k*.08+k*.07,Y-k*.76+b],[x+k*.2,Y-k*.66+b],[x+k*.25,Y-k*.36],[x+k*.18,Y]];
    if(rnd(i+seed+6)<spears){const a=.34*(rnd(i+seed+7)-.5),X=x+k*.26*d;T.ink([[X,Y-k*.2],[X+a*k*.6,Y-k*.85+b],[X+a*k*1.3,Y-k*(1.5+.3*rnd(i))+b]],k*.022,col,{dry:0});T.fill(closed([[X+a*k*1.3-k*.03,Y-k*1.48+b],[X+a*k*1.36,Y-k*1.7+b],[X+a*k*1.3+k*.035,Y-k*1.48+b]]),col);}
    T.fill(closed(soft([...q,q[0]])),col);if(rim) T.ink([[x-k*.16,Y-k*.7+b],[x+d*k*.02,Y-k*.86+b],[x+d*k*.09,Y-k*1.02+b]],k*.022,rim,{dry:.5,k:i});
  }
}
