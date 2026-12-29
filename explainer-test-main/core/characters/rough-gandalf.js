/* Gandalf as he fights, in the "rough brush" style: hatless after the fall from the bridge (the hat is our guess), his staff broken there as in
 * the book, both hands on Glamdring. battling() draws him from the side in any pose, charging() running straight at us, facing() his
 * head, gripping() a close fist. The sword's shape is ours. */
import {WAR,warrior} from './rough-war.js';
import {hand} from './rough-cast.js';
import {noteArm,noteFace,noteFist,noteLimbs} from '../runtime/figure-log.js';
import {figure,INK,noise,closed,tools,bough,supple,rnd,mix,clamp} from '../runtime/rough-brush.js';
const soft=q=>supple(supple(q));
const HAIR='#ebe5d3',LINE='#5d5a55',SKIN='#e6c9a8',FOLD='#8a5a48',CLOAK='#6f7476',ROBE='#a3a294';
const disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
const lock=(F,q,w,k=0)=>{const p=soft(q).map(([x,y],i,a)=>[x,y,Math.max(.6,w*Math.sin(Math.PI*Math.min(1,.2+.8*i/(a.length-1)))**.7)]),d=bough(p);F.line(d,3.2,INK);F.fill(d,HAIR);F.ink(q.map(([x,y],i)=>[x+w*.25*(i%2?1:.4),y+w*.2]),1.5,LINE,{dry:.4,k});};
/** Hair in one piece: heavy locks that swell, bend and end soft, with shallow gaps between them. Never a row of spikes. */
const mass=(F,root,tips,end,edge=4,fat=.17,notch=.76)=>{const p=[(root[0]+end[0])/2,(root[1]+end[1])/2],q=[root],[f,z]=[tips[0],tips.at(-1)],way=Math.sign((f[0]-p[0])*(z[1]-p[1])-(f[1]-p[1])*(z[0]-p[0]))||1;tips.forEach(([x,y],i)=>{const dx=x-p[0],dy=y-p[1],l=Math.hypot(dx,dy)||1,u=[dx/l,dy/l],n=[u[1]*way,-u[0]*way],b=(i%2?.1:-.07)*l,w=Math.min(200*fat,l*fat),Z=(k,o)=>[p[0]+u[0]*l*k+n[0]*o,p[1]+u[1]*l*k+n[1]*o],m=tips[i+1];
    q.push(Z(.62,w+b*.5),Z(.84,w*.66+b*.9),Z(.98,w*.16+b*.5),Z(.95,-w*.3+b*.5),Z(.8,-w*.5+b));if(m) q.push([mix(p[0],(x+m[0])/2,notch),mix(p[1],(y+m[1])/2,notch)]);});q.push(end,root);
  const d=closed(supple(q));F.line(d,edge,INK);F.fill(d,HAIR);F.inside(d,()=>tips.forEach(([x,y],i)=>{const l=Math.hypot(x-p[0],y-p[1]),nx=-(y-p[1])/l,ny=(x-p[0])/l;for(const o of [-.09,.05]){const b=((i%2?.1:-.07)+o)*l;F.ink([[mix(p[0],x,.2)+nx*o*l*.6,mix(p[1],y,.2)+ny*o*l*.6],[mix(p[0],x,.6)+nx*b*.7,mix(p[1],y,.6)+ny*b*.7],[mix(p[0],x,.9)+nx*b*.6,mix(p[1],y,.9)+ny*b*.6]],1.5+1.4*rnd(i+o),LINE,{dry:.4,k:i});}}));};
/** wind: how hard his hair and beard stream behind him, 0-1; lift sends them up as he drops. */
const blown={wind:.5,lift:0};
WAR.gandalf={size:1.36,scale:1.04,wide:1.02,skin:SKIN,coat:CLOAK,trim:'#b7b9b2',sleeve:'#63686b',mail:ROBE,hose:'#4a4744',boot:'#29262a',cape:'#5d6266',
  head:{skin:SKIN,hair:HAIR,lit:'#fff',eye:'#5f7f92',eyes:.62,seed:83,brow:1,cheek:[[8,12],[16,20],[17,30]],
    face:[[-36,-30],[4,-55],[28,-46],[34,-28],[34.5,-18],[43,-6],[53,8],[49,13],[37,14],[36,16],[40,20.5],[37.5,25],[39.5,29.5],[36,36],[40,45],[36,55],[26,60],[2,50],[-24,28],[-36,-30]],
    hairdo(F,{t,open=0}) {const w=(i,k=4)=>k*Math.sin(t*7+i*.9),{wind:g,lift:u}=blown,j=7*open;
      // Long hair, thrown back in uneven locks that share one root
mass(F,[-8,-56],[[-96-84*g+w(1,8),-44-36*u+26*(1-g)],[-104-92*g+w(2,12),4-46*u+20*(1-g)],[-84-88*g+w(3,12),52-52*u],[-58-70*g+w(4,9),96-62*u]],[-18,18]);
      const c=closed(soft([[-34,-2],[-48,-30],[-28,-58],[4,-65],[27,-53],[14,-48],[2,-36],[-6,-14],[-14,6],[-34,-2]]));F.line(c,4,INK);F.fill(c,HAIR);for(const q of [[[20,-52],[-8,-52],[-34,-34]],[[4,-42],[-14,-34],[-34,-14]],[[-6,-26],[-18,-14],[-26,0]]]) F.ink(q,1.8,LINE,{dry:.3});
      // One beard, rooted at the ear, that opens with the jaw and streams back under it
      const X=-44*g,Y=-40*u,b=closed(soft([[-16,-8],[-4,6],[4,18],[14,24],[24,33+j],[36,35+j],[42,48+j],[44+X*.2,84+j+Y*.3],[36+X*.6+w(5),130+Y*.7],[14+X*1.1+w(6,8),176+Y],[24+X*.85,138+Y*.8],[18+X*.8+w(7,7),140+Y*.8],[8+X*.5,104+Y*.6],[-14+X*.4,84+Y*.5],[-22,46],[-24,14],[-16,-8]]));F.line(b,4.4,INK);F.fill(b,HAIR);
      F.inside(b,()=>{for(let i=0;i<7;i++){const x=-14+i*8;F.ink([[x,30+i*3+j*.5],[x+X*.3-2,72+Y*.3],[x+X*.8-4,120+Y*.7]],1.6+rnd(i)*1.4,LINE,{dry:.5,k:i});}});
      lock(F,[[41,15],[31,16],[22,26],[12+X*.2,48+j*.4]],6.4);lock(F,[[40,16],[44,24],[42,38],[36+X*.2,52+j]],4.6);
      // Brows that stick out past his forehead
      for(const [q,k] of [[[[4,-24],[18,-30],[32,-27],[50,-36]],5.4],[[[10,-22],[24,-26],[36,-22],[52,-27]],4]]) lock(F,q,k);
    }}};

/** The same man in white, for a Gandalf who has taken power: warrior(c,'gandalf in white',...). */
WAR['gandalf in white']={...WAR.gandalf,coat:'#ebe7da',trim:'#c9a24c',sleeve:'#ebe7da',long:true,mail:'#d3cdbc',cape:'#d6d1c2',hose:'#a9a496'};
/** Sitting, side on, facing right, the seat's top at y -290: lean 0 rests against the back, 1 leans out over his knee. near and far place his hands. */
export function seated(c,{t=0,lean=1,white=false,near,far,mood='serious',head={},wind=.12,nib=1,seed=1,out={},held,offer}={}) {
  blown.wind=wind;blown.lift=0;warrior(c,white?'gandalf in white':'gandalf',{hip:[-120,-330],chest:[mix(-196,-46,lean),mix(-630,-630,lean)],feet:[[118,0,0],[196,0,0]],near:{...(near??{x:112,y:-448,a:.3,hand:'rest'}),...(offer?{hand:'none'}:{})},far:far??{x:mix(-60,130,lean),y:mix(-470,-470,lean),a:.4,hand:'rest'},head:{dx:18*lean,dy:8*lean,a:.12*lean,...head}},{t,mood,nib,seed,cape:[130,-215],out,held});
  // The long robe lies over his knees and falls to the boots
  {const T=tools(c,nib),z=6*Math.sin(t*1.6),d=closed(soft([[-196,-372],[-110,-404],[20,-420],[130,-414],[204,-388],[236,-320],[232,-200],[258+z,-66],[214,-50],[176+z,-74],[128,-46],[86,-72],[92,-200],[72,-284],[-60,-286],[-196,-290],[-196,-372]]));T.line(d,11,INK);T.fill(d,white?'#ebe7da':ROBE);T.inside(d,()=>{T.stain(-240,-460,540,460,.8);for(const [q,w] of [[[[-150,-372],[0,-372],[150,-384],[206,-340]],6],[[[-90,-330],[60,-330],[168,-336],[196,-240],[206,-80]],6],[[[-20,-300],[90,-300],[136,-260],[146,-70]],5],[[[190,-390],[222,-330],[226,-220]],4]]) T.ink(q,w,white?'#6c675c':INK,{dry:.4});});T.ink([[-196,-376],[-116,-408],[-30,-416]],13,'#c9a24c',{dry:.05});}
  // offer: his hand open, palm up, fingers towards whoever he is tempting; offer(T,over) draws what lies in it
  if(offer){const [x,y]=out.near,s=.46,a=-.1,col=white?'#dfdacb':'#63686b',T=tools(c,nib);gripping(c,x+150*s-26,y-30*s,{s,a,flip:-1,loose:1,nib:nib*1.7,within:offer});const X=x-14,Y=y+4,q=bough([[X-46,Y+8,20],[X-14,Y+4,23],[X+4,Y+1,24]]);T.fill(q,col);T.ink([[X+4,Y-24],[X+10,Y],[X+4,Y+26]],5,INK,{dry:.05});}
}

/** Glamdring from the grip at x,y along a. w0 and w1 widen the near or far end, for a blade that points at us. */
export function glamdring(c,x,y,a,{len=620,s=1,w0=1,w1=1,shine=.6,nib=1,grip=true}={}) {
  const T=tools(c,nib);c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  const W=u=>mix(w0,w1,u),B=(u,v)=>[74+(len-74)*u,v*W(u)],d=closed([B(0,-17),B(.2,-15),B(.55,-19),B(.82,-15),B(1,0),B(.82,15),B(.55,19),B(.2,15),B(0,17)]);
  if(shine>0){c.save();c.shadowColor='#9fd8ff';c.shadowBlur=46*shine;T.fill(d,'#dcefff');c.restore();}
  T.line(d,7,INK);T.fill(d,'#e3edf2');T.inside(d,()=>{T.fill(closed([B(0,1),B(.5,2),B(1,0),B(.82,16),B(.55,20),B(0,18)]),'#9fb6c6');});T.ink([B(.04,0),B(.45,1),B(.84,0)],4*W(.3),'#6d8798',{dry:.2});T.ink([B(.1,-8),B(.5,-10),B(.8,-7)],2.6*W(.4),'#ffffff',{dry:.4});
  if(grip){const h=closed(soft([[-62,-11*w0],[0,-12*w0],[70,-11*w0],[70,11*w0],[0,13*w0],[-62,11*w0],[-62,-11*w0]]));T.line(h,6,INK);T.fill(h,'#4a3b34');for(let i=0;i<7;i++) T.ink([[-54+i*17,-11*w0],[-48+i*17,0],[-54+i*17,12*w0]],2.6,'#a9884c',{dry:.1});T.line(disc(-72,0,15*w0,17*w0),6,INK);T.fill(disc(-72,0,15*w0,17*w0),'#c9ccc6');T.fill(disc(-73,-2,6*w0,7*w0),'#4a86b8');}
  const g=closed(soft([[66,-16*w0],[74,-46*w0],[92,-64*w0],[98,-54*w0],[88,-34*w0],[86,0],[89,33*w0],[100,52*w0],[93,63*w0],[74,46*w0],[66,16*w0],[66,-16*w0]]));T.line(g,6,INK);T.fill(g,'#c9ccc6');T.ink([[78,-44*w0],[77,0],[79,44*w0]],2.6,'#7e8a90',{dry:.2});c.restore();
}
/** loose 0-1 opens the fingers and lets the palm show; within(T) then draws what lies in it, before the fingers close over it. */
/** An old man's fist round a hilt that runs up and down through 0,0: fingers come round from the left, the thumb lies over them.
 * The wrist leaves to the right. About 150 high before s. skin and nail make it someone else's; lost leaves a stump for the ring finger. */
export function gripping(c,x,y,{s=1,a=0,flip=1,tight=0,nib=1,seed=0,wrist=true,skin=SKIN,nail='#f1dcc2',loose=0,within,back=false,lit,lost=false}={}) {
  noteFist(c,x,y,62*s);const T=tools(c,nib);c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);const K=.94+.06*(1-tight),part=(q,col=skin,w=4.6)=>{const d=bough(soft(q));T.line(d,w*2,INK);T.fill(d,col);};
  if(wrist){part([[150,38,40],[104,26,42],[60,6,54],[34,0,50]]);T.fill(bough(soft([[156,40,41],[108,26,42],[62,6,53]])),skin);}else{const d=closed(soft([[8,-58],[44,-60],[74,-34],[80,6],[68,46],[38,64],[4,60],[8,-58]]));T.line(d,9,INK);T.fill(d,skin);}
  // back: the same hand from behind, reaching away from us. Shut, only the first joints show, folded over
  if(back){
    // The thumb: beside the hand while it is open, folded over the first finger once it shuts
    const up=loose>.45,thumb=()=>{const q=up?[[58,-26,28],[26,-74,24],[-22,-96,20],[-66,-100,16]]:[[44,-34,27],[14,-72,25],[-26,-78,21],[-58,-58,17]],[ex,ey,w]=q[3],D=bough(soft(q)),z=new Path2D();z.arc(ex,ey,w,0,7);T.line(D,9.2,INK);T.line(z,9.2,INK);T.fill(D,skin);T.fill(z,skin);if(!up){const b=new Path2D();b.arc(46,-30,33,0,7);T.fill(b,skin);}const n=new Path2D();n.ellipse(ex-3,ey-2,9,7,up?.05:-.6,0,7);T.line(n,2.4,FOLD);T.fill(n,nail);T.ink(up?[[-18,-111],[-24,-98],[-19,-86]]:[[-16,-94],[-24,-80],[-20,-66]],2.6,FOLD,{dry:.3});};if(up) thumb();
    [-50,-17,17,48].forEach((v,i)=>{const l=[128,146,138,108][i]*(.3+.7*loose),w=17.5-[0,0,1,3][i],f=(i-1.5)*9*loose,e=[-34-l,v+f+12*(1-loose)],q=[[-10,v,w],[-34-l*.5,v+f*.5-4,w*.98],[...e,w*.8]],D=bough(soft(q)),z=new Path2D();z.arc(e[0],e[1],w*.8,0,7);T.line(D,9.2,INK);T.line(z,9.2,INK);T.fill(D,skin);T.fill(z,skin);
      if(loose>.45){const n=new Path2D();n.ellipse(e[0]-4,e[1]-1,9,7,.08,0,7);T.line(n,2.4,FOLD);T.fill(n,nail);T.ink([[-34-l*.5+5,v+f*.5-w*.7],[-34-l*.5,v+f*.5-2],[-34-l*.5+5,v+f*.5+w*.6]],2.4,FOLD,{dry:.3,k:i});}});
    const m=closed(soft([[-36,-66],[8,-72],[54,-58],[80,-18],[84,32],[58,64],[8,68],[-34,62],[-46,0],[-36,-66]]));T.line(m,9,INK);T.fill(m,skin);if(wrist) T.fill(bough(soft([[112,28,42],[62,6,53]])),skin);
    [-50,-17,17,48].forEach((v,i)=>{T.fill(bough([[-52,v,13-[0,0,1,2][i]],[-20,v,15]]),skin);T.fill(bough([[-41,v,17.5],[-18,v*.96,17]]),skin);T.ink([[-34,v-11],[-43,v],[-34,v+10]],3.4,FOLD,{dry:.2,k:i});T.ink([[-16,v*.95],[20,v*.72+4],[52,v*.4+8]],2.6,FOLD,{dry:.6,k:i});});if(lit&&!up) for(const v of [-15,20,46]) {T.ink([[-76,v],[-60,v+2],[-46,v+1]],9,'#ffb83c',{dry:0});T.ink([[-73,v],[-60,v+2],[-50,v+1]],4,'#fffbe2',{dry:0});}if(!up) thumb();c.restore();return;}
  if(loose>0||within){const m=closed(soft([[-40,-62],[10,-68],[52,-58],[74,-20],[78,30],[56,66],[8,70],[-38,62],[-50,0],[-40,-62]]));T.line(m,9,INK);T.fill(m,skin);if(wrist) T.fill(bough(soft([[110,28,42],[62,6,53]])),skin);T.ink([[44,-40],[6,-14],[-20,40]],4,FOLD,{dry:.3});T.ink([[50,-10],[14,16],[2,58]],3.4,FOLD,{dry:.3});within?.(T);}
  const rows=[-54,-18,18,51].map((v,i)=>[[-49+[4,0,2,8][i],v+6,3],[-44+[4,0,2,8][i],v+4,12],[-30+[3,-2,0,5][i],v*K-1,17],[-2,v*K,18-[0,0,1,3][i]],[24-[2,-3,0,6][i],v*K+3,15.5],[36-[3,-3,1,9][i],v*K+5,12],[43-[3,-3,1,9][i],v*K+6,5]]);
  // Opening, each finger grows out of the palm: root, middle joint, tip. The joint swings out first and the tip unrolls after it, the little one last
  if(loose>.1){[-50,-17,17,48].forEach((v,i)=>{if(lost&&i===2){const q=[[-10,v,15],[-34,v+1,14.5],[-47,v+2,12.5]],d=bough(soft(q)),z=closed([[-40,v-13],[-55,v-11],[-51,v-4],[-60,v+3],[-52,v+7],[-54,v+15],[-40,v+15],[-40,v-13]]);T.line(d,9.2,INK);T.line(z,9.2,INK);T.fill(d,skin);T.fill(z,skin);T.fill(bough([[-30,v,13],[4,v,14]]),skin);T.ink([[-52,v-6],[-48,v+2],[-53,v+9]],2.6,FOLD,{dry:.1});return;}
    const o=Math.min(1,loose*(1.22-.07*i)),l=[92,104,98,78][i],fan=lost?[-46,-10,0,40][i]*o:(i-1.5)*13*o,crook=lost?[13,15,0,-12][i]*o:0,j=[-34-l*.5*Math.min(1,o*1.3),v+fan*.5-7*o-crook],e=[j[0]+l*(lost?.5:.52)*(1-2*Math.min(1,o*1.05)),v+fan+(1-o)*5-4*o+crook*(lost?.9:0)],w=17-[0,0,1,3][i],q=[[-14,v,w],[-30,v-1,w],[...j,w*.96],[mix(j[0],e[0],.6),mix(j[1],e[1],.6),w*.84],[...e,w*.7]],d=bough(soft(q)),z=new Path2D();z.arc(e[0],e[1],w*.7,0,7);
    const b=new Path2D();if(o<.6){b.arc(j[0]+w*.2,j[1],w*.98,0,7);T.line(b,9.2,INK);}T.line(d,9.2,INK);T.line(z,9.2,INK);T.fill(d,skin);T.fill(z,skin);if(o<.6) T.fill(b,skin);T.fill(bough([[-46,v,w-2],[-20,v,w],[4,v,w-3]]),skin);for(const h of [-1,1]) T.ink([[j[0]+6*h,j[1]-w*.55],[j[0]+3*h+2,j[1]],[j[0]+6*h,j[1]+w*.5]],2.2,FOLD,{dry:.3,k:i+h});T.ink([[-12,v+w],[-24,v+w-1],[-34,v+w]],3,FOLD,{dry:.2,k:i});});within?.(T,true);}
  else rows.forEach((q,i)=>{part(q);if(loose<.55){const e=new Path2D();e.ellipse(q[5][0]-3.5-(i%2),q[5][1]+[0,-1,.5,-.5][i],6.8-.5*(i%3),[5,4.6,5,4.1][i],[.1,-.12,.16,-.2][i],0,7);T.line(e,2.4,FOLD);T.fill(e,nail);}if(loose<.55) for(const o of [-5,3]) T.ink([[-6+o,q[3][1]-9],[-3+o,q[3][1]],[-7+o,q[3][1]+9]],2.2,FOLD,{dry:.2,k:i+seed});});
  // Thumb, from the heel of the hand up over the first two fingers
  const th=[wrist?[84,8,26]:[62,10,22],[58,-24,23],[30,-46,18],[2+10*loose,-52+3*tight-30*loose,16],[-18+10*loose,-49+4*tight-54*loose,12],[-28+10*loose,-47+4*tight-66*loose,4]];if(lost){th.splice(3,3,[8,-86,17],[-12,-112,14.5],[-34,-124,12]);const z=new Path2D();z.arc(-34,-124,12,0,7);T.line(z,9.2,INK);part(th);T.fill(z,skin);T.ink([[2,-108],[-4,-99],[0,-88]],2.6,FOLD,{dry:.3});}else part(th);T.fill(bough(soft([...(wrist?[[96,14,24],[80,4,25]]:[[62,22,20],[62,2,21]]),[62,-18,22]])),skin);if(loose<.2){const e=new Path2D();e.ellipse(-16.5,-50+4*tight,7.6,5.8,-.14,0,7);T.line(e,2.4,FOLD);T.fill(e,nail);}
  for(const q of [[[34,-58],[30,-46],[36,-36]],[[40,-60],[37,-49],[42,-40]],...(wrist?[[[104,-6],[118,8],[142,12]],[[78,30],[98,40],[132,52]],[[66,48],[84,40],[96,46]]]:[])]) T.ink(q,2.6,FOLD,{dry:.3});c.restore();
}
/** His head nearly face on, chin at us, about 130 high: for the drawings where he comes straight for the camera. a tilts it. */
export function facing(c,{x,y,s=1,a=0,t=0,open=.6,wind=1,lit=0,nib=1,shut=0,hat=false,look=0}) {
  const F=tools(c,nib),{line,fill,ink,inside}=F,w=(i,k=6)=>k*Math.sin(t*8+i*1.3);c.save();c.translate(x,y);c.scale(s,s);c.rotate(a);const done=noteFace(c,'gandalf',[-34,-34,34,44],[[x,y],[s,a*60],[20*open,0]]);
  // Hair flung out behind him, more to one side than the other
  if(hat){mass(F,[-40,-50],[[-86,34+w(1,3)],[-84,96+w(2,4)],[-54,138+w(3,4)]],[-8,40],6,.2,.8);mass(F,[40,-50],[[82,26+w(4,3)],[94,84+w(5,4)],[62,140+w(6,4)]],[8,40],6,.2,.8);}
  else{mass(F,[-4,-56],[[-58,-98+w(1)],[-88*wind,-48+w(2,6)],[-94*wind,8+w(3)],[-70,56+w(4)]],[-34,30],6,.24,.86);mass(F,[2,-56],[[30,-122+w(5,8)],[112*wind,-116+w(9,10)],[172*wind,-70+w(6,12)],[190*wind,-8+w(7,14)],[128*wind,46+w(8,10)]],[34,34],6,.24,.86);}
  const d=closed(soft([[-42,-30],[-30,-58],[2,-68],[33,-56],[44,-28],[43,2],[36,30],[14,56],[-12,55],[-36,28],[-44,0],[-42,-30]]));line(d,7,INK);fill(d,SKIN);
  inside(d,()=>{if(lit>0){fill(closed([[-60,-80],[-14,-80],[-20,-30],[-10,0],[-24,40],[-60,60]]),'#f3e0c6');}});
  // Eyes under heavy lids, both on whoever he is about to hit
  for(const [ex,k] of [[-24,.78],[14,1.06]]){if(shut>.6){line(`M${ex-12} -12Q${ex} -2 ${ex+12} -12`,3.4,INK);continue;}const e=closed(soft([[ex-13*k,-12],[ex-4*k,-19],[ex+6*k,-18],[ex+13*k,-10],[ex+3*k,-6],[ex-13*k,-12]]));fill(e,'#f6efdd');inside(e,()=>{fill(disc(ex+2+look*5,-12.5,5.4*k,6.6),'#5f7f92');fill(disc(ex+2.4+look*5,-12.5,2.4,3.4),INK);fill(disc(ex+.4+look*5,-15,1.3),'#fff');});ink([[ex-15*k,-11],[ex-4*k,-20],[ex+7*k,-19],[ex+15*k,-9]],4,INK,{dry:0});ink([[ex-9*k,-3],[ex+1,-1],[ex+10*k,-3]],1.8,FOLD,{dry:0});}
  for(const q of shut>.6?[[[-20,-54],[0,-57],[16,-53]],[[-36,4],[-32,12],[-31,20]],[[36,4],[29,12],[26,22]]]:[[[-11,-26],[-6,-33],[-8,-42]],[[-1,-26],[0,-35],[4,-41]],[[-28,-46],[-4,-51],[24,-44]],[[-20,-54],[0,-57],[16,-53]],[[-36,2],[-32,10],[-31,20]],[[36,2],[25,12],[22,24]],[[30,-4],[34,4],[30,14]]]) ink(q,2.2,FOLD,{dry:.2});
  // The nose comes towards us, turned a little to one side
  c.save();c.translate(-8,0);c.scale(-1,1);
  const n=closed(soft([[1,-18],[8,-16],[13,2],[19,12],[14,19],[4,21],[-7,18],[-10,11],[-4,2],[1,-18]]));fill(n,'#efd5b6');ink([[0,-17],[-5,2],[-11,11],[-6,18]],2.6,INK,{dry:0});ink([[12,2],[20,12],[14,19]],2.4,INK,{dry:0});ink([[-4,17],[-1,14],[2,18]],2.6,'#5d3a30',{dry:0});ink([[8,18],[11,15],[14,17]],2.4,'#5d3a30',{dry:0});c.restore();
  // Beard: one mass from ear to ear, parted by the wind
  const j=20*open,b=closed(soft([[-46,-4],[-37,14],[-28,24],[-14,24],[4,27],[22,24],[33,22],[41,10],[46,-6],[52,30],[47,64+j],[62+w(7),112+j],[34,102+j],[30+w(8),158+j],[6,126+j],[-14+w(9),172+j],[-26,114+j],[-60+w(10),126+j],[-50,66+j*.7],[-55,28],[-46,-4]]));line(b,6,INK);fill(b,HAIR);
  const m=closed(soft([[-24,34],[-8,30],[15,34],[17,42+j*.7],[0,46+j],[-18,41+j*.9],[-24,34]]));if(shut<=.6||open>.3){line(m,3.4,INK);fill(m,'#3e1d1c');inside(m,()=>{fill(closed([[-26,28],[20,28],[15,38],[-6,38],[-21,37]]),'#efe6d2');fill(disc(-3,49+j,13,9),'#8d4540');});}else ink([[-12,37],[0,39],[12,37]],3,INK,{dry:0});
  inside(b,()=>{for(let i=0;i<11;i++){const u=(i/10-.5)*2;if(Math.abs(u)<.2) continue;ink([[u*34,44+j*.6],[u*42,76+j],[u*50+w(i,4),118+j]],2+rnd(i)*1.6,LINE,{dry:.5,k:i});}for(const u of [-6,8,16]) ink([[u,60+j],[u*1.3,92+j],[u*1.6,130+j]],2.4,LINE,{dry:.4});});
  lock(F,[[2,26],[16,25],[32,36+j*.3],[52,56+j*.4+w(2,3)],[70,58+j*.4+w(3,4)]],9);lock(F,[[2,27],[-14,24],[-28,34+j*.3],[-38,62+j*.4+w(1,3)]],7.6);
  if(hat&&shut<=.6) for(const [bx,r] of [[-10,6.2],[6,7]]){line(disc(bx,-19.5,r),6,INK);fill(disc(bx,-19.5,r),HAIR);}
  for(const [q,k] of shut>.6?[[[[-9,-26],[-20,-31],[-34,-29],[-47,-20]],6.4],[[[3,-26],[15,-32],[31,-30],[46,-21]],7]]:hat?[[[[-9,-19],[-20,-26],[-35,-27],[-50,-36+w(3,1.5)]],6.6],[[[5,-19],[17,-27],[34,-27],[54,-39+w(4,1.5)]],7.4]]:[[[[-6,-13],[-18,-23],[-34,-25],[-52,-38+w(3,3)]],7.4],[[[-3,-12],[12,-25],[32,-26],[60,-45+w(4,4)]],9],[[[6,-17],[22,-26],[38,-23],[58,-31+w(5,4)]],5.4]]) lock(F,q,k);
  if(hat&&shut<=.6) for(const [bx,k] of [[-10,6.2],[6,7]]) fill(disc(bx,-19.5,k),HAIR);
  // Hairline: one cap over the skull that runs down into the beard
  const hc=closed(soft([[-51,4],[-55,-28],[-42,-56],[-16,-72],[14,-73],[38,-60],[52,-34],[51,4],[45,-4],[42,-26],[30,-46],[10,-52],[-2,-57],[-16,-50],[-34,-42],[-43,-22],[-45,-2],[-51,4]]));line(hc,6,INK);fill(hc,HAIR);for(const q of [[[-2,-58],[-24,-62],[-46,-40]],[[4,-60],[28,-60],[46,-36]],[[0,-66],[-20,-68],[-36,-56]],[[-48,-30],[-50,-16],[-48,-4]],[[47,-28],[49,-14],[47,-4]]]) ink(q,2.2,LINE,{dry:.4});if(hat) wizardHat(F,t);done();c.restore();
}
/** His battered blue hat from the front, on a head drawn by facing(): the brim dips over one brow and the point flops to one side. */
export function wizardHat(F,t=0,{col='#34506e'}={}) {
  const {line,fill,ink,inside}=F,z=6*Math.sin(t*3.1),part=q=>{const d=closed(soft([...q,q[0]]));line(d,7,INK);fill(d,col);return d;};
  const cone=part([[-52,-46],[-47,-96],[-30,-150],[-14,-205],[16,-246],[62,-262+z*.5],[104,-240+z],[128,-204+z*1.4],[92,-216+z],[62,-206+z*.6],[52,-176],[56,-130],[58,-84],[54,-44],[4,-36]]);
  inside(cone,()=>{F.stain?.(-80,-280,240,260,.8);for(const [q,w] of [[[[-8,-190],[20,-184],[50,-200]],4],[[[-34,-128],[-2,-116],[40,-134]],4.4],[[[34,-172],[24,-120],[36,-70]],3.6],[[[-30,-104],[-22,-76],[-28,-54]],3.4],[[[18,-236],[44,-226],[66,-236]],3]]) ink(q,w,INK,{dry:.35});});
  const brim=part([[-132,-34],[-96,-62],[-50,-72],[4,-66],[60,-74],[108,-66],[142,-44],[118,-32],[70,-36],[22,-28],[-30,-32],[-84,-22]]);
  inside(brim,()=>{for(const [q,w] of [[[[-110,-40],[-50,-50],[6,-46],[70,-54],[124,-46]],3.4],[[[-70,-60],[-60,-46],[-72,-30]],2.8],[[[84,-64],[90,-50],[82,-38]],2.8]]) ink(q,w,'#16202e',{dry:.4});});
}
/** Him from the side, both fists on the hilt: pose.near says where the near one is, sa where the blade points. wind and lift stream his hair and beard. */
export function battling(c,x,y,s,pose,sa,{t,flip=-1,a=0,cape=[0,0],wind=.8,lift=0,len=560,shine=.7,mood='roaring',nib=1,out,seed=3}={}) {
  blown.wind=wind;blown.lift=lift;const n=pose.near,o={},k=WAR.gandalf.scale,F2=[n.x-50*Math.cos(sa),n.y-50*Math.sin(sa)],C=pose.chest;c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);
  warrior(c,'gandalf',{...pose,near:{...n,hand:'none'},far:{bend:n.bend??1,x:F2[0],y:F2[1],hand:'none'}},{t,seed,mood,cape,nib,held:F=>glamdring(F.c,n.x,n.y,sa,{len,shine,nib}),out:o});
  // Two real fists close over the hilt, the palm of each on the side its arm comes from
  c.scale(k,k);const side=(Math.cos(sa)*(C[1]+90-n.y)-Math.sin(sa)*(C[0]-n.x))<0?-1:1;for(const [q,e,g] of [[F2,.05,5],[[n.x,n.y],-.03,0]]) gripping(c,q[0],q[1],{s:.4,a:sa+Math.PI/2+e,flip:-side*-1,tight:1,nib:nib*1.25,seed:g,wrist:false});
  c.restore();if(out) out.near=o.near;}
/** Running straight at us. Every joint has a depth, so whatever comes nearer grows: feet first, then both fists. The keys: two strides, a
 * crouch, the leap and the swing. ch chest, hd head, g fists, sa blade, k knees, f feet, l how far his cape has lifted. */
const KEYS=[
  {ch:[0,-300,-70],hd:[-6,-475,-130],g:[170,-190,-70],sa:-1.15,k:[[86,130,-210],[-70,200,40]],f:[[100,400,-90],[-84,330,280]],l:0},
  {ch:[10,-296,-70],hd:[4,-470,-130],g:[180,-176,-90],sa:-1.05,k:[[74,206,40],[-88,126,-215]],f:[[88,330,290],[-104,398,-90]],l:.1},
  {ch:[-16,-240,-120],hd:[-30,-400,-200],g:[190,-330,-20],sa:-.95,k:[[130,120,-190],[-120,130,-150]],f:[[110,330,-40],[-120,350,60]],l:0},
  {ch:[10,-310,-30],hd:[-10,-490,-90],g:[70,-690,40],sa:-1.75,k:[[120,60,-250],[-90,190,-20]],f:[[130,250,-90],[-130,360,230]],l:.7},
  {ch:[24,-290,-110],hd:[44,-462,-200],g:[-92,-188,-372],sa:-1.98,k:[[130,110,-160],[-110,180,60]],f:[[160,330,-70],[-150,330,200]],l:.8},
];
/** key 0-4 says how far through the keys he is, Z how far away, x,y where his hips are; near thickens the line. */
export function charging(c,{key,Z:Z0,x:cx,y:cy,t,open=.6}) {
  const T=tools(c),i=Math.min(3,Math.floor(key)),v=key-i,A=KEYS[i],B=KEYS[i+1],m3=(a,b)=>a.map((x,j)=>mix(x,b[j],v)),K={ch:m3(A.ch,B.ch),hd:m3(A.hd,B.hd),g:m3(A.g,B.g),sa:mix(A.sa,B.sa,v),k:[0,1].map(j=>m3(A.k[j],B.k[j])),f:[0,1].map(j=>m3(A.f[j],B.f[j])),l:mix(A.l,B.l,v)},at_=key;
  const s0=1180/Z0,P=([x,y,z],r=0)=>{const k=1180/(Z0+z);return [cx+x*k,cy+y*k,r*k];},near=clamp((1700-Z0)/900);
    noteLimbs(c,K.k.map((k,j)=>[[cx,cy],P(k),P(K.f[j]),P(K.g)]));const wd=mix(3.2,6.4,near),limb=(q,col)=>{const d=bough(soft(q)),e=[q[0],q.at(-1)].map(([x,y,r])=>disc(x,y,r));T.line(d,wd*2,INK);for(const z of e) T.line(z,wd*2,INK);T.fill(d,col);for(const z of e) T.fill(z,col);},cape=()=>{const f=j=>30*Math.sin(t*15+j*1.7),q=[P([-104,-330,0]),P([-170+f(0)*.5,-230,170]),P([-236+f(1),20-60*K.l,300]),P([-180,90,300]),P([-230+f(2),190-60*K.l,340]),P([-90,250,300]),P([10,300-60*K.l,340]),P([90,220,300]),P([250+f(3),250-160*K.l,340]),P([270,190-160*K.l,300]),P([470+f(4),210-300*K.l,360]),P([430,40-260*K.l,320]),P([640+f(5),-60-380*K.l,330]),P([330,-250-200*K.l,190]),P([104,-330,0])].map(z=>z.slice(0,2)),d=closed(soft([...q,q[0]]));T.line(d,wd*2,INK);T.fill(d,'#4d5357');T.inside(d,()=>{for(let j=1;j<q.length-1;j++) T.ink([P([(j<7?-1:1)*60,-250,60]).slice(0,2),[(q[j][0]*.6+P([0,-120,100])[0]*.4),(q[j][1]*.6+P([0,-120,100])[1]*.4)],q[j]],wd*(1+rnd(j)),INK,{dry:.5});});};
    cape();
    // Legs, the further one first
    const legs=[0,1].sort((a,d)=>K.k[d][2]-K.k[a][2]);for(const j of legs){const h=[j?-52:52,0,0],k=K.k[j],f=K.f[j],tw=1-clamp((f[2]+60)/300);limb([P(h,56),P([(h[0]+k[0])/2,(h[1]+k[1])/2,(h[2]+k[2])/2],54),P(k,46),P([(k[0]+f[0])/2,(k[1]+f[1])/2,(k[2]+f[2])/2],40),P(f,33)],'#4a4744');
      const top=P([mix(k[0],f[0],.42),mix(k[1],f[1],.42),mix(k[2],f[2],.42)],47);limb([top,P([mix(k[0],f[0],.75),mix(k[1],f[1],.75),mix(k[2],f[2],.75)],38),P(f,36)],'#29262a');
      // The boot: sole towards us when the foot leads, only its toe when it trails
      const F0=P([f[0],f[1]+26,f[2]-20]),R=P(f,40)[2],bt=closed(soft([[F0[0]-R*.9,F0[1]-R*.7],[F0[0]-R*1.12,F0[1]+R*.5*tw],[F0[0]-R*.7,F0[1]+R*(1.0+.7*tw)],[F0[0]+R*.1,F0[1]+R*(1.15+.8*tw)],[F0[0]+R*.85,F0[1]+R*(.95+.7*tw)],[F0[0]+R*1.1,F0[1]+R*.4*tw],[F0[0]+R*.85,F0[1]-R*.7],[F0[0]-R*.9,F0[1]-R*.7]]));T.line(bt,wd*2,INK);T.fill(bt,'#29262a');T.inside(bt,()=>{T.ink([[F0[0]-R*1.1,F0[1]+R*(.55+.55*tw)],[F0[0],F0[1]+R*(.8+.6*tw)],[F0[0]+R*1.1,F0[1]+R*(.5+.55*tw)]],wd*1.3,'#5c565a',{dry:.2});});T.ink([[top[0]-top[2]*1.05,top[1]],[top[0],top[1]+top[2]*.3],[top[0]+top[2]*1.05,top[1]]],wd*1.6,'#5c565a',{dry:.2});}
    // Robe: it splits over the leading knee and flies back either side
    const [kr,kl]=K.k,up=.5,hem=(k,o,d)=>P([k[0]*1.05+o*(.8+.2*up),k[1]+d*up,k[2]+30]).slice(0,2),sk=(q,col,edge=wd*2)=>{const d=closed(soft([...q,q[0]]));T.line(d,edge,INK);T.fill(d,col);T.inside(d,()=>T.stain(-400,-200,2200,2400,.8));return d;},fl=22*Math.sin(t*17);
    const wa=P([-96,-20,-20]).slice(0,2),wb=P([96,-20,-20]).slice(0,2);
    sk([wa,hem(kl,-96,30),hem(kl,-130+fl,200),hem(kl,-50,176),hem(kl,34,214),P([-6,150,10]).slice(0,2),hem(kr,-40,210),hem(kr,44,180),hem(kr,130+fl,206),hem(kr,96,30),wb],ROBE);
    const co=sk([wa,hem(kl,-84,20),hem(kl,-104+fl,140),hem(kl,-28,112),hem(kl,40,146),P([-4,70,-10]).slice(0,2),hem(kr,-46,146),hem(kr,30,116),hem(kr,106+fl,142),hem(kr,84,20),wb],CLOAK);
    T.inside(co,()=>{for(const [a,k,o] of [[-60,kl,-60],[-34,kl,-6],[-14,kl,34],[16,kr,-36],[36,kr,6],[62,kr,58]]) T.ink([P([a,0,-20]).slice(0,2),hem(k,o*.8,-20),hem(k,o,120)],wd*1.2,INK,{dry:.4});});
    // Chest, leaning into it
    const sh=.92,body=sk([wa,P([-104,-130,-40]).slice(0,2),P([K.ch[0]-128*sh,K.ch[1]+20,K.ch[2]]).slice(0,2),P([K.ch[0]-70,K.ch[1]-34,K.ch[2]]).slice(0,2),P([K.ch[0]+70,K.ch[1]-34,K.ch[2]]).slice(0,2),P([K.ch[0]+128*sh,K.ch[1]+20,K.ch[2]]).slice(0,2),P([104,-130,-40]).slice(0,2),wb],CLOAK);
    T.inside(body,()=>{for(const [a,e] of [[-84,-50],[-40,-26],[46,24],[88,54]]) T.ink([P([K.ch[0]+a,K.ch[1]+20,K.ch[2]]).slice(0,2),P([a*.9,-150,-40]).slice(0,2),P([e,-24,-20]).slice(0,2)],wd*1.3,INK,{dry:.4});});
    {const q=[[-98,-22],[-40,-8],[4,-4],[50,-8],[98,-22]].map(([x,y])=>P([x,y,-26]).slice(0,2));T.ink(q,wd*4.4,'#2f2119',{dry:0});T.ink(q,wd*1.5,'#b7b9b2',{dry:.1});const z=P([4,-5,-30],15);T.line(disc(z[0],z[1],z[2]),wd,INK);T.fill(disc(z[0],z[1],z[2]),'#b7b9b2');}
    // Arms and sword go behind the head while they are drawn back, and in front once they come over
    const G=K.g,arms=()=>{const dir=[Math.cos(K.sa),Math.sin(K.sa)],g0=P(G,1),sw=g0[2];
      const A=[0,1].map(j=>{const S=[K.ch[0]+(j?-108:108),K.ch[1]+22,K.ch[2]],h=j?[G[0]-dir[0]*54,G[1]-dir[1]*54,G[2]+6]:G,q=P(h,1),side=j?-1:1,z=q[2]*.5,heel=[q[0]-dir[1]*96*z*side,q[1]+dir[0]*96*z*side],e=P([(S[0]+h[0])/2+(j?-84-70*clamp(at_-3):mix(58,96,clamp(at_-2))),(S[1]+h[1])/2+70+(j?0:66*(1-clamp(at_-2)))+(j?45:20)*clamp(at_-3),(S[2]+h[2])/2+10],46);return {S:P(S,52),q,z,heel,e,col:j?'#5d6367':CLOAK};});
      // The sleeve comes last and closes over the heel of the hand, so no wrist ends in the air
      for(const j of [1,0]){const {S,z,heel,e}=A[j],R=66*z,l=Math.hypot(heel[0]-e[0],heel[1]-e[1])||1,u=[(heel[0]-e[0])/l,(heel[1]-e[1])/l],m=[-u[1],u[0]],neck=P([K.ch[0]+(j?-1:1)*40,K.ch[1]+4,K.ch[2]],44);
        // One sleeve from collar to elbow to cuff. It grows out of the chest: no edge at the shoulder
        const q=[[S[0],S[1],S[2]],[mix(S[0],e[0],.5)+(j?-10:10)*s0,mix(S[1],e[1],.5),e[2]*1.08],[e[0],e[1],e[2]*1.04],[mix(e[0],heel[0],.5),mix(e[1],heel[1],.5),mix(e[2],R,.5)],[heel[0],heel[1],R]],d=bough(supple(q)),el=disc(e[0],e[1],e[2]*1.03),sh=disc(S[0],S[1],S[2]);
        for(const g of [d,el,sh]) T.line(g,wd*2,INK);for(const g of [d,el,sh]) T.fill(g,CLOAK);T.fill(bough([[...neck.slice(0,2),neck[2]*.8],[mix(neck[0],S[0],.6),mix(neck[1],S[1],.6)+4*s0,S[2]*.92],[mix(S[0],e[0],.22),mix(S[1],e[1],.22),S[2]*.94]]),CLOAK);
        T.ink([[mix(neck[0],S[0],.9),S[1]-S[2]*.1],[mix(S[0],e[0],.3)-(j?-1:1)*S[2]*.5,mix(S[1],e[1],.3)],[mix(S[0],e[0],.62)-(j?-1:1)*S[2]*.45,mix(S[1],e[1],.62)]],wd*1.4,INK,{dry:.35});T.ink([[e[0]-(j?-1:1)*e[2]*.9,e[1]-e[2]*.4],[e[0]-(j?-1:1)*e[2]*.2,e[1]-e[2]*.1],[e[0]+(j?-1:1)*e[2]*.3,e[1]+e[2]*.3]],wd*1.3,INK,{dry:.3});
        T.ink([[heel[0]+m[0]*R*1.06,heel[1]+m[1]*R*1.06],[heel[0]+u[0]*R*.22,heel[1]+u[1]*R*.22],[heel[0]-m[0]*R*1.06,heel[1]-m[1]*R*1.06]],wd*2,INK,{dry:.05});for(const [o,f,g] of [[-.4,.35,.8],[.3,.4,.85]]) T.ink([[mix(e[0],heel[0],f)+m[0]*R*o,mix(e[1],heel[1],f)+m[1]*R*o],[mix(e[0],heel[0],(f+g)/2)+m[0]*R*(o+.2),mix(e[1],heel[1],(f+g)/2)+m[1]*R*(o+.2)],[mix(e[0],heel[0],g)+m[0]*R*o*.8,mix(e[1],heel[1],g)+m[1]*R*o*.8]],wd*1.1,INK,{dry:.5,k:j});}
      c.save();c.translate(g0[0],g0[1]);c.rotate(K.sa);glamdring(c,0,0,0,{len:640,s:sw,w0:1.12,w1:mix(.7,1,clamp(at_-3)),shine:.7+.5*near,nib:1.1/Math.max(.55,sw)});c.restore();
      for(const j of [1,0]){const {q,z}=A[j];gripping(c,q[0],q[1],{s:z,a:K.sa+Math.PI/2,flip:j?-1:1,tight:1,nib:clamp(1.1/z,.75,2.4),seed:j*3,wrist:false});}};
    const hd=P(K.hd,1),face=()=>facing(c,{x:hd[0],y:hd[1],s:hd[2]*1.18,a:.06*Math.sin(at_*2)-.05,t,open,wind:.8+.25*K.l,nib:clamp(1.15/hd[2]*.9,.75,2)});
    if(at_<3.3){arms();face();}else{face();arms();}
}

/** On his back with arms and legs flung out, seen from straight above: falling away from us, or lying in the snow. About 1000 high, middle at 0,0.
 * flail 0-1 lets the limbs beat the air; still 1 lets the cloth lie; limp 1 drops the arms, straightens the legs and rolls the head; shut closes his eyes. The sword stays in his right hand unless held is false. */
export function sprawled(c,{x=0,y=0,s=1,a=0,t=0,flail=0,still=0,limp=0,open=.6,shut=0,held=true,shine=.6,nib=1}={}) {
  const F=figure(c,(u,v)=>[u,v],nib),{line,fill,ink,inside}=F,w=(i,k)=>k*(1-still)*Math.sin(t*11+i*1.9),f=(i,k)=>k*flail*Math.sin(t*8+i*2.3),l2=(p,q)=>[mix(p[0],q[0],limp),mix(p[1],q[1],limp)];c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  const part=(q,col,wd=6)=>{const d=closed(soft([...q,q[0]]));line(d,wd*2,INK);fill(d,col);return d;};
  // Cloak spread under him, torn and never even
  const cloak=part([[-70,-270],[-190+w(1,14),-210],[-292+w(2,26),-60],[-236+w(3,12),10],[-330+w(4,30),150],[-232+w(5,14),190],[-262+w(6,30),352],[-140,300],[-70+w(7,20),420],[20,330],[126+w(8,24),436],[164,290],[290+w(9,28),318],[238,170],[352+w(10,30),70],[232,-20],[262+w(11,24),-150],[80,-270]],'#4d5357');
  inside(cloak,()=>{for(const [q,b] of [[[[-90,-180],[-170,-60],[-262,120]],7],[[[-80,40],[-150,170],[-210,300]],6],[[[-20,120],[-40,260],[-60,380]],5],[[[70,120],[110,260],[120,400]],7],[[[110,0],[190,120],[260,280]],5],[[[100,-160],[190,-60],[310,50]],7]]) ink(q,b,INK,{dry:.5});});
  // Legs: one bent, one flung out
  const K1=l2([-96+f(1,20),170+f(2,16)],[-78,190]),A1=l2([-176+f(3,40),330+f(4,26)],[-120,372]),K2=l2([128+f(5,22),140+f(6,18)],[124,164]),A2=l2([84+f(7,46),338+f(8,20)],[118,340]);
  for(const [h,k,e,o] of [[[-44,20],K1,A1,.45],[[46,20],K2,A2,-.15]]){F.limbs([[[...h,52],[mix(h[0],k[0],.5),mix(h[1],k[1],.5),50],[...k,41],[mix(k[0],e[0],.5),mix(k[1],e[1],.5),35],[...e,27]]],'#4a4744',5);
    const an=Math.atan2(e[1]-k[1],e[0]-k[0])-Math.PI/2+o*.4,Z=(u,v)=>[e[0]+u*Math.cos(an)-v*Math.sin(an),e[1]+u*Math.sin(an)+v*Math.cos(an)],bt=part([Z(-32,-74),Z(-29,-20),Z(-35,18),Z(-26,62),Z(4,78),Z(30,58),Z(33,14),Z(28,-20),Z(33,-72),Z(0,-80)],'#29262a',5);inside(bt,()=>{ink([Z(-36,20),Z(0,32),Z(36,18)],4,'#5c565a',{dry:.2});});ink([Z(-34,-54),Z(0,-46),Z(34,-54)],4,'#5c565a',{dry:.2});}
  // Robe and coat, parted by the knees
  const hem=[[K1[0]-66,K1[1]+34],[K1[0]-10,K1[1]+78+w(2,10)],[K1[0]+48,K1[1]+48],[-4,96],[K2[0]-50,K2[1]+44],[K2[0]+4,K2[1]+80+w(4,10)],[K2[0]+66,K2[1]+36]];part([[-76,-30],...hem,[78,-30]],ROBE,5);
  const coat=part([[-78,-34],...hem.map(([u,v],i)=>[u*.94,v-(i===3?20:38)]),[80,-34]],CLOAK,5);inside(coat,()=>{for(const [u,v] of [[-60,-50],[-38,-20],[34,30],[58,60]]) ink([[u,-10],[u*1.2+v*.2,60],[u*1.5+v*.5,150]],7,INK,{dry:.5});});
  // Arms: sleeve and hand grow from the shoulder in one piece
  const E1=l2([-206+f(9,16),-262+f(10,30)],[-196,-96]),H1=l2([-306+f(11,34),-356+f(12,44)],[-250,46]),E2=l2([202+f(13,14),-214+f(14,26)],[214,-128]),H2=l2([322+f(15,26),-304+f(16,36)],[352,-60]),ang=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]),h2=ang(E2,H2);
  const sa=h2-.95;if(held){c.save();c.translate(H2[0]+16*Math.cos(h2),H2[1]+16*Math.sin(h2));c.rotate(sa);glamdring(c,0,0,0,{len:560,shine,nib});c.restore();}
  hand(F,H1[0],H1[1],ang(E1,H1),still>.5?'rest':'palm',{skin:SKIN,s:2.1,up:-1});if(!held) hand(F,H2[0],H2[1],h2,'rest',{skin:SKIN,s:2.1,up:1});
  const chest=part([[-78,-24],[-88,-130],[-112,-214],[-66,-262],[0,-272],[66,-262],[112,-214],[88,-130],[80,-24],[0,-14]],CLOAK,5);
  for(const [q0,e,h] of [[[-92,-214],E1,H1],[[92,-212],E2,H2]]){const d=bough(soft([[...q0,48],[mix(q0[0],e[0],.5),mix(q0[1],e[1],.5),47],[...e,41],[mix(e[0],h[0],.55),mix(e[1],h[1],.55),42],[mix(e[0],h[0],.95),mix(e[1],h[1],.95),46]])),el=disc(...e,41);for(const g of [d,el]) line(g,10,INK);for(const g of [d,el]) fill(g,CLOAK);
    fill(bough([[q0[0]*.42,-206,44],[q0[0]*.9,q0[1]+2,46],[mix(q0[0],e[0],.3),mix(q0[1],e[1],.3),45]]),CLOAK);const v=ang(e,h),n=[-Math.sin(v),Math.cos(v)],P=(k,o)=>[mix(e[0],h[0],k)+n[0]*o,mix(e[1],h[1],k)+n[1]*o];ink([P(.96,-46),P(.88,0),P(.96,46)],9,INK,{dry:.1});for(const [o,k] of [[-16,.2],[14,.36]]) ink([P(k-.5,o),P(k,o*1.2),P(k+.4,o*.8)],5,INK,{dry:.5});}
  inside(chest,()=>{for(const [u,v] of [[-58,-34],[-22,-12],[30,18],[62,40]]) ink([[u,-196],[u*.95,-110],[v,-34]],6,INK,{dry:.45});});
  {const q=[[-80,-28],[-34,-16],[6,-13],[42,-17],[82,-28]];ink(q,18,'#2f2119',{dry:0});ink(q,6,'#b7b9b2',{dry:.1});line(disc(4,-13,16),6,INK);fill(disc(4,-13,16),'#b7b9b2');}
  if(held){const q=[H2[0]+16*Math.cos(h2),H2[1]+16*Math.sin(h2)];gripping(c,...q,{s:.46,a:sa+Math.PI/2,flip:Math.cos(sa+Math.PI/2-h2)>0?-1:1,tight:1,nib:1.4*nib,wrist:false});}
  facing(c,{x:4-34*limp,y:-356+10*limp,s:1.12,a:.1+f(3,.1)-.62*limp,t:still?0:t,open,wind:mix(1,.8,still),nib,shut});c.restore();
}
/** Sauron's Black Hand, open: palm towards us, reaching right, with a stump where the Ring was. loose 0-1 takes it from relaxed to stretched open; the iron cuff leaves left; wide 0 keeps the sleeve as slim as a forearm, for a bent arm; arm:false leaves the sleeve to whoever draws the body. */
export function blackHand(c,x,y,{s=1,a=0,flip=1,loose=1,nib=1,skin='#54444a',len=620,wide=1,arm:sleeved=true}={}) {
  gripping(c,x,y,{s,a,flip:-flip,loose:.72+.28*loose,nib,skin,nail:'#171114',lost:true});const T=tools(c,nib),E='#a5472c';c.save();c.translate(x,y);c.rotate(a);c.scale(-s*flip,s);
  if(sleeved){const arm=closed([[118,-34],[190,-66],[len,mix(-50,-120,wide)],[len,mix(96,230,wide)],[196,118],[126,86],[112,28]]);T.line(arm,12,'#0d0b0e');T.fill(arm,'#2b272d');T.inside(arm,()=>{T.stain(60,-200,800,800,.8);for(let i=0;i<4;i++){const X=230+i*96;T.ink([[X-16,-90-i*12],[X+16,20],[X-10,140+i*20]],10,'#0d0b0e',{dry:.1,k:i});T.ink([[X-4,-84-i*12],[X+27,20],[X+2,136+i*20]],3.4,E,{dry:.3,k:i});}});}
  for(const [X,w,k] of [[150,1,0],[112,.82,1]]){const p=closed(soft([[X-16,-62*w],[X+22,-78*w],[X+44,10],[X+40,104*w],[X-2,104*w],[X-22,30],[X-16,-62*w]]));T.line(p,11,'#0d0b0e');T.fill(p,k?'#443d47':'#38323a');T.ink([[X-6,-52*w],[X-10,26],[X+6,90*w]],3.6,E,{dry:.2,k});}
  for(const [X,Y] of [[176,-74],[222,-82]]){const z=closed([[X-16,Y+10],[X+18,Y+4],[X+30,Y-58]]);T.line(z,8,'#0d0b0e');T.fill(z,'#38323a');T.ink([[X-6,Y+2],[X+10,Y-22],[X+26,Y-48]],3,E,{dry:.3});}c.restore();
}
/** Him from behind in hat and grey robe, staff in his right hand, about 930 high with his heels at 0,0. arm 0-1 throws the left hand out; light 0-1 burns at the staff's head; rim colours the edges the fire catches. */
export function gandalfBack(c,{t=0,arm=1,nib=1,light=0,wind=1,rim=null}={}) {
  const T=tools(c,nib),{line,fill,ink,inside}=T,w=(i,k=8)=>k*wind*Math.sin(t*6+i*1.4),limb=(q,col)=>{const b=bough(soft(q));line(b,10,INK);fill(b,col);inside(b,()=>{T.stain(-400,-900,900,900,.8);const p=soft(q);for(let i=1;i<6;i++){const [x,y,r]=p[Math.floor(i/6*p.length)];ink([[x-r*.7,y-r*.5],[x,y],[x+r*.5,y+r*.8]],4,i%2?'#4c5256':'#9aa1a2',{dry:.4,k:i});}});};
  const staff=soft([[214,20,8],[206,-240,9],[212,-520,9],[202,-800,11]]);line(bough(staff),9,INK);fill(bough(staff),'#6d5038');const knob=closed(soft([[196,-790],[170,-840],[186,-890],[222,-894],[240,-850],[222,-800],[196,-790]]));line(knob,9,INK);fill(knob,'#7d5d40');ink([[190,-850],[210,-872],[226,-846],[206,-830]],5,'#3e2c20',{dry:0});
  if(light>0){const G=c.createRadialGradient(206,-852,0,206,-852,360);G.addColorStop(0,`rgba(255,255,255,${.95*light})`);G.addColorStop(.25,`rgba(226,240,255,${.7*light})`);G.addColorStop(1,'rgba(200,226,255,0)');c.fillStyle=G;c.fillRect(-160,-1220,740,740);}
  for(const [x,k] of [[-62,1],[58,-1]]){const b=closed(soft([[x-34,-40],[x-38,-6],[x-26*k,14],[x+34,12],[x+38,-10],[x+30,-44],[x-34,-40]]));line(b,8,INK);fill(b,'#33291f');}
  // Both arms reach away from us, so the hands come first and the sleeves lie over their wrists
  const lx=mix(-150,-262,arm),ly=mix(-330,-548,arm);gripping(c,lx-14,ly-44,{s:.52,a:1.15,flip:1,loose:.9,back:true,nib,wrist:false});limb([[-60,-520,50],[mix(-120,-164,arm),mix(-420,-486,arm),56],[lx,ly,50]],'#5d6266');
  limb([[60,-520,50],[140,-492,54],[198,-566,48]],'#5d6266');gripping(c,207,-612,{s:.56,a:1.57,flip:1,tight:1,back:true,nib,wrist:false});
  const cloak=closed(soft([[-60,-566],[-116,-500],[-150,-330],[-196+w(1),-90],[-232+w(2,14),-6],[-150+w(3),-26],[-64,-4],[40+w(4),-24],[120+w(5),-2],[204+w(6,14),-16],[178+w(7),-120],[144,-330],[112,-500],[58,-566],[0,-582],[-60,-566]]));line(cloak,11,INK);fill(cloak,'#5d6266');
  inside(cloak,()=>{T.stain(-300,-620,620,660,1);for(let i=0;i<13;i++){const x=-66+i*11;ink([[x*.8,-540],[x*1.5+w(i,3),-280],[x*2.6+w(i,8),-6]],6+9*rnd(i),i%3?'#33393e':'#868d8f',{dry:.45,k:i});}ink([[-46,-540],[-90,-440],[-106,-330]],9,'#33393e',{dry:.2});ink([[46,-540],[92,-440],[104,-330]],9,'#33393e',{dry:.2});if(rim) for(const m of [-1,1]) ink([[m*70,-560],[m*132,-400],[m*150,-300],[m*206,-20]],13,rim,{dry:.25});});
  // Hair: a ragged strip between hat and hood; the hood hangs in a soft point between his shoulders
  const hair=closed(soft([[-60,-668],[-72+w(7,4),-610],[-58,-566],[0,-556],[60+w(8,4),-568],[70,-612],[62,-668],[-60,-668]]));line(hair,8,INK);fill(hair,'#a9a9a2');inside(hair,()=>{for(let i=0;i<11;i++) ink([[-52+i*10,-660],[-58+i*11.5,-610],[-54+i*11,-560]],5,i%2?'#6f716e':'#d6d5cb',{dry:.3,k:i});});
  const hood=closed(soft([[-88,-590],[-40,-572],[0,-568],[44,-574],[90,-592],[98,-540],[62,-478],[22,-430],[6,-398],[-14,-432],[-58,-482],[-98,-540],[-88,-590]]));line(hood,10,INK);fill(hood,'#6b7175');inside(hood,()=>{T.stain(-200,-620,400,300,.9);ink([[-70,-566],[-30,-500],[2,-420]],7,'#33393e',{dry:.3});ink([[74,-566],[34,-500],[8,-424]],7,'#33393e',{dry:.3});ink([[-50,-580],[0,-552],[54,-582]],6,'#9aa1a2',{dry:.4});});
  const brim=closed(soft([[-150,-640],[-96,-682],[0,-694],[92,-684],[146,-650],[84,-628],[-4,-618],[-92,-622],[-150,-640]])),cone=closed(soft([[-84,-668],[-58,-770],[-34,-880],[10,-960],[62,-984],[40,-930],[34,-860],[56,-770],[80,-668],[0,-650],[-84,-668]]));
  line(brim,10,INK);fill(brim,'#2c4560');line(cone,10,INK);fill(cone,'#34506e');inside(cone,()=>{T.stain(-200,-1000,400,400,.9);for(const q of [[[-50,-690],[-26,-800],[4,-900]],[[40,-690],[20,-790],[26,-880]],[[-20,-860],[6,-846],[30,-862]]]) ink(q,5,'#1f3247',{dry:.3});ink([[-80,-678],[0,-662],[78,-680]],9,'#1f3247',{dry:.1});});
}
