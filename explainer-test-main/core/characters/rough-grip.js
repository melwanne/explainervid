/* Sam or Frodo with a sword held in both fists, close up and from straight above. The figure in rough-cast.js draws its hands small;
 * these replace them, so that there is one sword, and fingers on it, however near the picture is. */
import {at,tools,noise,rnd,INK,closed,soft,supple,bough,gripping} from '../runtime/rough-scene.js';
import {elbow,drawHobbitBlade} from './rough-cast.js';

/** Where the near fist and the sword's point really come to, on the page, for a hobbit's pose drawn at x,y and scale s. An arm that
 * can't reach stops short, so aim with this and never with near.x, near.y. flip -1 when he faces left. */
export function swordReach({lean=0,drop=0,near},x,y,s,flip=1) {const co=Math.cos(lean),si=Math.sin(lean),R=(u,v)=>[u*1.15*co-(v+218)*si,u*1.15*si+(v+218)*co-218+drop],{end}=elbow(R(2,-392),R(near.x,near.y),88,82),f=[end[0]+20*Math.cos(near.a+lean),end[1]+20*Math.sin(near.a+lean)],b=near.blade+lean,P=([u,v])=>[x+u*s*flip,y+v*s];return {fist:P(f),tip:P([f[0]+164*Math.cos(b),f[1]+164*Math.sin(b)])};}
/** The sword and both fists on it, for a pose with near.both true and near.hand 'none' (the figure then draws neither). Call it in
 * every frame: over a panel's border it goes after the panel, but while that panel still slides in, inside it. tight 0-1. */
export function closeGrip(c,pose,x,y,s,{flip=1,tight=1,nib=.75,sting=true,skin='#dcae82',far='#cda078',nail='#efd0ae'}={}) {
  const b=pose.near.blade+(pose.lean??0),a=flip<0?Math.PI-b:b,[fx,fy]=swordReach(pose,x,y,s,flip).fist,P=d=>[fx-Math.cos(a)*d*s,fy-Math.sin(a)*d*s];
  at(c,fx,fy,s,()=>drawHobbitBlade(tools(c,.65),0,0,a,{sting,s:1.08,hilt:34}));
  gripping(c,...P(33),{s:.2*s,a:a+Math.PI/2+.08,flip:-flip,tight,nib,seed:4,wrist:false,skin:far,nail});gripping(c,...P(2),{s:.21*s,a:a+Math.PI/2-.04,flip:-flip,tight,nib,wrist:false,skin,nail});
}
/** Sam from straight above, on one knee, both fists on Sting and its point coming at us. About 550 tall at s 1, its middle at x,y. */
export function hobbitAbove(c,x,y,s) {at(c,x,y,s,()=>{const T=tools(c),part=(q,w,col)=>{const d=bough(soft(q));T.line(d,w,INK);T.fill(d,col);};
  const toes=(X,Y,dir,big)=>{for(let i=0;i<5;i++){const d=new Path2D();d.arc(X-14+7*i,Y+dir*(8-[2,0,0,2,5][big?4-i:i]),[6.4,5.4,5,4.6,4][big?4-i:i],0,7);T.line(d,5,INK);T.fill(d,'#cda078');}};
  // One knee down, its shin trailing and the sole up; the other knee forward with the foot flat under it
  part([[-36,44,24],[-62,72,24],[-70,128,20],[-66,166,16]],8,'#3f402f');toes(-60,214,1,true);part([[-66,164,12],[-64,188,13],[-60,212,15]],7,'#cda078');T.ink([[-70,204],[-61,208],[-51,204]],2.6,'#8a5a48',{dry:.3});
  toes(124,-66,-1,false);part([[118,-20,15],[121,-44,16],[124,-64,16]],7,'#cda078');part([[36,46,26],[88,22,30],[116,-22,26]],8,'#58553f');T.ink([[84,6],[104,0],[114,-14]],4,INK,{dry:.4});
  // The coat, turned a little, and both arms reaching to the handle, the near elbow wider
  part([[-98,14,8],[-80,28,29],[-36,40,52],[30,24,52],[70,2,31],[90,-14,8]],10,'#7a5636');T.ink([[-66,24],[-30,52],[-24,88]],6,INK,{dry:.5});T.ink([[46,10],[34,40],[42,72]],6,INK,{dry:.5});T.ink([[2,60],[8,78],[4,90]],5,'#4f3520',{dry:.4});
  part([[-30,30,16],[-74,16,26],[-104,-10,26],[-104,-46,23],[-70,-78,20],[-36,-98,18]],8,'#7a5636');part([[40,14,16],[70,-4,25],[92,-34,24],[82,-68,21],[52,-90,19],[26,-104,17]],8,'#7a5636');T.ink([[-122,-14],[-108,-26],[-94,-30]],4,INK,{dry:.4});T.ink([[108,-42],[94,-48],[82,-46]],4,INK,{dry:.4});
  // The head, tipped to one side: an ear, then curls of every size, no two alike
  c.save();c.translate(-10,4);c.rotate(-.34);{const e=new Path2D();e.ellipse(70,-6,15,22,.3,0,7);T.line(e,7,INK);T.fill(e,'#dcae82');T.ink([[70,-18],[77,-6],[71,6]],3.4,'#a8644c',{dry:.2});}
  const curls=[[-50,-8,25],[-34,-42,29],[4,-58,24],[36,-42,30],[56,-12,20],[46,22,28],[12,44,23],[-20,36,29],[-52,20,21],[-12,-20,31],[24,-6,27],[-14,12,22]];
  const lump=([u,v,r],g)=>{const q=[];for(let j=0;j<9;j++){const e=j/9*6.283+rnd(u+3);q.push([u+Math.cos(e)*r*g*(1+.24*noise(j*1.7,u)),v+Math.sin(e)*r*g*(1+.24*noise(j*1.7,v+5))]);}return closed(supple([...q,q[0]]));};
  for(const k of curls) T.line(lump(k,1.06),7,INK);for(const k of curls) T.fill(lump(k,1.06),'#9a6c37');
  curls.forEach(([u,v,r],i)=>{const a0=6.283*rnd(i*3+1),w=i%2?1:-1,n=4+i%3;T.ink(Array.from({length:n},(_,j)=>{const z=a0+w*j*.85,q=r*(.86-.13*j);return [u+Math.cos(z)*q,v+Math.sin(z)*q];}),i%3?4.6:5.4,i%3===1?'#cfa566':'#4a2f17',{dry:.1});});c.restore();
  // The blade, foreshortened: broad at the point because it is nearest
  const b=closed([[-20,-116],[-24,-190],[-34,-282],[-8,-340],[22,-280],[8,-188],[2,-116]]);c.save();c.shadowColor='#7fc4f0';c.shadowBlur=50;T.fill(b,'#a8dcf6');c.restore();T.line(b,8,INK);T.fill(b,'#d6f1fc');T.ink([[-9,-130],[-8,-220],[-8,-318]],4,'#4a86ae',{dry:0});part([[-46,-142,7],[-10,-149,9],[28,-142,7]],6,'#a08a4c');
  // Two fists one behind the other on the handle: four knuckled fingers and a thumb on each
  const fist=(x,y,a,f,col)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(f,1);part([[-31,9,13],[0,12,18],[29,9,13]],7,col);for(let i=0;i<4;i++){const e=new Path2D();e.ellipse(-24+15.5*i,-5+[3,0,0,4][i],8.6,[14,16,15.5,13][i],.06*(i-1.5),0,7);T.line(e,5,INK);T.fill(e,col);}for(let i=0;i<4;i++) T.ink([[-28+15.5*i,-7+[3,0,0,4][i]],[-24+15.5*i,-10+[3,0,0,4][i]],[-20+15.5*i,-7+[3,0,0,4][i]]],2.6,'#8a5a48',{dry:.2});part([[33,10,9],[18,15,9],[2,13,7]],5,col);c.restore();};
  fist(6,-92,.12,-1,'#cda078');fist(-12,-119,-.1,1,'#dcae82');});}
