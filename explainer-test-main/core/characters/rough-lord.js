/* The power pose, in the "rough brush" style: a lord facing us, seen from below, so he widens towards the ground and his head sits high and small.
 * He stands still. Only the raised hand, the hem and the fire in the helm move. Colours, crown and helm are settings, so any king or villain can use it. */
import {noise,closed,tools,bough,supple,rnd,mix} from '../runtime/rough-brush.js';
import {noteFace} from '../runtime/figure-log.js';
import {blackHand} from './rough-gandalf.js';
const soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
export const LORDS={Sauron:{cape:'#1d181f',lining:'#130f15',plate:'#37313a',dark:'#231e26',edge:'#0d0b0e',trim:'#a5472c',rim:'#ff9a48',eye:'#f7b52e',hot:'#ffe27a',glow:'#ff6a20'}};
/** Sauron's helm from the front, about 150 wide before s: crown of iron thorns, face in shadow, fire in two slits.
 * roar 0-1 splits the mask along iron teeth, drops the jaw on the furnace inside and widens the slits. */
export function lordHelm(c,{x,y,s=1,a=0,t=0,nib=1,col=LORDS.Sauron,burn=1,roar=0}={}) {
  const T=tools(c,nib),{fill,line,ink,inside}=T,K=col.edge;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);const done=noteFace(c,'the lord',[-60,-40,120,60],[[x,y],[s,a*100],[0,0]]);
  for(const [q,w] of [[[[-70,-60],[-104,-104],[-150,-168]],14],[[[-46,-92],[-66,-160],[-84,-246]],15],[[[-14,-108],[-20,-190],[-14,-300]],17],[[[24,-104],[36,-176],[56,-262]],15],[[[56,-84],[88,-140],[120,-196]],14],[[[74,-46],[112,-76],[166,-108]],12]]){const p=soft(q),b=bough(p.map(([u,v],i)=>[u,v,Math.max(.6,w*(1-i/(p.length-1))**.85)]));line(b,7,K);fill(b,col.plate);ink(q.map(([u,v])=>[u+4,v+2]),3.4,col.rim,{dry:.35});}
  const J=118*roar;
  if(roar>0){
    // The mouth: hinged at the cheeks, with fire that is hottest deep inside
    const m=closed(soft([[-62,34],[0,26],[62,34],[60,80+J*.5],[46,104+J],[0,124+J],[-46,104+J],[-60,80+J*.5],[-62,34]]));line(m,11,K);fill(m,'#170806');
    inside(m,()=>{c.save();c.shadowColor=col.glow;c.shadowBlur=30;for(const [k,q] of [[1,'#a8321c'],[.78,'#e0651f'],[.55,'#f6b23a'],[.32,'#fff0b8']]){const o=[],cy=78+J*.56;const w=64*k,lo=cy+(34+J*.5)*k,hi=cy-(30+J*.5)*k,n=5;o.push([-w,lo]);for(let i=0;i<n;i++){const u=-w+2*w*(i+.5)/n,f=.16*noise(Math.floor(t*12)*.9+i,k*9);o.push([u-w/n*.75,mix(lo,hi,.42)],[u+w*.1*Math.sin(t*9+i),mix(lo,hi,(i%2?.98:.72)+f)]);}o.push([w,mix(lo,hi,.4)],[w,lo],[0,lo+16*k]);fill(closed([...o,o[0]]),q);}c.restore();});
    for(const [u,h] of [[-38,34],[-19,42],[0,34],[20,43],[38,33]]){const v=104+J+14*(1-Math.abs(u)/40),z=closed([[u-10,v+8],[u+10,v+8],[u,v-h*(.4+.6*roar)]]);line(z,6,K);fill(z,col.plate);ink([[u-3,v],[u,v-h*.6]],3,col.rim,{dry:.3});}
    const jaw=closed([[-74,30],[-68,82+J*.45],[-44,128+J],[-18,132+J],[-10,156+J],[0,172+J],[10,157+J],[18,132+J],[44,128+J],[68,82+J*.45],[74,30],[60,40],[54,78+J*.42],[38,104+J],[0,118+J],[-38,104+J],[-54,78+J*.42],[-60,40]]);line(jaw,12,K);fill(jaw,col.dark);
    inside(jaw,()=>{T.stain(-300,0,600,500,.9);for(const m of [-1,1]){ink([[m*66,44],[m*60,82+J*.45],[m*42,116+J]],5,col.trim,{dry:.3});ink([[m*24,122+J],[m*8,140+J],[m*2,160+J]],4,col.trim,{dry:.3});}});
  }
  const d=closed(roar>0?[[-76,-34],[-70,-82],[-38,-110],[0,-118],[42,-110],[72,-80],[78,-32],[72,40],[56,58],[46,92],[34,54],[20,60],[12,84],[0,56],[-12,84],[-20,60],[-34,54],[-46,92],[-56,58],[-73,38],[-76,-34]]:[[-76,-34],[-70,-82],[-38,-110],[0,-118],[42,-110],[72,-80],[78,-32],[70,30],[56,84],[34,128],[18,120],[10,150],[0,162],[-12,148],[-18,120],[-36,126],[-58,82],[-72,28],[-76,-34]]);line(d,13,K);fill(d,col.plate);
  inside(d,()=>{T.stain(-300,-300,600,600,.9);
    // Everything under the brow falls into shadow
    fill(closed([[-90,-30],[-40,-22],[0,4],[40,-22],[90,-30],[80,90],[0,180],[-80,90]]),'#120e13');
    ink([[-78,-34],[-38,-26],[-4,2]],9,K,{dry:0});ink([[78,-34],[38,-26],[4,2]],9,K,{dry:0});ink([[-76,-46],[-40,-39],[-6,-14]],4,col.trim,{dry:.3});ink([[76,-46],[40,-39],[6,-14]],4,col.trim,{dry:.3});
    ink([[0,-116],[1,-60],[0,-6]],5,K,{dry:0});for(const m of [-1,1]){ink([[m*30,34],[m*22,80],[m*20,118]],7,K,{dry:0});ink([[m*37,38],[m*30,82],[m*28,112]],3,col.trim,{dry:.35});for(let i=0;i<3;i++) ink([[m*(46+i*6),40+i*20],[m*(54+i*4),46+i*20],[m*(64-i*2),44+i*20]],3,'#3a3036',{dry:.2});}
    ink([[-70,-70],[-73,-10],[-66,40]],7,col.rim,{dry:.35});ink([[73,-66],[75,-8],[66,44]],5,col.rim,{dry:.5});});
  // The slits: thin, and brightest near the nose
  const f=1+.1*Math.sin(t*5)+.08*noise(t*7,2);for(const m of [-1,1]){const W=(u,v)=>[m*u,7+(v-7)*(1+.55*roar)],e=closed(soft([W(13,19),W(32,6),W(62,-8),W(52,7),W(32,18),W(13,19)]));c.save();c.shadowColor=col.glow;c.shadowBlur=34*burn*f;fill(e,col.glow);fill(e,col.glow);c.restore();line(e,4,K);fill(e,col.eye);inside(e,()=>{fill(disc(m*30,10,15,7),col.hot);fill(disc(m*34,8,2.6,13),K);});}
  done();c.restore();
}
/** Him, feet at 0,0 and about 1500 to the tips of the crown. raise 0-1 lifts his hand, palm to us, from his belt to his shoulder; hand false leaves it out, for a close-up; */
export function loomingLord(c,{t=0,raise=1,nib=1,who='Sauron',col=LORDS[who],helm=lordHelm,burn=1,hand=true}={}) {
  const T=tools(c,nib),{fill,line,ink,inside}=T,K=col.edge,w=(i,k=10)=>k*Math.sin(t*1.7+i*1.3),br=3*Math.sin(t*2);
  const part=(q,f,n=13)=>{const d=closed(q);line(d,n,K);fill(d,f);return d;};
  // The cape: one great triangle
  const cape=part([...soft([[-90,-1230],[-240,-1200],[-318,-1080],[-372,-800],[-470,-420],[-640+w(1),-40],[-690+w(2,18),90]]),[-560+w(3),60],[-470+w(4),104],[-300,70],[0,100],[300,70],[486+w(5),108],[590+w(6),58],...soft([[730+w(7,18),92],[664+w(8),-40],[480,-420],[384,-800],[322,-1080],[240,-1200],[90,-1230]])],col.cape,16);
  inside(cape,()=>{T.stain(-900,-1300,1800,1500,1);for(const m of [-1,1]) for(let i=0;i<7;i++){const u=.4+i*.1;ink([[m*(250+i*8),-1080+i*30],[m*(330+i*16)*(u+.35),-640],[m*(620*u+90)+w(i,8),60]],12-i*.7,i%2?'#3a323c':K,{dry:.35,k:i});}
    ink([[-300,-1100],[-362,-790],[-466,-410],[-650+w(1),0]],17,col.rim,{dry:.3});ink([[306,-1100],[374,-790],[476,-410],[680+w(8),0]],12,col.rim,{dry:.5});});
  // Skirts of mail, and the long plate down the middle
  const skirt=part([[-138,-800],[-196,-480],[-300,90],[300,90],[196,-480],[138,-800]],col.dark);inside(skirt,()=>{T.stain(-400,-900,800,1100,.9);for(let i=0;i<13;i++) for(let j=0;j<9;j++){const v=-770+i*66,k=1+(i/13)*1.1,u=(j-4)*34*k;ink([[u-13*k,v],[u,v+13*k],[u+13*k,v]],4,'#4c434f',{dry:.25,k:i+j});}for(const m of [-1,1]) ink([[m*132,-770],[m*186,-470],[m*280,60]],10,col.rim,{dry:.6});});
  const tab=part([[-66,-790],[-78,-420],[-104,20],[0,84],[104,20],[78,-420],[66,-790]],col.plate,11);inside(tab,()=>{T.stain(-200,-900,400,1100,.8);for(let i=0;i<7;i++){const v=-690+i*112,k=62+i*6;ink([[-k,v],[0,v+34],[k,v]],8,K,{dry:0});ink([[-k,v+12],[0,v+46],[k,v+12]],4,col.trim,{dry:.3,k:i});}});
  // Breastplate, in lapping bands that catch a little light
  const chest=part([[-196,-1170-br],[-172,-980],[-132,-790],[0,-752],[132,-790],[172,-980],[196,-1170-br],[80,-1216-br],[-80,-1216-br]],col.plate);inside(chest,()=>{T.stain(-300,-1300,600,600,.9);fill(closed([[-60,-1230],[60,-1230],[96,-1130],[0,-1080],[-96,-1130]]),'#141015');for(let i=0;i<4;i++){const v=-1010+i*66;ink([[-170+i*10,v-26],[0,v+20],[170-i*10,v-26]],9,K,{dry:0});ink([[-160+i*10,v-12],[0,v+34],[160-i*10,v-12]],4.4,col.trim,{dry:.25,k:i});}ink([[0,-1080],[1,-900],[0,-770]],6,K,{dry:0});ink([[-184,-1150],[-160,-970],[-126,-810]],10,col.rim,{dry:.5});});
  const belt=part([[-142,-812],[0,-776],[142,-812],[146,-762],[0,-722],[-146,-762]],'#4a3b34',10);inside(belt,()=>ink([[-136,-786],[0,-750],[136,-786]],6,col.trim,{dry:.2}));const bk=closed([[0,-802],[40,-764],[0,-716],[-40,-764]]);line(bk,9,K);fill(bk,col.trim);line(disc(0,-761,13,20),5,K);fill(disc(0,-761,13,20),col.eye);fill(disc(0,-761,3.4,17),K);
  // The raised arm: elbow low and out, forearm up
  const ex=mix(-352,-418,raise),ey=mix(-620,-735,raise),ang=mix(2.2,1.5,raise),hx=ex-290*Math.cos(ang),hy=ey-290*Math.sin(ang),wx=mix(ex,hx,.42),wy=mix(ey,hy,.42);
  // One sleeve from shoulder to wrist: both halves are outlined first, then filled, so no line cuts it at the elbow
  const up=bough(soft([[-240,-1130,74],[-312,-980,74],[ex,ey,66]])),fore=bough(soft([[ex,ey,66],[mix(ex,wx,.5),mix(ey,wy,.5),64],[wx,wy,58]])),bend=disc(ex,ey,67,67);for(const q of [up,fore,bend]) line(q,14,K);for(const q of [up,fore,bend]) fill(q,col.plate);
  inside(up,()=>{T.stain(-600,-1300,600,700,.9);for(let i=0;i<5;i++){const u=.3+i*.15,x=mix(-262,ex,u),y=mix(-1110,ey,u);ink([[x-62,y-30],[x+4,y+16],[x+66,y+4]],8,K,{dry:.1,k:i});ink([[x-58,y-16],[x+4,y+30],[x+62,y+18]],4,col.trim,{dry:.3,k:i});}ink([[-300,-1080],[-372,-960],[ex-58,ey-10]],10,col.rim,{dry:.2});});
  inside(fore,()=>ink([[ex-50,ey-30],[ex-40,ey+36],[ex+14,ey+58]],9,col.rim,{dry:.2}));
  // Shoulder plates over everything, each with its spikes
  for(const m of [-1,1]){for(const [u,v,l,e] of [[250,-1200,120,-1.15],[312,-1160,96,-.6]]){const z=closed([[m*(u-24),v+10],[m*(u+Math.cos(e)*l),v+Math.sin(e)*l],[m*(u+26),v+22]]);line(z,10,K);fill(z,col.plate);ink([[m*(u-4),v],[m*(u+Math.cos(e)*l*.5),v+Math.sin(e)*l*.5],[m*(u+Math.cos(e)*l*.9),v+Math.sin(e)*l*.9]],4,col.rim,{dry:.4});}
    for(const [dy,k] of [[62,.88],[0,1]]){const p=closed(soft([[m*140,-1196+dy],[m*220,-1236+dy],[m*312*k,-1196+dy],[m*346*k,-1100+dy],[m*250,-1078+dy],[m*166,-1112+dy],[m*140,-1196+dy]]));line(p,12,K);fill(p,dy?col.dark:col.plate);inside(p,()=>{T.stain(-420,-1300,840,400,.9);ink([[m*160,-1126+dy],[m*250,-1096+dy],[m*330*k,-1116+dy]],6,col.trim,{dry:.2});ink([[m*170,-1204+dy],[m*236,-1224+dy],[m*320*k,-1180+dy]],m<0?12:8,col.rim,{dry:.4});});}}
  const neck=part([[-72,-1236],[-96,-1168],[0,-1128],[96,-1168],[72,-1236]],col.dark,11);void neck;
  // The hand comes last: it is nearest to us
  if(hand) blackHand(c,hx,hy,{s:1.12,flip:-1,a:ang,loose:.72+.28*Math.sin(t*1.6)*raise,nib,arm:false,skin:'#6b5559'});
  helm(c,{x:0,y:-1318-br,s:1.02,a:0,t,nib,col,burn});
}
