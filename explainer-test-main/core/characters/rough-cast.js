/* The people of the "rough brush" style, drawn from scratch from the side. They share nothing with the cast of the other
 * styles. Each is one jointed figure used in every shot: nib thins the lines when it is enlarged, and the finest marks
 * only appear up close. The clothes are torn and patched, and no fold is repeated. */
import {noteArm,noteFace,noteFist} from '../runtime/figure-log.js';
import {INK,noise,slip,closed,patchy,figure,bough,supple,rnd,mix,clamp} from '../runtime/rough-brush.js';

/* ---------- Gandalf ---------- */
const C={cloak:'#6f7476',robe:'#a3a294',hat:'#34506e',skin:'#e6c9a8',white:'#ebe5d3',scarf:'#c4c8c4',boot:'#29262a',wood:'#8a6540'};
const TURN=2.4,STEP=190; // one full pair of steps in seconds, and how far a planted foot travels under him
/** What he does with his free arm: where the wrist goes on his own sheet, facing left. The other keeps the staff. */
const GANDALF_ACTS={
  'stays still':()=>({}),walks:()=>({}),'bows head':()=>({nod:.3,lean:12}),'leans in':()=>({nod:-.05,lean:46}),
  points:v=>({lean:10,reach:{x:150,y:968,a:3.2,hand:v>.4?'point':'rest',up:-1}}),
  'raises hand to refuse':v=>({lean:-14,nod:-.06,reach:{x:196,y:960,a:4.3,hand:v>.35?'palm':'rest'}}),
  'holds out an object':(v,object)=>({nod:.1,reach:{x:166,y:1016,a:3.25,hand:object==='lantern'?'hold':v>.35?'offer':'rest',up:object==='lantern'?-1:1}}),
};
/** His free arm, coming from behind the beard in a wide torn sleeve. */
function reach(F,o,v,{t,bob,lean,object}) {
  const {fill,ink,inside,hairs,c}=F,s=[540+lean,1040+bob],x=mix(430,o.x,v),y=mix(1250,o.y,v)+bob,a=mix(1.8,o.a,v),dx=x-s[0],dy=y-s[1],d=Math.hypot(dx,dy),u=[dx/d,dy/d],n=[-u[1],u[0]].map(q=>q*(u[0]<0?-1:1)),sway=8*Math.sin(t*2.6),P=(l,h,down=0)=>slip(s[0]+u[0]*d*l+n[0]*h,s[1]+u[1]*d*l+n[1]*h+down,6,5);
  const hx=x,hy=y;if(object&&object!=='lantern') OBJECTS[object](F,hx+Math.cos(a)*24,hy+Math.sin(a)*24-6,t);F.limbs([[[x-u[0]*40,y-u[1]*40,14],[x,y,11.5]]],C.skin,2.8);hand(F,hx,hy,a,o.hand,{skin:C.skin,s:1.3,up:o.up??1});if(object==='lantern') OBJECTS.lantern(F,hx-26,hy+10,t);
  const segs=[[P(0,-44),P(.5,-34),P(.92,-22)],[P(.92,-22),P(.96,4),P(.9,26)],[P(.9,26),P(.86,30,60)].concat([P(.8,30,118+sway)]),[P(.8,30,118+sway),P(.72,30,84),P(.66,30,104+sway*.6)],[P(.66,30,104+sway*.6),P(.4,40,96),P(0,60,70)]],shape=closed(segs.flatMap(q=>supple(supple(q))));
  fill(shape,'#5d6265');inside(shape,()=>{for(const [i,j] of [[-100,500],[300,500],[-100,1100],[300,1100]]) c.drawImage(patchy(),i,j,800,800);for(const q of [[P(.86,4),P(.7,20,30),P(.66,30,92)],[P(.62,-18),P(.5,16,10),P(.46,30,86)],[P(.34,-24),P(.26,14),P(.22,40,70)]]) ink(q,4);hairs([P(.76,0),P(.66,24,30),P(.6,30,80)],8,'#26262c',5);});for(const q of segs) ink(q,5.4);
}
function boot(T,x,y,tip,lift) {
  const {fill,ink,c}=T,co=Math.cos(tip),si=Math.sin(tip),at=q=>q.map(([a,b])=>[x+a*co-b*si,y-lift+a*si+b*co]),segs=[[[26,-92],[34,-40],[30,-6]],[[30,-6],[-10,2],[-60,0]],[[-60,0],[-82,-6],[-78,-26]],[[-78,-26],[-46,-38],[-24,-54],[-26,-96]]];
  fill(closed(segs.flatMap(q=>supple(at(q)))),C.boot);for(const q of segs) ink(at(q),4,INK);ink(at([[-20,-50],[0,-44],[20,-52]]),2.4,'#6a6462');ink(at([[-60,-24],[-48,-18],[-40,-26]]),2.2,'#6a6462');
}

/** Gandalf from the side, walking to the left on a sheet of his own; ROUGH_CAST turns him round. */
function gandalf(c,{t,action='stays still',v=1,mood='serious',object=null,nib=1}) {
  const F0=figure(c,(x,y)=>[x,y],nib),{fill,inside,ink,hairs}=F0,T=F0,walk=action==='walks',P=GANDALF_ACTS[action](v,object),ph=walk?(t/TURN)%1:.25,bob=walk?-9*Math.abs(Math.sin(ph*Math.PI*2)):2.4*Math.sin(t*1.8),lean=walk?5*Math.sin(ph*Math.PI*4+.6):-(P.lean??0)*v;
  // Loose cloth streams back; the further from his shoulders, the more it snaps
  const W=(x,y,k=0)=>{const [a,b]=slip(x,y,k),d=clamp((x-660)/360)*.9+clamp((y-1250)/420)*.35,f=t*5.2-x*.012-y*.004;return [a+lean*clamp((1400-y)/600)+d*(20*Math.sin(f)+9*Math.sin(f*1.7+1)),b+bob*clamp((1650-y)/300)+d*(30*Math.sin(f+1.2)+12*noise(t*2.1+x*.01,3))];};
  const at=(q,k)=>q.map(([x,y])=>W(x,y,k));
  /** Colour goes down first and a little out of place; the outline comes after and does not quite agree with it. */
  const cloth=(segs,col,inner=()=>{},w=5.5,off=[5,-4])=>{const d=closed(segs.flatMap(q=>supple(at(q,11).map(([x,y])=>[x+off[0],y+off[1]]))));fill(d,col);inside(d,()=>{c.drawImage(patchy(),200,500,960,1200);inner();});for(const q of segs) ink(at(q),w);};
  const fold=(q,w=4.2,col=INK)=>ink(at(q),w,col);
  // Feet: one pushes back along the ground while the other swings through
  const foot=u=>{u%=1;if(!walk) return [u<.5?40:-44,0,0];if(u<.5) return [mix(-STEP/2,STEP/2,u*2),0,u>.38?-(u-.38)*2.6:0];const v=(u-.5)*2;return [mix(STEP/2,-STEP/2,v*v*(3-2*v)),46*Math.sin(Math.PI*v),mix(-.32,.16,v)];};
  const [fx,fl,fr]=foot(ph+.5);boot(T,575+fx,1682,fr,fl);
  if(P.reach) reach(F0,P.reach,v,{t,bob,lean,object});
  // Robe under the cloak
  const [nx,nl,nr]=foot(ph);boot(T,545+nx,1700,nr,nl);
  const knee=(nx+STEP/2)/STEP*-34+20;
  cloth([[[480,1000],[404,1180],[388,1390],[352+knee,1588]],[[352+knee,1588],[398+knee*.6,1632],[450,1606]],[[450,1606],[482,1642],[540,1618]],[[540,1618],[620,1300],[600,1000]],[[600,1000],[540,985],[480,1000]]],C.robe,()=>{for(const q of [[[440,1130],[424,1300],[440,1400],[398,1560]],[[440,1400],[462,1440],[450,1600]],[[412,1240],[420,1262],[448,1270]]]) fold(q,3.6,'#4b4a44');},5);
  // Cloak, torn along the hem
  cloth([[[600,880],[694,900],[768,980],[800,1100]],[[800,1100],[842,1204],[934,1250],[1046,1282]],[[1046,1282],[1004,1322],[978,1338]],[[978,1338],[1020,1392],[1012,1446]],[[1012,1446],[948,1448],[908,1420]],[[908,1420],[936,1500],[900,1582]],[[900,1582],[872,1540],[850,1534]],[[850,1534],[846,1560],[828,1572]],[[828,1572],[812,1546],[796,1540]],[[796,1540],[790,1600],[728,1634]],[[728,1634],[706,1590],[684,1566]],[[684,1566],[640,1636],[566,1650]],[[566,1650],[552,1600],[526,1570]],[[526,1570],[492,1610],[448,1600]],[[448,1600],[470,1440],[446,1310],[470,1150],[488,990]],[[488,990],[530,905],[600,880]]],C.cloak,()=>{
    // The dark side of the cloth is one scrubbed mass, not a neat edge
    for(let k=0;k<4;k++) fill(closed(supple(supple(at([[820-k*4,1110+k*16],[770-k*16,1180+k*20],[794-k*26,1290],[872-k*20,1372+k*14],[912,1424],[940,1500],[904,1596],[790,1616],[676+k*20,1580],[712+k*18,1470],[650+k*26,1340+k*12],[690+k*16,1230+k*20],[742+k*12,1120+k*22]],5+k)))),'rgba(38,40,48,.17)');
    for(const [q,w] of [[[[566,930],[652,956],[706,1040],[712,1128]],5],[[[712,1128],[690,1168],[742,1246],[800,1322],[908,1420]],6.5],[[[506,1010],[566,1120],[546,1226],[612,1340],[684,1566]],6],[[[546,1226],[584,1242],[616,1210]],3.6],[[[846,1230],[892,1302],[978,1338]],4.6],[[[658,1196],[636,1290],[724,1424],[796,1540]],4.6],[[[492,1150],[516,1262],[494,1380],[526,1570]],5],[[[612,1340],[596,1420],[630,1480],[612,1560]],3.4],[[[742,1246],[776,1240],[806,1262]],3],[[[770,1010],[738,1052],[752,1092]],3.4],[[[494,1380],[520,1396],[546,1382]],3]]) fold(q,w);
    for(const q of [[[870,1290],[930,1360],[985,1420]],[[760,1330],[830,1440],[880,1540]],[[640,1400],[690,1490],[730,1600]],[[690,930],[752,1000],[776,1080]]]) hairs(at(q),9,'#26262c',5);
    // A patch, sewn on by somebody in a hurry
    const pt=at([[566,1420],[622,1410],[634,1476],[574,1492]],8);fill(closed(pt),'#8b7a5c');pt.forEach((p,i)=>ink([p,[(p[0]+pt[(i+1)%4][0])/2+2,(p[1]+pt[(i+1)%4][1])/2-3],pt[(i+1)%4]],2.6));for(const [x,y,a,b] of [[580,1410,-3,20],[602,1405,4,19],[626,1434,18,-4],[624,1458,20,5],[592,1482,2,20],[614,1476,-5,17],[560,1446,18,3]]) fold([[x,y],[x+a*.5,y+b*.5],[x+a,y+b]],2.2);
  },6.5);
  // Silver scarf, whipped out behind
  {const s=x=>[x,948+(x-480)*-.03+22*Math.sin(t*5-x*.014)*clamp((x-600)/200)+8*noise(x*.02,4)],top=[],low=[];for(let i=0;i<7;i++){const x=486+i*66,[a,y]=s(x);top.push([a,y-15-5*noise(i,2)]);low.push([a+6*noise(i,9),y+17+7*noise(i,6)]);}
    const d=closed([...supple(top),...supple(low.reverse())]);c.save();c.translate(0,bob);fill(d,C.scarf);inside(d,()=>c.drawImage(patchy(),400,700,700,700));ink(top,3.8);ink(low.reverse(),4.4);const [ex,ey]=s(882);for(let i=0;i<6;i++) ink([[ex-4,ey-16+i*6.6],[ex+18+10*rnd(i),ey-18+i*8+7*noise(t*3+i,1)],[ex+36+18*rnd(i+4),ey-20+i*10+12*noise(t*3+i,2)]],2.2);c.restore();}
  // Head, all of it turning on the neck
  const m=ROUGH_MOODS[mood];c.save();c.translate(545+lean,965+bob);c.rotate(-(P.nod??0)*v+.012*Math.sin(t*1.7));c.translate(-545-lean,-965-bob);
  const F=q=>q.map(([x,y])=>{const [a,b]=slip(x,y,2,2);return [a+lean,b+bob];}),blow=(x,y)=>{const d=clamp((y-960)/260)+clamp((x-540)/160);return [x+lean+d*(13+15*Math.sin(t*3.1+y*.01)),y+bob+d*7*Math.sin(t*2.3+x*.02)];},B=q=>q.map(([x,y])=>blow(x,y));
  const back=[[[486,862],[560,856],[640,884],[716,876]],[[716,876],[672,910],[640,916]],[[640,916],[668,948],[708,962]],[[708,962],[640,976],[590,958]],[[590,958],[540,990],[500,980]],[[500,980],[484,920],[486,862]]];
  fill(closed(back.flatMap(q=>supple(B(q)))),C.white);for(const q of back.slice(0,5)) ink(B(q),3.4);for(const q of [[[510,880],[590,890],[670,888]],[[506,904],[570,914],[640,908]],[[510,934],[580,934],[660,950]],[[520,956],[570,948],[610,952]]]) ink(B(q),1.9,'#5d5a55');
  const face=[[506,850],[416,856],[410,878],[404,890],[390,904],[372,922],[361,938],[366,946],[384,944],[397,942],[400,962],[466,990],[516,950]];
  fill(closed(supple(F(face)).map(([x,y])=>[x+1.5,y-1])),C.skin);ink(F([[411,868],[405,889],[388,905],[371,923],[360,939],[368,947],[386,944]]),3.6,INK,{dry:0});
  ink(F([[389,936],[396,928],[393,920]]),2);{const shut=blink(t,2),o=shut?0:1-m.lid*.7,e=closed(soft(F([[418,907],[426,905-7*o],[438,904-6*o],[452,908],[440,912],[427,912],[418,907]])));if(!shut){fill(e,'#f4ecd8');inside(e,()=>{const [[x,y]]=F([[429,906]]);fill(disc(x,y,4.4,5.4),'#4a5a5e');fill(disc(x-.4,y,2.2,3),INK);if(nib<.7) fill(disc(x-1.8,y-2.2,1,1.2),'#fff');});}
   ink(F([[416,907],[426,904-7*o],[439,903-6*o],[455,909]]),3,INK,{dry:0});ink(F([[421,912],[432,914.5],[447,912]]),1.5,'#6b463a');}
  for(const q of [[[458,896],[472,890],[482,892]],[[459,902],[473,903],[484,909]],[[424,917],[436,922],[450,919]],[[410,922],[424,930],[430,946]],[[448,926],[458,940],[456,956]]]) ink(F(q),1.7,'#8a5a48');
  for(const q of [[[500,862],[490,890],[498,920],[486,950]],[[508,866],[500,900],[508,940]],[[494,872],[482,900],[486,926]]]) ink(F(q),4,C.white,{dry:0});ink(F([[492,880],[484,908],[490,936]]),1.8,'#5d5a55');
  // Beard and moustache, blown aside in uneven locks
  const beard=[[[398,946],[376,990],[384,1060],[372,1120],[396,1196]],[[396,1196],[412,1172],[418,1150]],[[418,1150],[424,1176],[462,1190]],[[462,1190],[466,1172],[474,1160]],[[474,1160],[494,1172],[530,1170]],[[530,1170],[522,1130],[528,1080],[512,1000],[520,936]],[[520,936],[484,944],[462,962],[430,950],[398,946]]];
  fill(closed(beard.flatMap(q=>supple(B(q)))),C.white);for(const q of beard.slice(0,6)) ink(B(q),3.8);
  for(const [q,w] of [[[[420,980],[404,1050],[414,1120],[404,1170]],2.6],[[[440,985],[430,1070],[446,1130],[456,1180]],3],[[[466,980],[462,1050],[484,1120],[470,1180]],2],[[[492,966],[488,1060],[502,1110],[516,1160]],2.8],[[[506,960],[504,1010],[514,1060]],1.8],[[[430,1000],[420,1040],[430,1080]],1.7],[[[476,1010],[474,1060],[492,1100]],1.6]]) ink(B(q),w,'#4f4c48');
  {const m=[[[392,944],[366,956],[350,990],[356,1030]],[[356,1030],[376,1010],[392,982]],[[392,982],[430,972],[452,984]],[[452,984],[438,952],[392,944]]];fill(closed(m.flatMap(q=>supple(B(q)))),C.white);for(const q of m) ink(B(q),2.8);ink(B([[396,954],[374,974],[366,1004]]),1.8,'#4f4c48');}
  // Hat, battered, with its point bent over by the wind
  const flop=(x,y)=>{const d=clamp((760-y)/160)*clamp((x-480)/200);return [...slip(x+lean+d*10*Math.sin(t*4.4),y+bob+d*20*Math.sin(t*4.4+.8),4,4)];},H=q=>q.map(([x,y])=>flop(x,y)),hat=(segs,col,inner,w)=>{const d=closed(segs.flatMap(q=>supple(H(q).map(([x,y])=>[x-4,y+3]))));fill(d,col);inside(d,()=>{c.drawImage(patchy(),300,520,460,460);inner();});for(const q of segs) ink(H(q),w);};
  hat([[[412,828],[430,750],[492,676],[524,596]],[[524,596],[588,566],[650,612],[726,598]],[[726,598],[676,652],[622,644],[588,662]],[[588,662],[566,704],[604,752],[606,812]],[[606,812],[510,844],[412,828]]],C.hat,()=>{for(const [q,w] of [[[[540,612],[562,650],[588,662]],4],[[[498,690],[530,716],[572,706]],4],[[[446,770],[500,774],[520,750]],3.4],[[[566,704],[548,752],[560,800]],3.6],[[[470,740],[460,780],[474,816]],2.8]]) ink(H(q),w);hairs(H([[600,740],[580,780],[590,820]]),8,'#16202e',5);hairs(H([[560,640],[540,690],[552,740]]),7,'#16202e',4);},5.6);
  hat([[[352,884],[410,850],[500,866],[584,848],[684,858]],[[684,858],[672,812],[604,792]],[[604,792],[510,838],[414,816]],[[414,816],[368,836],[352,884]]],C.hat,()=>{ink(H([[400,838],[500,856],[600,824],[650,836]]),3);hairs(H([[600,818],[640,830],[676,850]]),7,'#16202e',4);},5.6);
  // Brows that stick out past the brim
  const lift=(m.outer+m.inner)*.55+2;for(const [q0,w] of [[[[442,880],[414,872],[384,877],[348,868]],6],[[[434,883],[410,879],[380,887],[352,884]],5],[[[430,876],[404,865],[378,867],[352,854]],4.5]]){const q=q0.map(([x,y])=>[x,y+lift]);ink(F(q),w+4,INK,{dry:0});ink(F(q),w,C.white,{dry:0});}
  c.restore();
  // Staff: planted while the ground passes under it, then swung forward. The hand rides with it
  const su=(ph+.46)%1,down=su<.62,w=down?su/.62:(su-.62)/.38,bx=!walk?222:down?mix(150,150+STEP*1.24,w):mix(150+STEP*1.24,150,w*w*(3-2*w)),by=!walk||down?1712:1712-60*Math.sin(Math.PI*w),hx=280+(bx-260)*.16+lean,hy=1106+bob*.8-(!walk||down?0:14*Math.sin(Math.PI*w)),dx=(hx-bx)/(by-hy),S=(o,y)=>[hx+dx*(hy-y)+o,y];
  const sleeve=[[[530,1006],[446,1034],[372,1062],[hx+26,hy-24]],[[hx+26,hy-24],[hx+18,hy+4],[hx+30,hy+30]],[[hx+30,hy+30],[352,1180],[338,1246],[392,1312]],[[392,1312],[404,1262],[428,1254]],[[428,1254],[446,1276],[470,1272]],[[470,1272],[500,1206],[584,1182]],[[584,1182],[590,1080],[530,1006]]];
  cloth(sleeve,C.cloak,()=>{for(const [q,w] of [[[[hx+50,hy-8],[400,1120],[380,1190],[404,1262]],4.6],[[[420,1070],[470,1110],[446,1180],[470,1272]],4],[[[500,1040],[530,1080],[520,1130]],3.4],[[[446,1180],[474,1176],[496,1150]],2.8]]) fold(q,w);hairs(at([[540,1060],[520,1130],[470,1220]]),9,'#26262c',5);},5.6);
  {const q=supple([S(5,by),S(-4,1560),S(5,1400),S(-3,1250),S(1,hy),S(8,960),S(-6,860),S(10,770),S(30,716),S(14,680)]),n=q.length-1,shape=e=>bough(q.map(([x,y],i)=>[x,y,(8+4.5*i/n)*(1+.17*noise(i*.8,3))+e]));fill(shape(2.6),INK);c.save();c.translate(1.5,-1);fill(shape(-1.2),C.wood);c.restore();
    inside(shape(-1),()=>{for(let i=2;i<n-2;i+=3) ink([q[i],[q[i+1][0]+3*noise(i,5),q[i+1][1]],q[i+2]],1.7,'#4a3423');for(const y of [1480,1310,930]){const [x]=S(1,y),p=new Path2D();p.ellipse(x,y,4,8,.2,0,7);fill(p,'#4a3423');}});}
  // Four knuckly fingers and a thumb round the staff
  const fingers=[[-26,.2],[-11,-.6],[4,.5],[18,0]].map(([o,j],i)=>[[hx+27,hy+o-1,8],[hx+8+j*3,hy+o-5+j,8.4],[hx-12-i%2*2,hy+o-1,7.6],[hx-17+i%3,hy+o+7,5]]),limbs=[[[hx+40,hy-2,17],[hx+26,hy-2,19],[hx+16,hy,17]],...fingers,[[hx+24,hy-22,8],[hx+10,hy-38,7],[hx-3,hy-45,5]]];
  for(const l of limbs){const d=bough(supple(l));T.line(d,4.4,INK);fill(d,C.skin);}
  for(const o of [-18,-3,12]) ink([[hx+18,hy+o],[hx+26,hy+o+1],[hx+33,hy+o]],1.7,'#8a5a48');for(const l of fingers) ink([[l[1][0]-2,l[1][1]-3],[l[1][0]+1,l[1][1]+1],[l[1][0]-1,l[1][1]+4]],1.5,'#8a5a48');
}

/* ---------- What everyone shares ---------- */
const deg=Math.PI/180,soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;};
/** A hand from its wrist, reaching along a. up -1 turns it over. Shapes: rest, point, palm (held up), hold, offer, flat. */
export function hand(F,x,y,a,shape,{skin,s=1,up=1,lost=false}) {
  noteFist(F.c,x,y,18*s);
  const co=Math.cos(a),si=Math.sin(a),at=([u,v,w])=>[x+(u*co-v*up*si)*s,y+(u*si+v*up*co)*s,w*s],finger=(u,v,len,dir,curl,w)=>{const q=[[u,v,w]];let e=dir,U=u,V=v;for(const k of [.42,.32,.26]){U+=Math.cos(e)*len*k;V+=Math.sin(e)*len*k;e+=curl;q.push([U,V,w*(q.length===3?.62:.94)]);}return q.map(at);};
  const set={rest:[[23,.06,.32],[25,.12,.36],[23,.2,.42],[18,.3,.5]],point:[[30,-.06,.02],[20,.35,1.5],[18,.4,1.6],[15,.45,1.6]],palm:[[25,-.16,.02],[28,-.04,.03],[26,.08,.04],[20,.24,.05]],
    hold:[[21,.2,1.35],[22,.2,1.4],[21,.2,1.45],[17,.25,1.5]],offer:[[22,-.12,-.2],[24,-.04,-.22],[22,.05,-.24],[17,.16,-.26]],flat:[[23,-.05,.08],[25,.02,.08],[23,.1,.1],[18,.2,.12]]}[shape];
  const palm=[[-3,0,7],[7,0,10],[19,0,10.4],[23,0,8.4]].map(at),thumb=finger(6,-7,20,shape==='palm'?-1:shape==='hold'?-.2:-.55,shape==='hold'?.7:.22,4.6);
  // lost: only a stump where the ring finger was
  F.limbs([palm,...set.map(([l,d,curl],i)=>finger(20,-7.2+4.9*i,lost&&i===2?5:l,d,curl,[4.5,4.6,4.4,3.9][i])),thumb],skin,2.3);
  // Between the fingers, and across the knuckles
  for(let i=0;i<3;i++) F.ink([at([19,-4.8+4.9*i,0]),at([23,-4.8+4.9*i,0]),at([27,-4.4+5*i,0])],1.3,'#7c4f3d',{dry:0});if(shape==='offer'||shape==='palm') F.ink([at([3,-3,0]),at([10,1,0]),at([16,6,0])],1.2,'#9a6a52',{dry:.3});
}
export const OBJECTS={
  'One Ring':(F,x,y,t)=>{const p=disc(x,y-13,8.5,10,.2),{c}=F,g=c.createRadialGradient(x,y-13,0,x,y-13,52);g.addColorStop(0,`rgba(255,206,96,${.4+.12*Math.sin(t*3)})`);g.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=g;c.fillRect(x-60,y-73,120,120);F.line(p,8.4,INK);F.line(p,4.6,'#e0a92f');F.ink([[x-7,y-18],[x-3,y-23],[x+4,y-22]],1.8,'#fff0b8',{dry:0});},
  lantern:(F,x,y,t)=>{const {c,fill,line,ink}=F,s=.09*Math.sin(t*2.6);c.save();c.translate(x,y+4);c.rotate(s);const g=c.createRadialGradient(0,46,0,0,46,150);g.addColorStop(0,'rgba(255,206,110,.5)');g.addColorStop(1,'rgba(255,180,80,0)');c.fillStyle=g;c.fillRect(-160,-110,320,320);
    ink([[-12,24],[-9,4],[0,-3],[10,5],[13,24]],3.4,INK,{dry:0});const b=closed([[-17,24],[16,22],[20,66],[-20,68]].map(([a,b])=>slip(a,b,2,2)));line(b,6,INK);fill(b,'#f0c25a');const h=1+.16*Math.sin(t*9)+.1*noise(t*6,2);fill(closed(soft([[0,64],[-7,54],[-3,46],[1,60-32*h],[6,48],[7,56],[0,64]])),'#fff3cf');for(const v of [[[-18,24],[-19,46],[-20,68]],[[17,22],[18,44],[20,66]],[[-1,23],[0,28],[-1,32]]]) ink(v,3.4,INK,{dry:0});for(const v of [[[-24,69],[0,72],[24,68]],[[-20,25],[0,18],[20,23]]]) ink(v,6,INK,{dry:0});c.restore();},
  'light of Galadriel':(F,x,y,t)=>{const {c,fill,line}=F,k=1+.08*Math.sin(t*3.1)+.05*noise(t*5,2),g=c.createRadialGradient(x,y-22,0,x,y-22,230*k);g.addColorStop(0,'rgba(250,255,255,.95)');g.addColorStop(.12,'rgba(214,238,250,.62)');g.addColorStop(1,'rgba(170,210,240,0)');c.fillStyle=g;c.fillRect(x-240,y-262,480,480);
    for(let i=0;i<11;i++){const e=i/11*6.283+.2*noise(i,1),l=(60+70*rnd(i))*k;fill(bough([[x+Math.cos(e)*22,y-22+Math.sin(e)*22,2.4],[x+Math.cos(e)*l*.6,y-22+Math.sin(e)*l*.6,1.8],[x+Math.cos(e)*l,y-22+Math.sin(e)*l,.7]]),'rgba(240,250,255,.75)');}const p=closed(soft([[x-4,y-44],[x-5,y-34],[x-11,y-18],[x-7,y-2],[x+7,y-2],[x+11,y-18],[x+5,y-34],[x+4,y-44],[x-4,y-44]]));line(p,4,'#5b7486');fill(p,'#ffffff');},
};
/** Eyes, brows and mouth. brow lifts the outer and inner end, lid closes the eye 0-1, open is the mouth, smile bends it. */
export const ROUGH_MOODS={serious:{outer:0,inner:3,lid:.12,open:0,smile:-.2},gentle:{outer:-2,inner:-2,lid:.22,open:0,smile:1},shocked:{outer:-6,inner:-8,lid:-.25,open:1,smile:0},pained:{outer:5,inner:-6,lid:.46,open:.3,smile:-1},roaring:{outer:-3,inner:6,lid:-.05,open:1.7,smile:-1}};
export const blink=(t,seed)=>Math.floor(t*10+seed*7)%37===0;

/* ---------- Hobbits ---------- */
/** A hobbit's head from the side, facing right, about 100 units high. The two share no feature: Frodo is long-chinned,
 * pale and fine-boned with a cleft chin; Sam is broad and brown, with a snub nose, freckles and hair like straw. */
const HEADS={
  Frodo:{skin:'#eed3b2',hair:'#3f281b',lit:'#8a5c38',eye:'#4f7c9c',seed:4,face:[[-34,-28],[6,-50],[29,-39],[32.5,-24],[31.5,-15],[37,-5],[45,5.5],[43.5,10.5],[36,13],[35.5,16],[40.5,20.5],[37.5,25],[40,29.5],[35.5,35.5],[39,43],[36,51],[27,56],[2,47],[-24,26],[-34,-28]],cheek:[[6,18],[13,28],[14,38]],brow:3.1,
    curls:{n:34,from:-.42,to:-4.05,out:44,inn:27,r:11.5}},
  Sam:{skin:'#dcae82',hair:'#9a6c37',lit:'#cfa566',eye:'#5c4326',seed:9,face:[[-38,-26],[4,-49],[28,-40],[35,-25],[34,-14],[39,-6],[50,-1],[51,6],[45,11],[38,13],[38,16],[44,21],[41,26.5],[44,32],[38,38],[39,46],[31,57],[10,61],[-16,50],[-36,22],[-38,-26]],cheek:[[8,20],[17,26],[20,36]],brow:4.3,freckles:true,
    curls:{n:27,from:-.36,to:-3.5,out:42,inn:28,r:10}},
};
/** Also draws other people's heads: pass a design like those in HEADS, with hairdo(F,{t}) for its hair. */
export function hobbitHead(F,name,{x,y,s=1,a=0,flip=1,mood='serious',shut=false,t=0,look=0,who='someone'}) {
  const H=HEADS[name]??name,{c,fill,line,ink,inside,nib}=F,m=ROUGH_MOODS[mood],near=nib<.62,seed=H.seed;c.save();c.translate(x,y);c.scale(s*flip,s);c.rotate(a);const done=noteFace(c,typeof name==='string'?name:who,[4,-26,43,34],[[x,y],[s*flip,a*60],[4*m.open,0]]);
  const jaw=4*m.open,face=H.face.map(([u,v],i)=>[u,v+(i>=11&&i<=17?jaw*(i<17?1:.6):0)]),d=closed(soft(face));line(d,6,INK);fill(d,H.skin);
  const lid=shut||blink(t,seed)?1:m.lid,o=1-Math.max(0,lid),X=look*2.6;
  // The eye, looking the way they face
  if(lid>.9){ink([[9,-10],[20,-5.5],[31,-10]],2.8,INK,{dry:0});if(near) for(const u of [14,20,26]) ink([[u,-7],[u+1.5,-4],[u+3.5,-2]],1.2,INK,{dry:0});}
  else{const top=-12-8*o*(H.eyes??1)-(lid<0?2:0),e=closed(soft([[9,-9.5],[17,top+1.5],[25,top],[31.5,-12],[29,-6.5],[19,-5],[9,-9.5]]));fill(e,'#f6efdd');inside(e,()=>{const q=disc(24.5+X,-11.5,4.5,6.2,-.08);fill(q,H.eye);line(q,1.4,INK);fill(disc(25+X,-11.4,2.1,3.2),INK);if(near) fill(disc(26.2+X,-14,1.1,1.4),'#fff');fill(closed([[6,top-3],[34,top-3],[34,top+3.2],[6,top+4]]),'rgba(70,46,40,.28)');});
    ink([[7,-9],[17,top+.5],[26,top-1],[33,-12]],3,INK,{dry:0});ink([[13,-4.6],[21,-3.4],[29,-6]],1.3,'#8a5a48');if(near){ink([[11,-15+m.outer*.3],[19,top-4.5],[29,top-4]],1.2,'#8a5a48',{dry:.2});for(const u of [29,32]) ink([[u,top+2],[u+3,top-1],[u+5.5,top-2]],1.3,INK,{dry:0});}}
  // Brow
  ink([[5,-22+m.outer],[14,-28+(m.outer+m.inner)*.4],[25,-28+m.inner*.8],[35,-23+m.inner]],H.brow,H.hair,{dry:0});if(near) for(let i=0;i<6;i++) ink([[9+i*4,-24+(i<2?m.outer:m.inner*i/6)-1.4*Math.sin(i/2)],[11+i*4,-28+(i<2?m.outer:m.inner*i/6)],[14+i*4,-29.5+(i<2?m.outer:m.inner*i/6)]],1.1,H.hair,{dry:0});
  if(mood==='pained'||mood==='shocked') ink([[24,-33+m.inner],[28,-35+m.inner],[32,-33+m.inner]],1.2,'#8a5a48');if(mood==='serious') ink([[33,-20],[34.5,-23],[33.5,-27]],1.3,'#8a5a48',{dry:0});
  // Nostril and wing of the nose
  ink([[36,9.5],[39,7.6],[42,9]],1.9,'#5d3a30',{dry:0});ink([[34,9],[33,5],[36,2.4]],1.4,'#8a5a48',{dry:0});
  // Mouth
  const bend=-3.4*m.smile;if(m.open>.05){const w=6*m.open,p=closed(soft([[25,24.5],[33,22.5],[40,24],[39.5,26+w*.6],[34,26.5+w],[27,26+w*.6],[25,24.5]]));line(p,2.2,INK);fill(p,'#5a2a26');if(near) ink([[30,24.6],[35,24],[39,24.6]],1.6,'#efe6d2',{dry:0});}
  else{ink([[21,25+bend],[28,26.4],[34,24.6],[41,25.4]],2,INK,{dry:0});ink([[19.5,23.5+bend],[20.6,25.4+bend],[20,27.6+bend]],1.2,'#8a5a48',{dry:0});if(near) ink([[29,33],[34,34],[38,32.6]],1.1,'#a8735c');}
  if(name==='Frodo') ink([[37.4,44],[35.4,46],[36.6,48.6]],1.5,'#8a5a48',{dry:0});
  if(mood==='gentle') ink([[14,10],[20,15],[21,21]],1.3,'#a8735c');else if(near||mood==='pained') ink(H.cheek,1.4,'#a8735c');
  if(H.freckles) for(let i=0;i<15;i++){const [u,v]=[12+22*rnd(i+2),2+11*rnd(i+31)];fill(disc(u+(v<4?4:0),v,.75+.45*rnd(i),.7),'#a8653c');}
  if(H.hairdo){H.hairdo(F,{t,open:m.open});done();c.restore();return;}
  // Ear, a little pointed, and then every curl on its own
  const ear=closed(soft([[-12,13],[-19,2],[-21,-11],[-18,-18],[-9,-12],[-4,-2],[-5,8],[-12,13]])),K=H.curls,list=[],sway=(v,i)=>1.4*Math.sin(t*2.1+i*.7)*clamp((v+30)/50);
  for(let i=0;i<K.n;i++){const u=i/(K.n-1),e=mix(K.from,K.to,u)+.24*noise(i,seed),r=(i%2?K.out:K.inn)+7*noise(i*1.3,seed+2),X=-12+Math.cos(e)*r,v=X>-2?Math.min(-15+Math.sin(e)*r,-43+(X>20?4:0)-3*rnd(i)):-15+Math.sin(e)*r;list.push([X+sway(v,i),v,K.r+5*rnd(i+seed),i]);}
  const lock=([u,v,r,i])=>{const q=[];for(let j=0;j<14;j++){const e=j/14*6.283;q.push([u+Math.cos(e)*r*(1+.24*noise(j*.75,i+seed)),v+Math.sin(e)*r*(1+.24*noise(j*.85,i+seed+7))]);}return closed(soft([...q,q[0]]));};
  const cap=closed(soft([[-42,18],[-49,-20],[-31,-52],[4,-55],[23,-42],[-3,-26],[-8,-2],[-19,24],[-42,18]]));
  for(const q of list) line(lock(q),4.6,INK);fill(cap,H.hair);for(const q of list) fill(lock(q),H.hair);
  line(ear,4.2,INK);fill(ear,H.skin);ink([[-12,6],[-16,-2],[-17,-11]],1.5,'#8a5a48');if(near) ink([[-8,4],[-10,-2],[-14,-5]],1.2,'#8a5a48');
  for(const [u,v,r,i] of list){const e=rnd(i+seed)*6,curl=(k,g=0)=>[0,.6,1.2,1.8,2.4,3,3.6,4.2].map((z,j)=>[u+Math.cos(e+z+g)*r*(k-.075*j),v+Math.sin(e+z+g)*r*(k-.075*j)]);ink(curl(.78),2,i%3?INK:H.lit);if(near){ink(curl(.95,2.6).slice(0,5),1.1,i%2?H.lit:'#1f1512');ink(curl(.6,1.1).slice(0,4),1,H.lit);}}
  done();c.restore();
}

/** A hobbit's blade, from the fist along a. Sting shines blue when it is told to. hilt makes the handle longer, for two fists. */
export function drawHobbitBlade(F,x,y,a,{sting=false,s=1,hilt=0}={}) {
  const {c,fill,line,ink}=F;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);const b=closed(soft([[10,-7],[60,-10.5],[112,-8.5],[152,-1],[112,8],[60,8.5],[10,7],[10,-7]]));
  if(sting){c.save();c.shadowColor='#7fc4f0';c.shadowBlur=34;fill(b,'#a8dcf6');c.restore();}line(b,5,INK);fill(b,sting?'#bfe6f7':'#cdd0c8');ink([[14,0],[70,-1],[140,-.6]],2,sting?'#4a86ae':'#6f756f',{dry:0});ink([[9,-17],[12,0],[8,17]],9,INK,{dry:0});ink([[9,-15],[12,0],[8,15]],5.4,'#a08a4c',{dry:0});if(hilt){const g=[[9,0,6.4],[-hilt*.5,0,6],[-24-hilt,1,6.6]];line(bough(g),5,INK);fill(bough(g),'#5a4030');line(disc(-28-hilt,1,7.5,8.5),4.6,INK);fill(disc(-28-hilt,1,7.5,8.5),'#a08a4c');}else{ink([[8,0],[-10,0],[-24,1]],10,INK,{dry:0});ink([[6,0],[-8,0],[-20,1]],6,'#5a4030',{dry:0});}c.restore();
}
const BODIES={
  Frodo:{coat:'#5a3f38',vest:'#8d3b33',hose:'#5f4a38',skin:HEADS.Frodo.skin,hair:HEADS.Frodo.hair,cloak:'#666f61',hood:'#737c6b',wide:1,head:.98,button:'#d8b45a'},
  Sam:{coat:'#7a5636',vest:'#b08f3e',hose:'#58553f',skin:HEADS.Sam.skin,hair:HEADS.Sam.hair,pack:true,wide:1.15,head:1.05,button:'#4c3524'},
};
const HOBBIT_TURN=1.9,HOBBIT_STEP=132,REST={lean:0,drop:0,nod:0,near:{x:16,y:-232,a:1.5,hand:'rest'},far:{x:44,y:-236,a:1.4,hand:'rest'}};
/** What each action does to a hobbit, v running 0 to 1. Arms are given by where the wrist goes. */
export const HOBBIT_ACTS={
  'stays still':()=>({}),walks:()=>({lean:.05}),
  'looks away':v=>({flip:v>.5?-1:1,nod:.05*v,lean:-.02*v}),
  'bows head':v=>({nod:.46*v,lean:.13*v,near:{x:30,y:-240,a:1.35}}),
  'leans in':v=>({lean:.24*v,nod:-.12*v,near:{x:10,y:-240,a:1.7}}),
  points:v=>({lean:.05*v,near:{x:154,y:-404,a:-.06,hand:v>.4?'point':'rest'}}),
  'raises hand to refuse':v=>({lean:-.1*v,nod:-.04*v,near:{x:120,y:-404,a:-1.2,hand:v>.35?'palm':'rest',up:-1}}),
  'puts hand on heart':v=>({nod:.12*v,near:{x:18,y:-326,a:-.75,hand:v>.4?'flat':'rest'}}),
  'holds out an object':(v,object)=>({lean:.04*v,nod:.1*v,near:object==='lantern'?{x:122,y:-392,a:.1,hand:'hold'}:{x:122,y:-352,a:-.1,hand:v>.35?'offer':'rest',up:-1},object}),
  'holds sword':v=>({lean:.1*v,near:{x:112,y:-318,a:-.35,hand:'hold',blade:-.62},far:{x:86,y:-318,a:-.2,hand:'hold'}}),
  kneels:v=>({drop:88*v,lean:.14*v,nod:.24*v,near:{x:66,y:-262,a:.5,hand:'flat'},far:{x:52,y:-250,a:1.3}}),
};
export const armTo=(a,b,v)=>({...a,...b,x:mix(a.x,b?.x??a.x,v),y:mix(a.y,b?.y??a.y,v),a:mix(a.a,b?.a??a.a,v)});
/** The elbow between shoulder and wrist: behind when the arm hangs, below when it is held out. */
export function elbow([x,y],[X,Y],p,q) {const dx=X-x,dy=Y-y,d=Math.max(1,Math.hypot(dx,dy)),k=Math.min(1,(p+q-1)/d),D=d*k,m=(p*p-q*q+D*D)/(2*D),h=Math.sqrt(Math.max(0,p*p-m*m)),u=dx/d,w=dy/d;return {e:[x+u*m-w*h,y+w*m+u*h],end:[x+dx*k,y+dy*k]};}

/** A hobbit head to foot from the side, facing right, feet at 0,0 and about 560 tall. */
function hobbitFigure(c,name,{t,action='stays still',v=1,mood='serious',object=null,nib=1,pose=null,pack=true,sting=name==='Frodo',stream=null}) {
  // pose replaces the action in scenes drawn by hand: the same fields as HOBBIT_ACTS gives, and feet, [near,far] as [x,lift,tip,knee up]. near.both puts both fists on the handle,
  // and hand:'none' leaves hand and sword to a scene that draws them larger
  const B=pack?BODIES[name]:{...BODIES[name],pack:false},P=pose??HOBBIT_ACTS[action](v,object),walk=action==='walks',ph=(t/HOBBIT_TURN)%1,swing=walk?Math.sin(ph*Math.PI*2):0,bob=walk?-7*Math.abs(Math.sin(ph*Math.PI*2)):1.6*Math.sin(t*2.1),lean=P.lean??0,drop=P.drop??0,co=Math.cos(lean),si=Math.sin(lean);
  // Everything above the hips leans and sinks as one; the back of the cloth streams in the wind
  const place=(x,y)=>{if(y>=-218) return [x,y*(1-drop/218)+bob*clamp(-y/218)];const k=clamp((-218-y)/70),X=x*mix(1,B.wide,k),Y=y+218,a=lean*k;return k<1?[X*Math.cos(a)-Y*Math.sin(a),X*Math.sin(a)+Y*Math.cos(a)-218+drop+bob]:[X*co-Y*si,X*si+Y*co-218+drop+bob];};
  const W=(x,y,k)=>{const [a,b]=slip(x+400,y+900,k,3.2),d=clamp((-x-46)/120),[X,Y]=place(a-400,b-900),f=t*(walk?3.9:2.7)+y*.02;return [X-d*((walk?12:3)+11*Math.sin(f)),Y+d*8*Math.sin(f+1.2)];};
  const F=figure(c,W,nib),{ink,limbs,cloth,fold,fill,at,hairs,line}=F,dim=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
  const foot=u=>{u%=1;if(u<.55) return [mix(HOBBIT_STEP/2,-HOBBIT_STEP/2,u/.55),0,u>.44?(u-.44)*2.4:0];const w=(u-.55)/.45;return [mix(-HOBBIT_STEP/2,HOBBIT_STEP/2,w*w*(3-2*w)),-30*Math.sin(Math.PI*w),mix(.27,-.14,w)];};
  const bare=(ax,ay,tip,skin)=>{const p=Math.cos(tip),q=Math.sin(tip),z=(a,b)=>[ax+a*p-b*q,ay+a*q+b*p];limbs([[[...z(0,-26),13],[...z(-1,18),14.5],[...z(18,29),13.5],[...z(48,33),11],[...z(62,34),9]]],skin,3);return z;},fur=z=>{for(let i=0;i<11;i++) ink([z(2+i*4.4,15+i*.9),z(9+i*4.4,3+i*.9+2*noise(i,2)),z(16+i*4.4,8+i)],2,i%3?B.hair:HEADS[name].lit);for(const [u,v,r] of [[69,33.4,7.4],[62.6,35.6,6],[56.4,36.8,5.5],[50.6,37.8,5.1],[45.2,38.8,4.6]]){const d=disc(...z(u,v),r,r*.86);line(d,3.4,INK);fill(d,HEADS[name].skin);}for(const [u,v,r] of [[69,33.4,7.4],[62.6,35.6,6],[56.4,36.8,5.5],[50.6,37.8,5.1],[45.2,38.8,4.6]]) ink([z(u+r*.2,v-r*.62),z(u+r*.55,v-r*.34),z(u+r*.7,v+r*.1)],1.2,'#8a5a48',{dry:0});};
  const leg=(ox,[x,l,tip,up=0],col,skin)=>{const [hx,hy]=[ox,-218+bob+drop],ax=x+ox*.4-6-38*Math.sin(tip),ay=l-44-22*Math.abs(tip),z=bare(ax,ay,tip,skin);const kx=(hx+ax)/2+16-l*.75,ky=(hy+ay)/2-6-up,d=Math.hypot(ax-kx,ay-14-ky)||1,u=[(ax-kx)/d,(ay-14-ky)/d],n=[-u[1],u[0]],C=(a,b)=>[ax+n[0]*a+u[0]*b,ay-20+n[1]*a+u[1]*b];limbs([[[hx,hy,36],[kx,ky,28],[ax,ay-14,19]]],col,3);if(!up) ink([C(17,0),C(0,5),C(-18,0)],2.2);fur(z);};
  const arm=(o,shoulder,col,skin,far)=>{const s=place(...shoulder),w=place(o.x,o.y),{e,end}=elbow(s,w,88,82),dx=end[0]-e[0],dy=end[1]-e[1],d=Math.hypot(dx,dy)||1,u=[dx/d,dy/d],cuff=[end[0]-u[0]*14,end[1]-u[1]*14];noteArm(c,{who:name,from:s,want:w,end,r:9,bare:o.hand==='none'});
    limbs([[[...cuff,9.6],[...end,8.6]]],skin,2.6);if(o.hand==='none');else{if(o.blade!==undefined) drawHobbitBlade(F,end[0]+u[0]*2+Math.cos(o.a+lean)*20,end[1]+u[1]*2+Math.sin(o.a+lean)*20,o.blade+lean,{sting,s:1.08,hilt:o.both?32:0});if(o.both){const b=o.blade+lean,h=o.a+lean+.14;hand(F,end[0]+u[0]*2-Math.cos(b)*29+Math.cos(o.a+lean)*20-Math.cos(h)*20,end[1]+u[1]*2-Math.sin(b)*29+Math.sin(o.a+lean)*20-Math.sin(h)*20,h,'hold',{skin:dim(B.skin,.93),up:o.up??1,s:.96});}if(object&&!far&&object!=='lantern') OBJECTS[object](F,end[0]+Math.cos(o.a+lean)*20,end[1]+Math.sin(o.a+lean)*20-4,t);hand(F,end[0]+u[0]*2,end[1]+u[1]*2,o.a+lean,o.hand,{skin,up:o.up??1,s:far?.94:1});}if(object==='lantern'&&!far) OBJECTS.lantern(F,end[0]+20,end[1]+8,t);
    limbs([[[...s,20],[mix(s[0],e[0],.3),mix(s[1],e[1],.3),24],[...e,20],[...cuff,14.5]]],col,3.2);const n=[-u[1],u[0]];ink([[cuff[0]+n[0]*15,cuff[1]+n[1]*15],[cuff[0]+u[0]*3,cuff[1]+u[1]*3],[cuff[0]-n[0]*15,cuff[1]-n[1]*15]],3);
    // Folds gather on the inside of the elbow
    if(!far) for(let i=0;i<3;i++) ink([[e[0]+(i-1)*9-n[0]*4,e[1]+(i-1)*9-15],[e[0]+(i-1)*8+3,e[1]+(i-1)*8-4],[e[0]+(i-1)*9-n[0]*2+9,e[1]+(i-1)*7+7]],2.6,INK,{dry:.3});if(!far) hairs([[mix(s[0],e[0],.2)-14,mix(s[1],e[1],.2)],[mix(s[0],e[0],.6)-12,mix(s[1],e[1],.6)],[e[0]-9,e[1]-6]],5,'#241f1c',4);};
  const near=walk?{x:34+62*-swing,y:-236-16*Math.abs(swing),a:1.25-.5*-swing,hand:'rest'}:armTo(REST.near,{hand:'rest',...P.near},v),far=walk?{x:40+62*swing,y:-236-16*Math.abs(swing),a:1.25-.5*swing,hand:'rest'}:armTo(REST.far,{hand:'rest',...P.far,...(near.both?{x:near.x-29*Math.cos(near.blade)/B.wide,y:near.y-29*Math.sin(near.blade),a:near.a+.14,hand:near.hand}:{})},v);
  // stream [x,y]: the cloak torn away from his back by a fall, its hem at x,y from the shoulders
  if(B.cloak&&stream){const [u,v]=stream,l=Math.hypot(u,v),n=[-v/l,u/l],Z=(k,w)=>{const [X,Y]=place(-4,-424),g=16*k*Math.sin(t*11-k*4);return [X+u*k+n[0]*(w+g),Y+v*k+n[1]*(w+g)];};
    cloth([[Z(-.06,-40),Z(.4,-92),Z(.94,-128)],[Z(.94,-128),Z(.84,-84),Z(1.06,-58)],[Z(1.06,-58),Z(.86,-20),Z(1.12,14)],[Z(1.12,14),Z(.9,44),Z(.98,96)],[Z(.98,96),Z(.45,74),Z(-.06,44)],[Z(-.06,44),Z(-.12,0),Z(-.06,-40)]],B.cloak,{w:5,inner:()=>{fold([Z(.05,-20),Z(.5,-44),Z(.92,-70)],4);fold([Z(.08,6),Z(.5,4),Z(.96,-10)],4);fold([Z(.06,28),Z(.5,44),Z(.9,60)],4);}});}
  arm(far,[12,-392],dim(B.coat,.76),dim(B.skin,.93),true);
  if(action==='kneels'&&v>.5){const y=-218+drop;{const k=dim(B.skin,.93);limbs([[[-58,-22,13],[-88,-24,14.5],[-112,-15,13],[-134,-9,9]],[[-80,-30,10],[-94,-36,10.5],[-100,-28,10]]],k,3);for(const [x,y,r] of [[-146,-7,6.6],[-140,-11.5,5.6],[-135,-15,5],[-130.5,-18,4.6],[-126,-21,4.2]]){const d=disc(x,y,r,r*.85);line(d,3.2,INK);fill(d,k);}ink([[-104,-34],[-108,-26],[-104,-20]],1.6,'#8a5a48',{dry:.2});}limbs([[[-12,y,34],[4,-30,27],[-40,-22,20],[-78,-20,15]]],dim(B.hose,.74),3);}
  else leg(-12,walk?foot(ph+.5):P.feet?.[1]??[36,0,0],dim(B.hose,.74),dim(B.skin,.93));
  if(B.pack){
    cloth([[[-30,-420],[-92,-424],[-146,-380],[-152,-300]],[[-152,-300],[-144,-236],[-96,-214]],[[-96,-214],[-50,-216],[-24,-240]],[[-24,-240],[-10,-330],[-30,-420]]],'#6f5f42',{w:5,inner:()=>{fold([[-60,-416],[-86,-360],[-80,-290],[-96,-220]],4);fold([[-120,-396],[-128,-350],[-110,-330]],3.4);fold([[-158,-300],[-110,-288],[-40,-296]],4);hairs(at([[-140,-360],[-146,-300],[-130,-240]]),7,'#241f1c',4);}});
    cloth([[[-20,-452],[-90,-462],[-140,-436]],[[-140,-436],[-148,-412],[-128,-402]],[[-128,-402],[-70,-420],[-20,-412]],[[-20,-412],[-10,-432],[-20,-452]]],'#7c8266',{w:4.4,inner:()=>{fold([[-60,-460],[-54,-436],[-60,-414]],3.4);fold([[-112,-452],[-106,-428],[-112,-406]],3.4);}});
    const s=.12*Math.sin(t*(walk?6.6:1.9)),[X,Y]=W(-134,-256);c.save();c.translate(X,Y);c.rotate(s+.12);limbs([[[0,0,3.4],[-2,22,3.4],[0,46,3.4]]],'#7d7a72',2.4);const pan=closed(soft([[-26,70],[-20,48],[2,43],[24,52],[28,74],[14,94],[-10,95],[-26,70]]));line(pan,5.5,INK);fill(pan,'#4c494c');ink([[-16,62],[-14,78],[-2,88]],2.4,'#8d8a88');c.restore();
  }
  if(action==='kneels'&&v>.5){const y=-218+drop,z=bare(66,-44,0,B.skin);limbs([[[12,y,36],[88,-132,29],[68,-58,19]]],B.hose,3);fold([[60,-190],[86,-176],[100,-190]],2.8);fur(z);}else leg(12,walk?foot(ph):P.feet?.[0]??[-12,0,0],B.hose,B.skin);
  // The neck, under collar and hood
  {const p=place(16,-404),q=place(24,-486);limbs([[[...p,20],[...place(20,-440),16.5],[...q,16]]],B.skin,2.8);ink([place(25,-452),place(29,-438),place(35,-428)],1.8,'#8a5a48',{dry:.3});}
  const g=walk?8*Math.sin(t*3.9):4*Math.sin(t*2.7);
  cloth([[[-30,-416],[-52,-320],[-50,-232],[-70-g,-176]],[[-70-g,-176],[-40,-170],[-14,-186]],[[-14,-186],[20,-178],[58,-192]],[[58,-192],[62,-300],[48,-414]],[[48,-414],[8,-428],[-30,-416]]],B.coat,{w:5,inner:()=>{
    fill(closed(soft(at([[37,-424],[31,-330],[37,-200],[74,-190],[76,-424],[37,-424]]))),B.vest);for(const y of [-378,-346,-314,-282,-250,-218]){const [X,Y]=W(52,y);line(disc(X,Y,3.4),2.6,INK);fill(disc(X,Y,3.4),B.button);}
    fold([[38,-418],[30,-330],[36,-196]],4);if(nib<.8){fold([[44,-396],[42,-370],[45,-350]],2);fold([[60,-330],[56,-300],[58,-280]],2);}fold([[-10,-404],[-20,-310],[-14,-190]],4);fold([[-34,-340],[-24,-326],[-28,-300]],3);fold([[-44,-250],[-30,-226],[-50,-186]],3.4);hairs(at([[-34,-390],[-44,-300],[-58,-200]]),6,'#241f1c',4);fold([[2,-262],[16,-258],[30,-262]],3);}});
  // Shirt collar
  cloth([[[2,-434],[16,-420],[30,-398]],[[30,-398],[48,-404],[52,-420]],[[52,-420],[44,-436],[36,-440]],[[36,-440],[24,-428],[2,-434]]],name==='Sam'?'#d6c49a':'#e6dfcb',{w:3.4,off:[1.4,-1]});
  if(B.pack) limbs([at([[12,-420],[34,-374],[22,-306],[-18,-262]]).map(([x,y],i)=>[x,y,[6,6.6,6.4,6][i]])],'#4f3a29',2.4);
  if(B.cloak&&!stream){
    cloth([[[16,-438],[-40,-420],[-84,-330],[-104,-226]],[[-104,-226],[-126,-150],[-142,-92]],[[-142,-92],[-126,-90],[-116,-102]],[[-116,-102],[-108,-62],[-82,-56]],[[-82,-56],[-68,-94],[-50,-114]],[[-50,-114],[-34,-88],[-18,-92]],[[-18,-92],[-26,-210],[-16,-320],[34,-412]],[[34,-412],[32,-434],[16,-438]]],B.cloak,{w:5.6,inner:()=>{for(const [q,w] of [[[[4,-424],[-46,-340],[-62,-230],[-116,-102]],5.4],[[[14,-404],[-24,-310],[-38,-200],[-82,-56]],4.6],[[[-62,-230],[-44,-218],[-32,-228]],3],[[[-84,-260],[-100,-180],[-134,-100]],4]]) fold(q,w);hairs(at([[-52,-370],[-84,-250],[-112,-130]]),8,'#23251f',5);if(nib<.8) hairs(at([[-8,-410],[-34,-350],[-46,-280]]),5,'#23251f',4);}});
  }
  if(B.cloak){
    // The hood, thrown back in a roll
    cloth([[[34,-408],[18,-436],[-10,-450]],[[-10,-450],[-46,-452],[-62,-424]],[[-62,-424],[-52,-398],[-14,-396]],[[-14,-396],[14,-392],[34,-408]]],B.hood,{w:4.6,inner:()=>{fold([[-50,-436],[-24,-428],[0,-408]],3.4);fold([[-30,-448],[-6,-436],[14,-414]],3);fold([[-56,-416],[-36,-408],[-18,-402]],2.6);}});
  }
  {const [x,y]=place(34/B.wide,-516+(P.tuck??0));hobbitHead(F,name,{x,y,s:B.head,a:(lean+(P.nod??0)*v+.014*Math.sin(t*1.9))*1,flip:P.flip??1,shut:P.shut,mood,t});}
  arm(near,[2,-392],B.coat,B.skin,false);
}

/** Everyone in this style, from the side and facing right, feet at 0,0. tall is their height, speed how many units a second
 * the ground passes when they walk, and face where their eyes are. To add someone, draw them here and list them in ROUGH in story-file.js. */
export const ROUGH_CAST={
  Frodo:{tall:588,speed:HOBBIT_STEP/(.55*HOBBIT_TURN),face:[36,-520],draw:(c,o)=>hobbitFigure(c,'Frodo',o)},
  Sam:{tall:588,speed:HOBBIT_STEP/(.55*HOBBIT_TURN),face:[36,-520],draw:(c,o)=>hobbitFigure(c,'Sam',o)},
  Gandalf:{tall:1130,speed:STEP*2/TURN,face:[90,-790],draw:(c,o)=>{c.scale(-1,1);c.translate(-560,-1700);gandalf(c,o);}},
};
