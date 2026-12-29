/* Morgoth in the "rough brush" style, as he was after the darkening of Valinor (The Silmarillion, "Of the Flight of the Noldor"):
 * a tall dark lord, still with a face, his right hand burned black by the three Silmarils in it. The iron crown came later;
 * the small dark one here is ours, and crown:false takes it off. */
import {noise,closed,tools,bough,supple,mix,clamp} from '../runtime/rough-brush.js';
import {noteFace} from '../runtime/figure-log.js';
import {gripping} from './rough-gandalf.js';
const soft=q=>supple(supple(q)),K='#0b090d',RIM='#8fa3d8',el=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
const shine=(c,x,y,r,col,a)=>{if(a<=0) return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();};
/** The three jewels, white-hot, about 110 wide round x,y. */
export function silmarils(c,x,y,s=1,{t=0,nib=1,bright=1}={}) {const T=tools(c,nib),f=1+.06*Math.sin(t*7)+.05*noise(t*9,3);shine(c,x,y,230*s*f,'rgba(214,236,255,.95)',.75*bright);
  for(const [u,v,r,a] of [[-30,14,27,.2],[30,10,26,-.25],[0,-24,31,.05]]){const q=[[0,-1],[.72,-.42],[.78,.35],[0,1],[-.78,.35],[-.72,-.42]].map(([p,o])=>[x+(u+(p*Math.cos(a)-o*Math.sin(a))*r)*s,y+(v+(p*Math.sin(a)+o*Math.cos(a))*r)*s]),d=closed(q);T.line(d,7*s,K);T.fill(d,'#ffffff');T.ink([q[5],[x+(u+2)*s,y+(v-3)*s],q[2]],3*s,'#9cc4ea',{dry:.2});T.ink([q[0],[x+(u+2)*s,y+(v-3)*s],q[3]],2.4*s,'#c3def5',{dry:.2});}}
/** His face from the front, 0,0 between the eyes, about 150 wide and 560 high with hair and crown. fear 0-1 lifts the brows and bares the
 * whites of his eyes; scream 0-1 drops the jaw; look -1 to 1 turns the eyes; lit 0-1 is white light from below, from the jewels. */
export function morgothFace(c,{x=0,y=0,s=1,a=0,t=0,nib=1,fear=0,scream=0,look=0,crown=true,lit=0,wind=0}={}) {
  const T=tools(c,nib),{fill,line,ink,inside}=T,J=92*scream,f=clamp(Math.max(fear,scream)),blow=(k,v)=>wind*(60+k*26)*v+4*Math.sin(t*1.8+k)*v;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  const done=noteFace(c,'Morgoth',[-66,-60,132,190+J],[[x,y],[s,a*100],[fear*20,scream*30]]);
  // Hair behind
  const back=closed(soft([[-34,-146],[-98,-116],[-126,0],[-138+blow(1,.5),170],[-190+blow(2,1),350],[-120+blow(3,1),326],[-84,250],[0,220],[84,250],[122+blow(4,1),330],[186+blow(5,1),344],[136+blow(6,.5),170],[126,0],[98,-116],[34,-146],[-34,-146]]));line(back,11,K);fill(back,'#0f0c14');inside(back,()=>{for(const m of [-1,1]) for(let i=0;i<5;i++) ink([[m*(66+i*12),-100],[m*(92+i*9),90],[m*(94+i*20)+blow(i,1),320]],5,i%2?'#39334f':'#28233a',{dry:.4,k:i});});
  const neck=closed([[-44,110],[-52,230],[52,230],[44,110]]);line(neck,9,K);fill(neck,'#8b8ea2');
  const d=closed([[-70,-30],[-68,-92],[-34,-124],[0,-130],[34,-124],[68,-92],[70,-30],[68,58+J*.25],[53,122+J*.8],[24,156+J],[-22,157+J],[-52,122+J*.8],[-68,58+J*.25]]);line(d,11,K);fill(d,'#c9cbd6');
  inside(d,()=>{T.stain(-220,-220,440,560,.4);
    // Shadow down one side, in the hollow cheeks and under the brow
    fill(closed([[22,-140],[90,-120],[90,180+J],[14,180+J],[34,120+J*.6],[52,40],[40,-20],[46,-70]]),'#9a9db2');for(const m of [-1,1]) fill(closed([[m*72,34],[m*46,52],[m*34,96+J*.4],[m*50,128+J*.7],[m*74,100+J*.4]]),m<0?'#a5a8bb':'#7b7e95');
    fill(closed(soft([[-72,-34],[-40,-34-16*f],[-8,-10],[0,-4],[8,-10],[40,-34-16*f],[72,-34],[66,12],[36,24],[10,8],[-10,8],[-36,24],[-66,12],[-72,-34]])),'#59586f');
    if(lit>0){const g=c.createLinearGradient(0,170+J,0,-20);g.addColorStop(0,`rgba(232,245,255,${.75*lit})`);g.addColorStop(1,'rgba(232,245,255,0)');c.fillStyle=g;c.fillRect(-90,-20,180,210+J);}
    // Nose, and the lines from it to the mouth
    ink([[7,-14],[10,30],[17,52],[2,60],[-12,53]],6,'#3d3b50',{dry:0});ink([[-9,-10],[-7,20]].concat([[-9,44]]),3,'#7b7e95',{dry:.3});for(const m of [-1,1]) ink([[m*20,54],[m*36,80+J*.2],[m*44,112+J*.6]],5,'#5f6078',{dry:.2});
    for(let i=0;i<Math.round(3*(1-f*.3));i++) for(const m of [-1,1]) ink([[m*4,-52-i*17],[m*22,-56-i*17+8*f],[m*46,-50-i*17]],3,'#8c8fa5',{dry:.5,k:i});});
  // Eyes: calm they are blank white fire; afraid, the whites show and small irises shrink
  for(const m of [-1,1]){const h=1+.95*f,q=[[m*12,2],[m*26,-10*h],[m*46,-13*h],[m*62,-5],[m*48,7*h],[m*26,9*h],[m*12,2]],e=closed(soft(q));shine(c,m*37,-1,66,'rgba(190,222,255,.95)',.9*(1-.75*f));line(e,8,K);fill(e,'#f2f8ff');inside(e,()=>{if(f>.15){const X=m*37+look*10+1.4*Math.sin(t*41)*scream,r=17-6*f;c.globalAlpha=clamp((f-.15)/.3);fill(el(X,-2,r,r*1.08),'#5f86c4');line(el(X,-2,r,r*1.08),3,K);fill(el(X,-2,r*.42),K);fill(el(X-4,-6,2.6),'#ffffff');}});ink(q.slice(0,4),7,K,{dry:0});
    // Brows: hard down in the middle, or thrown up there by fear
    const b=[[m*6,mix(-10,-52,f)],[m*32,mix(-33,-52,f)],[m*56,mix(-50,-42,f)],[m*74,mix(-46,-26,f)]];ink(b,17,K,{dry:0});ink(b.map(([u,v])=>[u,v+3]),8,'#171320',{dry:0,k:1});}
  if(scream>.04){const w=30+8*scream,m=closed(soft([[-w,92+J*.25],[-14,80-4*scream],[14,80-4*scream],[w,92+J*.25],[w-5,104+J*.75],[13,116+J*.95],[-13,116+J*.95],[-w+5,104+J*.75],[-w,92+J*.25]]));line(m,9,K);fill(m,'#1c0a12');inside(m,()=>{fill(el(0,120+J*.92,24,8+26*scream),'#6d2636');for(let i=0;i<6;i++){const u=-25+i*10,z=closed([[u-5,70],[u+5,70],[u+4,88+J*.05+4*(i%2)],[u-4,88+J*.05+4*(i%2)]]);line(z,2.6,K);fill(z,'#dcdce2');const o=closed([[u-4,130+J],[u+4,130+J],[u+3,110+J*.86],[u-3,110+J*.86]]);line(o,2.6,K);fill(o,'#b9bac6');}});}
  else {ink([[-34,103],[-14,92-3*fear],[14,92-3*fear],[34,105]],8,'#38303f',{dry:0});ink([[-14,122],[0,127],[15,121]],4,'#6f7188',{dry:.2});}
  // The hair that falls in front, and the crown over it
  for(const m of [-1,1]){const l=bough(soft([[m*10,-134,12],[m*62,-116,22],[m*84,-10,17],[m*(80),130,15],[m*96+blow(m+2,.25),250,11],[m*88+blow(m+3,.45),350,2]]));line(l,8,K);fill(l,'#120e18');ink([[m*30,-130],[m*70,-96],[m*86,0],[m*82,130],[m*94+blow(m+2,.25),240]],5,'#4d4768',{dry:.35});}
  if(crown){const q=closed([[-80,-74],[-88,-112],[-70,-166],[-52,-122],[-40,-206],[-20,-130],[-2,-238],[19,-130],[42,-200],[52,-122],[72,-160],[88,-110],[80,-74],[42,-92],[0,-100],[-42,-92]]);line(q,10,K);fill(q,'#2f2a38');inside(q,()=>{T.stain(-120,-260,240,220,.8);ink([[-80,-86],[-40,-104],[0,-112],[42,-104],[80,-86]],6,RIM,{dry:.25});for(const [u,v] of [[-70,-150],[-41,-186],[-3,-214],[41,-182],[71,-146]]) ink([[u-3,v],[u-6,-120]].concat([[u-8,-106]]),4,RIM,{dry:.3});});}
  done();c.restore();
}
/** Him from the front, feet at 0,0 and about 1560 to the tips of the crown. raise 0-1 lifts the burned right hand with the jewels; ward 0-1
 * throws the left hand up to fend something off; cower 0-1 sinks him and pulls his head and cloak in;
 * scream throws him back, one hand high, and flings the cloak out on the jewels' side. wind blows hair and cloak, right or left. jewels:false empties the hand.
 * Before the theft use burned:false,jewels:false; offer 0-1 then swings that hand from his side out towards us, palm up. nod tips his head. claw crooks the raised hand in
 * terror; clutch pulls both fists to his chest, the jewels shut in them. */
export function morgoth(c,{t=0,nib=1,raise=.4,ward=0,cower=0,fear=0,scream=0,look=0,crown=true,jewels=true,burned=true,offer=0,nod=0,claw=0,clutch=0,wind=0}={}) {
  const T=tools(c,nib),{fill,line,ink,inside}=T,S=clamp(scream),gust=Math.abs(wind),w=(i,k=9)=>k*(1+2*gust)*Math.sin(t*1.7+i*1.4)+gust*40*(i%3),dn=150*cower,br=3*Math.sin(t*1.9),part=(q,col,n=13)=>{const d=closed(q);line(d,n,K);fill(d,col);return d;};
  c.save();c.transform(1,.055*S,.13*S+.03*ward*(1-S),1,0,0);
  // A cloak like torn wings, no two edges alike: spread for pride, drawn in for fear, folded back wherever a hand goes up
  const fold=(m,x,y)=>{const up=clamp((-y-380)/500),k=m>0?mix(mix(1,.8,cower),.5,ward):mix(mix(1,.56,clamp(cower*2.2)),1.34,S);return [mix(x,Math.max(120,x*k),up),y-(m<0?150*S*up*clamp(x/500):0)+(m>0?130*ward*up:0)];};
  const wing=(m,q,seams)=>{const d=part(q.map(([x,y],i)=>{const [X,Y]=fold(m,x,y);return [m*(X+(i>1&&i<q.length-1?w(i+m,6):0)),Y+dn*clamp(-y/1000)];}),'#15121b',15);inside(d,()=>{T.stain(-700,-1600,1400,1800,1);seams.forEach(([x0,y0,u,v],i)=>{const [x,y]=fold(m,x0,y0),Y=y+dn*.9,V=v+dn*clamp(-v/1000);ink([[m*x,Y],[m*mix(x,u,.42),mix(Y,V,.32)],[m*u,V]],14,i%2?'#2f2a42':'#3b3550',{dry:.3,k:i});ink([[m*(x-14),Y+20],[m*(mix(x,u,.42)-16),mix(Y,V,.36)],[m*(u-6),V]],6,K,{dry:.4,k:i+4});});});return d;};
  wing(-1,[[60,-1060],[190,-1190],[334,-1420],[352,-1180],[452,-1246],[436,-1010],[520,-1010],[452,-770],[508,-690],[412,-470],[470,-330],[372,-170],[420,50],[230,20],[40,50]],[[326,-1390,140,-900],[440,-1220,170,-740],[506,-1000,190,-520],[492,-680,200,-290],[456,-330,190,-60]]);
  wing(1,[[60,-1060],[176,-1210],[300,-1372],[338,-1196],[470,-1290],[446,-1040],[498,-1050],[470,-800],[540,-740],[430,-520],[448,-360],[384,-210],[446,40],[250,54],[40,50]],[[296,-1350,140,-880],[458,-1264,180,-720],[488,-1040,190,-540],[526,-730,196,-280],[440,-350,200,-40]]);
  for(const [m,q] of [[-1,[[196,-1180],[330,-1408],[346,-1196]]],[-1,[[440,-1000],[512,-1004],[458,-786]]],[1,[[336,-1204],[462,-1280],[446,-1060]]]]) ink(q.map(([x,y])=>{const [X,Y]=fold(m,x,y);return [m*X,Y+dn*clamp(-y/1000)];}),8,RIM,{dry:.35});
  // The robe, with ribs of pale steel
  const robe=part([[-60,-1100+dn+br],[-176,-1040+dn+br],[-146,-820+dn],[-104,-660+dn],[-168,-300],[-250+w(1),40],[-120,56],[10+w(2),40],[130,58],[256+w(3),36],[172,-300],[104,-660+dn],[146,-820+dn],[176,-1040+dn+br],[60,-1100+dn+br]],'#231e2c');inside(robe,()=>{T.stain(-600,-1300,1200,1500,1);for(let i=0;i<8;i++) ink([[-76+i*22,-630+dn],[-118+i*34,-300],[-190+i*54+w(i),40]],i%2?9:13,i%2?'#4a4262':K,{dry:.4,k:i});for(let i=0;i<4;i++) for(const m of [-1,1]){const v=-906+i*64+dn;ink([[m*4,v+4],[m*66,v-30],[m*136,v-84]],13,K,{dry:0,k:i});ink([[m*2,v],[m*62,v-34],[m*134,v-92]],8,'#a9b4d6',{dry:.3,k:i+m});}});
  const belt=part([[-112,-694+dn],[0,-662+dn],[112,-694+dn],[108,-640+dn],[0,-606+dn],[-108,-640+dn]],'#7d86a8',10);inside(belt,()=>{T.stain(-200,-800,400,300,1);ink([[-106,-676+dn],[0,-646+dn],[106,-676+dn]],4,'#cfd8ef',{dry:.3});});const bk=closed([[0,-690+dn],[34,-650+dn],[0,-596+dn],[-34,-650+dn]]);line(bk,9,K);fill(bk,'#2f2a38');ink([[-20,-650+dn],[0,-672+dn],[20,-650+dn]],4,RIM,{dry:.2});
  // An arm: one sleeve from shoulder to wrist, so no line cuts it at the elbow; then the hand
  const arm=(m,ex,ey,ang,len,hand)=>{const sx=m*168,sy=-1030+dn,hx=ex-m*-len*Math.cos(ang)*-1,hy=ey-len*Math.sin(ang),W=1-92/len,wx=mix(ex,hx,W),wy=mix(ey,hy,W),up=bough(soft([[sx,sy,58],[mix(sx,ex,.5)+m*16,mix(sy,ey,.5),56],[ex,ey,50]])),fore=bough(soft([[ex,ey,50],[mix(ex,wx,.5),mix(ey,wy,.5),52],[wx,wy,60]])),parts=[up,fore,el(ex,ey,51),el(sx,sy,59,56)];
    for(const q of parts) line(q,13,K);for(const q of parts) fill(q,'#2a2436');const cx=wx-ex,cy=wy-ey,l=Math.hypot(cx,cy)||1,nx=-cy/l,ny=cx/l;const sleeve=new Path2D();for(const q of parts) sleeve.addPath(new Path2D(q));inside(sleeve,()=>T.stain(-700,-1300,1400,1400,.9));inside(up,()=>{for(let i=0;i<4;i++){const u=.3+i*.17,X=mix(sx,ex,u)+m*10,Y=mix(sy,ey,u);ink([[X-46,Y-16],[X,Y+14],[X+48,Y-6]],6,i%2?'#4a4262':K,{dry:.3,k:i});}ink([[sx+m*44,sy-10],[mix(sx,ex,.5)+m*62,mix(sy,ey,.5)],[ex+m*42,ey]],7,RIM,{dry:.45});});
    ink([[ex-m*38,ey-30],[ex+m*6,ey+6],[ex+m*44,ey+30]],9,K,{dry:0});ink([[ex-m*30,ey+2],[ex+m*2,ey+26],[ex+m*30,ey+46]],6,K,{dry:.2});hand(hx,hy);const cuff=bough([[mix(ex,wx,.8),mix(ey,wy,.8),58],[wx+cx/l*8,wy+cy/l*8,68]]);line(cuff,12,K);fill(cuff,'#352e44');ink([[wx+nx*62,wy+ny*62],[wx+cx/l*14,wy+cy/l*14],[wx-nx*62,wy-ny*62]],6,'#a9b4d6',{dry:.2});};
  // His right hand (left of the picture): burned black, the jewels in the palm
  {const r=raise,o=offer>0,h=clutch,ang=o?mix(-1.62,-.86,offer):mix(2.2,1.56,r),z=o?mix(1,1.42,offer):1.04;arm(-1,mix(o?mix(-262,-318,offer):mix(-286,-352,r),-300,h),mix(o?mix(-740,-950,offer):mix(-690,-800,r),-716,h)+dn,mix(ang,.62,h),mix(o?mix(210,262,offer):mix(210,240,r),316,h),(hx,hy)=>{const ang0=mix(ang,.62,h);if(jewels){shine(c,hx,hy-20,230,'rgba(214,236,255,.95)',.8);if(h>.5) silmarils(c,hx+34,hy-52,.95,{t,nib});}gripping(c,hx,hy,{s:z,a:Math.PI-ang0,flip:1,loose:.95*(1-h),tight:h,nib,skin:burned?'#33262a':'#b9bccb',nail:burned?'#120d10':'#6d6f86',wrist:false,within:(q,over)=>{if(jewels&&over&&h<=.5) silmarils(c,6,2,.74,{t,nib,bright:.16});}});});}
  // His left: at his side, or thrown up palm out
  {const v=ward,h=clutch,ang=mix(mix(-1.3,1.45,v),.3,h)+.42*claw,ex=mix(mix(236,404,v)+30*S*v,286,h),ey=mix(mix(-730,-812,v),-706,h)+dn-190*S*v;arm(1,ex,ey,ang,mix(mix(200,250,v),262,h),(hx,hy)=>gripping(c,hx,hy,{s:.96,...(h>.5?{a:-ang,flip:-1,back:true,tight:1,loose:0}:v<.4?{a:1.3+Math.PI,flip:1,back:true,tight:1,loose:0}:{a:-ang,flip:-1,loose:mix(.35,1,v)*(1-.27*claw)}),nib,skin:'#b9bccb',nail:'#6d6f86',wrist:false}));}
  // The collar stands up round his face
  for(const m of [-1,1]){const q=part([[m*36,-1066+dn],[m*132,-1126+dn],[m*(m<0?206:190),(m<0?-1330:-1300)+dn],[m*192,-1090+dn],[m*96,-1000+dn]],'#2d2738',10);inside(q,()=>{T.stain(-300,-1400,600,500,1);ink([[m*138,-1120+dn],[m*(m<0?196:182),-1296+dn],[m*184,-1100+dn]],7,'#a9b4d6',{dry:.3});ink([[m*60,-1056+dn],[m*140,-1090+dn],[m*176,-1180+dn]],5,K,{dry:.2});});}
  morgothFace(c,{x:0,y:-1316+dn*1.25+br,s:1,a:nod+.05*ward+.03*scream*Math.sin(t*38),t,nib,fear,scream,look,crown,wind,lit:jewels?.25+.45*raise:0});c.restore();
}
