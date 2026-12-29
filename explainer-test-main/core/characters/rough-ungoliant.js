/* Ungoliant in the "rough brush" style (The Silmarillion, "Of the Darkening of Valinor" and "Of the Flight of the Noldor"): a spider of monstrous
 * form who drinks light, and swells on it until Morgoth is afraid. The gold and silver in her cracks is the light of the Two Trees. */
import {noise,closed,tools,bough,supple,rnd,mix,clamp} from '../runtime/rough-brush.js';
import {shelobLeg,shelobEyes} from './rough-shelob.js';
const soft=q=>supple(supple(q)),K='#0b090d',HIDE='#1b151e';
const shine=(c,x,y,r,col,a)=>{if(a<=0) return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();};
// Splits in her skin, in the bag's own measure (-1 to 1 each way), gold on her right and silver on her left; each opens in turn as the light grows
const SPLITS=[[1,0,[[-.08,-.98],[-.16,-.74],[-.05,-.52],[-.2,-.3],[-.12,-.06]]],[1,.1,[[-.16,-.74],[-.38,-.66],[-.5,-.44],[-.74,-.36]]],[1,.3,[[-.2,-.3],[-.42,-.16],[-.5,.08],[-.76,.16],[-.84,.34]]],[1,.5,[[-.5,-.44],[-.56,-.22],[-.72,-.08],[-.92,-.12]]],[1,.6,[[-.38,-.66],[-.46,-.82],[-.62,-.8]]],
  [0,.05,[[.1,-.97],[.2,-.78],[.12,-.58],[.3,-.36],[.22,-.1]]],[0,.2,[[.2,-.78],[.42,-.74],[.52,-.54],[.76,-.48]]],[0,.35,[[.3,-.36],[.5,-.24],[.52,.04],[.74,.12],[.8,.36]]],[0,.55,[[.52,-.54],[.64,-.34],[.62,-.16],[.9,-.1]]],[0,.7,[[.5,-.24],[.7,-.2],[.78,-.04]]]];
/** The bag of her body round x,y, w and h half its size. The splits open as light goes 0-1. */
export function ungoliantBag(c,{x=0,y=0,w=350,h=300,a=0,t=0,nib=1,light=.6,swell=.5,halo=1}={}) {
  const T=tools(c,nib),{fill,line,ink,inside}=T,W=w,H=h;c.save();c.translate(x,y);c.rotate(a);shine(c,0,0,W*2.1,'rgba(255,214,120,.9)',.42*light*halo);
  const pts=[];for(let i=0;i<22;i++){const e=i/22*6.283,k=1+.035*noise(i*.9,3);pts.push([Math.cos(e)*W*k*(1+.05*Math.sin(e)),Math.sin(e)*H*k]);}const d=closed(soft([...pts,pts[0]]));line(d,16,K);fill(d,HIDE);
  inside(d,()=>{T.stain(-W-40,-H-40,W*2+80,H*2+80,1);shine(c,0,H*.1,W*.95,'rgba(255,176,64,.95)',.62*light);
    for(let i=0;i<9;i++) for(const m of [-1,1]) ink([[m*W*(.1+.09*i),-H*(.97-.03*i*i*.3)],[m*W*(.2+.1*i),-H*.2],[m*W*(.12+.07*i),H*.9]],5,'#2d2533',{dry:.6,k:i});
    for(let i=0;i<110;i++){const e=rnd(i)*6.283,r=Math.sqrt(rnd(i+3)),X=Math.cos(e)*r*W*.96,Y=Math.sin(e)*r*H*.96,l=22+26*rnd(i+5);ink([[X,Y],[X+l*.25,Y+l*.5],[X+l*.15,Y+l]],2.8,i%4?'#3b3145':'#76698a',{dry:.5,k:i});}
    for(const [gold,at,q] of SPLITS){const u=clamp((light-at*.8)/.3);if(u<=0) continue;const p=q.map(([a,b])=>[a*W,b*H]),n=p.length-1,s=soft(p.map(([a,b],i)=>[a,b,Math.max(1,(7+13*swell)*u*(i===0?.5:1-.8*(i/n)**1.5))]));fill(bough(s.map(([a,b,r])=>[a,b,r*1.9+3])),gold?'#6f3d14':'#34506b');fill(bough(s),gold?'#ffc14a':'#b9dcf2');fill(bough(s.map(([a,b,r])=>[a,b,r*.42])),'#fffbe6');}});
  ink(pts.slice(12,17),8,light>.3?'#d9a94e':'#76698a',{dry:.6});ink(pts.slice(17,21),8,light>.3?'#9fc4de':'#76698a',{dry:.6});c.restore();
}
/** Her head, about 330 wide round x,y with the fangs below. turn -1 to 1 looks left or right; bite 0-1 brings the fang tips together. */
export function ungoliantHead(c,{x=0,y=0,s=1,a=0,t=0,nib=1,light=.6,open=.2,narrow=1,lit,turn=0,bite=0}={}) {
  const T=tools(c,nib),{fill,line,ink,inside}=T,X0=turn*44;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.translate(0,310);
  const h=closed(soft([[0,-452],[-104,-430],[-168,-340],[-158,-238],[-92,-176],[0,-158],[92,-176],[158,-238],[168,-340],[104,-430],[0,-452]]));line(h,14,K);fill(h,'#261d2a');inside(h,()=>{T.stain(-300,-520,600,500,1);shine(c,0,-460,190,'rgba(255,206,110,.9)',.5*light);for(let i=0;i<46;i++){const X=(rnd(i)-.5)*310,Y=-440+260*rnd(i+3);ink([[X,Y],[X+5,Y+12],[X+3,Y+26]],2.4,i%3?'#3d3146':'#76698a',{dry:.5,k:i});}});ink([[-150,-372],[-96,-428],[0,-450],[96,-428],[150,-372]],6,light>.3?'#e0b25a':'#8c7f9c',{dry:.4});
  c.save();c.translate(X0,0);c.save();c.translate(-20,-322);c.scale(1-.12*Math.abs(turn),1);shelobEyes(T,0,0,.6,{t,narrow,lit});c.restore();
  // The mouth between the fangs, then the fangs
  if(open>.05){const m=closed(soft([[-44,-196],[0,-210],[44,-196],[38+14*open,-196+74*open],[0,-190+104*open],[-38-14*open,-196+74*open],[-44,-196]]));line(m,9,K);fill(m,'#1a060e');inside(m,()=>{fill(closed(soft([[-26,-180+70*open],[0,-196+60*open],[26,-180+70*open],[0,-150+96*open],[-26,-180+70*open]])),'#7a2438');for(const u of [-26,-9,9,26]){const z=closed([[u-7,-206],[u+7,-206],[u,-206+40*open]]);line(z,3,K);fill(z,'#cfc3b0');}});}
  const tuft=m=>{for(let i=0;i<9;i++){const u=m*(38+7*i),v=-236+9*Math.abs(i-4)*.6;ink([[u,v],[u+m*4,v+18],[u+m*(i-3)*2,v+40+14*rnd(i)]],8,i%3?'#261d2a':'#4b3d55',{dry:0,k:i});}};
  for(const m of [-1,1]){const o=open*(1-bite),q=[[m*66,-226,26],[m*(100+44*o-14*bite),-158,31],[m*(84+46*o-20*bite),-78,20],[m*(30+44*o-22*bite),-20-6*bite,2]],f=bough(soft(q));line(f,12,K);fill(f,'#3b2f3e');inside(f,()=>T.stain(-300,-300,600,400,1));ink(q.map(([a,b,w])=>[a+m*w*.4,b]),6,light>.3?'#ffd98a':'#8c7f9c',{dry:.3});tuft(m);}
  c.restore();c.restore();
}
/** Fur over the join of a near leg and her belly, so the thigh grows out of the hide. q is the leg's list of points, w its width. */
export function hipFur(T,q,w,{col='#221a26',seed=0}={}) {const [x,y]=q[0],a=Math.atan2(q[1][1]-y,q[1][0]-x);T.fill(closed(soft(Array.from({length:10},(_,i)=>{const e=(i%9)/9*6.283,r=w*(.74+.08*noise(i%9,seed));return [x+Math.cos(e)*r,y+Math.sin(e)*r];}))),col);
  for(let i=0;i<22;i++){const e=a+Math.PI+(i/21-.5)*4.4,r=w*.55,l=w*(.45+.4*rnd(i+seed)),X=x+Math.cos(e)*r,Y=y+Math.sin(e)*r;T.ink([[X,Y],[X+Math.cos(e)*l*.55,Y+Math.sin(e)*l*.55+5],[X+Math.cos(e+.25)*l,Y+Math.sin(e+.25)*l+12]],w*.17,i%4?col:'#4b3d55',{dry:0,k:i+seed});}}
/** Her in any pose, for climbing, curling up or springing back. legs are lists of points from hip to claw: far ones first in `far`, then the
 * bag, then `near`, then the head, then `over`, which pass in front of it. bag and head take what ungoliantBag and ungoliantHead take. */
export function ungoliantFree(c,{t=0,nib=1,light=.6,swell=.5,far=[],near=[],over=[],bag={},head={},w=50,toward=[0,-1200]}={}) {
  const T=tools(c,nib),bright=light>.3,leg=(q,i,f)=>shelobLeg(T,q,f?w*.88:w,{col:f?HIDE:'#221a26',rim:f?'#5f5570':bright?(i%2?'#c99b4a':'#8fb2cc'):'#8c7f9c',seed:i+(f?3:9),light:toward});
  far.forEach((q,i)=>leg(q,i,true));ungoliantBag(c,{t,nib,light,swell,...bag});near.forEach((q,i)=>{leg(q,i);hipFur(T,q,w,{seed:i});});ungoliantHead(c,{t,nib,light,...head});over.forEach((q,i)=>leg(q,i+4));
}
/** Her from the front, the ground at 0. light 0-1 fills her: the splits open, she glows from inside. swell 0-1 grows the bag from about 640 to
 * 1000 high. open 0-1 spreads the fangs, reach 0-1 rears up one front leg to strike, narrow under 1 screws up the eyes. */
export function ungoliant(c,{t=0,nib=1,light=.6,swell=.5,open=.2,reach=0,narrow=1,lit}={}) {
  const T=tools(c,nib),pulse=1+.012*Math.sin(t*2.3)*(1+light),W=mix(270,430,swell)*pulse,H=mix(240,375,swell)*pulse,cy=-230-H+8*Math.sin(t*1.6),creep=i=>8*Math.sin(t*1.9+i*1.7),L=[0,-1200],hipY=cy+H*.45;
  const far=(m,k)=>{const o=m*(k?26:-34),x=[W+430,W+285][k]+o,h=[-540,-700][k]-120*swell+o*1.4;shelobLeg(T,[[m*W*.62,hipY-40*k],[m*(W*.8+300-110*k+o),h],[m*(x+34),-330-60*k],[m*(x+creep(k+m)),-30-34*k]],50,{col:HIDE,rim:'#5f5570',seed:k+3+m,light:L});};
  for(const m of [-1,1]) for(const k of [1,0]) far(m,k);
  ungoliantBag(c,{y:cy,w:W,h:H,t,nib,light,swell});
  // The nearest pairs, joined behind her head so nothing crosses her eyes; reaching, one front leg rears up to strike while the other stays planted
  const near=(m,k)=>{const o=m*(k?-18:24),r=k?(m<0?reach:0):0,x=[W*.6+230+130*(m<0?reach:0),W*.3+118][k]+o,q=[[m*(k?84:96),-330],[m*mix(x+(k?64:40),x+230,r),mix(-560+110*k+o*2,-1040-190*swell,r)],[m*mix(x+(k?62:78),x+540,r),mix(-240,-1010-190*swell,r)],[m*mix(x+creep(k+m+4),x+730,r),mix(24+26*k,-770-150*swell,r)]];shelobLeg(T,q,58,{col:'#221a26',seed:k+9+m,rim:light>.3?(m<0?'#c99b4a':'#8fb2cc'):'#8c7f9c',light:L});};
  for(const m of [-1,1]){near(m,0);near(m,1);}
  // Head: low and forward, lit from above by her own belly
  ungoliantHead(c,{y:-310,t,nib,light,open,narrow,lit});
}
