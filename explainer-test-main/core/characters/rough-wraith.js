/* A Ringwraith on his winged beast, in the "rough brush" style, for scenes drawn by hand. From The Return of the King: a bird greater than
 * any other, yet naked, with neither quill nor feather, its wings webs of hide between horned fingers; a beak, claws and a long neck. The
 * rider is a black mantle with nothing to see inside but a gleam of eyes. Facing right. The exact shapes are ours. */
import {INK,noise,closed,tools,bough,supple,rnd,mix} from '../runtime/rough-brush.js';
import {DRAGON,dragonTrunk,dragonWing,dragonLeg} from './rough-dragon.js';
import {noteFace} from '../runtime/figure-log.js';
const soft=q=>supple(supple(q)),disc=(x,y,rx,ry=rx,a=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,7);return p;},lerp2=(a,b,v)=>[mix(a[0],b[0],v),mix(a[1],b[1],v)];
/** The beast's head, about 400 long: x,y is where the neck joins. open 0-1 parts the beak. */
export function beastHead(c,{x,y,s=1,a=0,flip=1,open=.3,t=0,nib=1}={}) {
  const D=DRAGON.fell,T=tools(c,nib),{fill,line,ink,inside}=T,E=D.edge,g=.55*open,cg=Math.cos(g),sg=Math.sin(g),J=(u,v)=>[20+(u-20)*cg-(v-30)*sg,30+(u-20)*sg+(v-30)*cg];
  c.save();c.translate(x,y);c.rotate(a);c.scale(s*flip,s);const done=noteFace(c,'the winged beast',[0,-50,170,20],[[x,y],[s,a*100],[open*60,0]]);
  // A ragged crest of bare skin behind the skull
  const cr=closed([[0,-70],[-70,-104],[-150,-118],[-116,-78],[-196,-74],[-134,-40],[-168,-18],[-96,8],[-20,20]]);line(cr,11,E);fill(cr,D.web);inside(cr,()=>{for(const q of [[-140,-112],[-182,-70],[-158,-18]]) ink([[-4,-20],[q[0]*.55,q[1]*.6-8],q],7,D.vein,{dry:.3});});
  const m=closed([...soft([[10,20],[110,14],[210,14],[322,30]]),...soft([[322,30],[mix(300,110,open),mix(30,70,open)],J(312,40)]),...soft([J(312,40),J(200,40),J(110,46),J(10,48)])]);line(m,8,E);fill(m,D.mouth);
  const g2=soft([[...J(40,36),16],[...J(130,28),13],[...J(210,18+8*Math.sin(t*13)),8],[...J(262,8+14*Math.sin(t*13-1)),2]]);if(open>.12){line(bough(g2),6,E);fill(bough(g2),D.tongue);}
  const low=closed([...soft([J(-30,30),J(40,40),J(140,40),J(240,36),J(326,40)]),...soft([J(326,40),J(300,58),J(200,70),J(90,84),J(0,94),J(-60,70)])]);line(low,12,E);fill(low,D.skin);
  inside(low,()=>{fill(closed([J(150,20),J(340,20),J(340,100),J(170,100)]),D.horn);T.stain(-200,-200,800,800,.8);for(let i=0;i<7;i++) ink([J(-20+i*22,56),J(-10+i*24,72),J(-24+i*22,92)],5,D.deep,{dry:.3,k:i});});
  // The skull runs into a long hooked beak; bare wrinkled skin round a small eye
  const top=closed([...soft([[-70,58],[-84,6],[-62,-46],[-8,-78],[48,-74],[96,-44],[170,-44],[262,-34],[326,-2],[352,44],[344,70]]),...soft([[344,70],[322,44],[290,30],[200,18],[110,20],[30,34],[-10,48],[-40,80],[-70,58]])]);line(top,14,E);fill(top,D.skin);
  inside(top,()=>{fill(closed(soft([[112,-70],[150,-40],[132,-10],[156,14],[140,40],[380,90],[380,-80],[112,-70]])),D.horn);T.stain(-200,-200,800,800,.9);ink([[150,-32],[230,-26],[296,-8]],10,'#d8ccb0',{dry:.6});for(let i=0;i<6;i++) ink([[146+i*30,14-i],[152+i*30,2],[148+i*30,-14]],4,D.plate,{dry:.3,k:i});
    for(let i=0;i<22;i++){const u=mix(-74,104,rnd(i+2)),v=mix(-66,56,rnd(i+12)),l=14+20*rnd(i+4);ink([[u-l,v-l*.3],[u,v+4],[u+l,v-l*.2]],3+2.4*rnd(i+5),i%3?D.deep:D.lit,{dry:.3,k:i});}ink([[-60,-30],[-20,-62],[40,-62]],8,D.lit,{dry:.6});});
  const no=closed(soft([[166,-22],[190,-30],[206,-20],[186,-12],[166,-22]]));fill(no,E);
  const ey=closed(soft([[22,-26],[44,-44],[72,-34],[80,-20],[50,-12],[22,-26]]));c.save();c.shadowColor=D.glow;c.shadowBlur=16;fill(ey,D.eye);c.restore();line(ey,8,E);fill(ey,D.eye);inside(ey,()=>fill(disc(58,-28,5,13,.2),E));
  const br=closed(soft([[-4,-46],[34,-66],[78,-50],[98,-28],[66,-40],[30,-48],[-4,-46]]));line(br,7,E);fill(br,D.lit);
  done();c.restore();
}
/** The rider from the hips up, about 330 tall, seat at 0,0. lean tips him forward, reach raises the near arm (0 on the reins, 1 pointing ahead). */
export function wraith(c,{t=0,lean=.2,reach=0,wind=1,nib=1,col='#1f1b25',lit='#5d5768',rim='#8a8196'}={}) {
  const T=tools(c,nib),{fill,line,ink,inside}=T,E='#0b090d',co=Math.cos(lean),si=Math.sin(lean),P=(u,v)=>[u*co-v*si,u*si+v*co],w=(k,i)=>k*wind*Math.sin(t*9-i);
  // The mantle flies out behind in torn tongues
  const cape=closed([...soft([P(-10,-262),P(-90,-236),P(-190,-210+0).map((v,i)=>v+(i?w(16,1):0)),P(-330,-226).map((v,i)=>v+(i?w(34,2):0)),P(-470,-190).map((v,i)=>v+(i?w(48,3):0))]),P(-392,-168).map((v,i)=>v+(i?w(40,2.6):0)),P(-440,-112).map((v,i)=>v+(i?w(44,3.2):0)),P(-330,-112).map((v,i)=>v+(i?w(32,2.4):0)),P(-352,-46).map((v,i)=>v+(i?w(36,3):0)),P(-236,-62).map((v,i)=>v+(i?w(22,2):0)),P(-240,8).map((v,i)=>v+(i?w(18,2.4):0)),[-70,30],[60,20]]);
  line(cape,12,E);fill(cape,col);inside(cape,()=>{T.stain(-600,-500,800,800,.8);for(let i=0;i<8;i++) ink([P(-30,-230+i*28),P(-170,-196+i*24).map((v,j)=>v+(j?w(14,1):0)),P(-360,-190+i*26).map((v,j)=>v+(j?w(36,2.4):0))],5+4*rnd(i),i%3?E:lit,{dry:.5,k:i});});
  // Knee over the shoulder of the beast, then the body
  const boot=closed(soft([[64,92],[108,86],[116,128],[152,140],[172,158],[164,168],[110,166],[104,160],[96,168],[66,166],[70,130],[64,92]]));line(boot,11,E);fill(boot,'#3a3743');ink([[74,104],[92,108],[110,100]],5,rim,{dry:.3});ink([[72,158],[110,158],[160,162]],5,E,{dry:.2});const leg=soft([[-6,-40,56],[66,-14,48],[104,36,34],[92,92,27],[88,108,24]]);line(bough(leg),12,E);fill(bough(leg),col);inside(bough(leg),()=>{for(let i=0;i<5;i++) ink([[10+i*16,-50+i*10],[50+i*12,-10+i*14],[80+i*4,40+i*18]],5,i%2?lit:E,{dry:.5,k:i});});
  const body=closed(soft([P(-66,26),P(-76,-90),P(-70,-210),P(-20,-262),P(40,-240),P(62,-170),P(50,-80),P(72,10),P(0,40),P(-66,26)]));line(body,12,E);fill(body,col);inside(body,()=>{T.stain(-300,-400,800,800,.8);for(let i=0;i<7;i++) ink([P(-54+i*17,-230),P(-62+i*20,-120),P(-50+i*19,10)],5+3*rnd(i),i%3===1?lit:E,{dry:.5,k:i});});
  // An arm in a wide sleeve and a mailed hand
  const S=P(6,-206),el=lerp2(P(84,-130),P(110,-190),reach),h=lerp2(P(150,-104),P(236,-216),reach),d=Math.atan2(h[1]-el[1],h[0]-el[0]),Z=(u,v)=>[h[0]+u*Math.cos(d)-v*Math.sin(d),h[1]+u*Math.sin(d)+v*Math.cos(d)];
  const rag=closed([...soft([Z(4,-22),lerp2(h,el,.5).map((v,i)=>v+(i?-30:0)),S.map((v,i)=>v+(i?-34:0))]),...soft([S.map((v,i)=>v+(i?36:-14)),el.map((v,i)=>v+(i?40:-6)),Z(-60,58+w(8,2)),Z(-30,50+w(12,2)),Z(-14,70+w(14,2)),Z(4,22)])]);
  for(const [v,l,k] of reach>.5?[[-7,50,.02],[2,22,1],[10,20,1.1],[-14,30,-.5]]:[[-10,22,.9],[-2,24,.9],[7,22,1],[-14,26,.4]]){const q=soft([[...Z(10,v),8],[...Z(24+l*.4,v+l*.2*k),7.4],[...Z(24+l*(1-.3*k),v+l*.55*k),4]]);line(bough(q),7,E);fill(bough(q),'#7b7f88');}
  const pl=bough(soft([[...Z(-10,0),17],[...Z(14,0),18],[...Z(28,1),14]]));line(pl,8,E);fill(pl,'#666a74');ink([Z(-6,-12),Z(10,-9),Z(26,-10)],3,'#aeb2ba',{dry:.2});
  line(rag,11,E);fill(rag,col);inside(rag,()=>{for(let i=0;i<5;i++) ink([S.map((v,j)=>v+(j?-20+i*11:0)),el.map((v,j)=>v+(j?-14+i*12:0)),Z(-6,-16+i*13)],5,i%2?lit:E,{dry:.5,k:i});});
  // The hood: peaked, blown back, and empty
  const H=P(20,-292),R=(u,v)=>{const e=lean*.35+.03*Math.sin(t*3);return [H[0]+u*Math.cos(e)-v*Math.sin(e),H[1]+u*Math.sin(e)+v*Math.cos(e)];};
  const hood=closed([...soft([R(-54,66),R(-92,34),R(-118,-14).map((v,i)=>v+(i?w(5,1):0)),R(-158,-46).map((v,i)=>v+(i?w(9,1.6):0)),R(-84,-58),R(-24,-84),R(34,-72),R(66,-34),R(60,-4)]),...soft([R(60,-4),R(66,30),R(48,62),R(20,80),R(-54,66)])]);line(hood,12,E);fill(hood,col);
  inside(hood,()=>{T.stain(-300,-500,800,800,.8);for(let i=0;i<7;i++) ink([R(-140+i*4,-44+i*13),R(-60,-46+i*17),R(10+i*4,-66+i*22)],4+3*rnd(i),i%3?E:lit,{dry:.4,k:i});});
  const hole=closed(soft([R(58,-40),R(30,-46),R(6,-16),R(4,26),R(24,58),R(48,54),R(62,22),R(58,-40)]));fill(hole,'#050406');ink([R(56,-46),R(26,-52),R(0,-18),R(-2,28),R(22,64)],6,rim,{dry:.25});
  c.save();c.shadowColor='#e9f2ff';c.shadowBlur=18;for(const [u,v,r] of [[30,-4,5.4],[50,-3,4.4]]) fill(disc(...R(u,v),r*1.5,r*.8,lean+.3),'#dfeaf5');c.restore();
  // Light along the back of the mantle, so that it stands clear of a dark sky
  ink([R(-84,-60),R(-24,-86),R(36,-74),R(68,-34)],7,rim,{dry:.4});ink([P(-10,-262),P(-90,-236),P(-190,-210).map((v,i)=>v+(i?w(16,1):0)),P(-330,-226).map((v,i)=>v+(i?w(34,2):0))],6,rim,{dry:.5});
}
/** The bones of its wing for a beat f, 1 high to -1 low, from a shoulder at x,y. */
export function hideWing(f,x,y,s=1) {
  const K=[{E:[-60,190],W:[110,330],tips:[[210,760],[20,800],[-190,700],[-330,520]],B:[-400,110]},{E:[-190,-10],W:[-190,-90],tips:[[-560,-70],[-620,60],[-540,150],[-440,190]],B:[-380,110]},{E:[-110,-250],W:[90,-470],tips:[[170,-980],[-170,-1010],[-430,-820],[-520,-500]],B:[-400,40]}],u=Math.max(0,Math.min(2,f+1)),i=u<1?0:1,v=u-i,P=(a,b)=>{const [X,Y]=lerp2(a,b,v);return [x+X*s,y+Y*s];},p=K[i],q=K[i+1];
  return {root:[x,y],elbow:P(p.E,q.E),wrist:P(p.W,q.W),tips:p.tips.map((z,j)=>P(z,q.tips[j])),back:P(p.B,q.B)};
}
/** Beast and rider in flight, the shoulder at 0,0, about 1500 from beak to tail. f is the wing beat; strike 0-1 swings both feet forward, claws
 * open; bend raises (-) or drops (+) the head. */
export function fellBeast(c,{t=0,f=.6,f2=f,strike=0,shut=0,bend=0,open=.35,nib=1,rider=true,lean=.25,reach=0,col='fell'}={}) {
  const T=tools(c,nib),sway=14*Math.sin(t*5),hx=560-60*Math.abs(bend),hy=-300+330*bend;
  dragonWing(T,hideWing(f2,110,-50,.92),{col,w:27,seed:5,rag:.3});
  const leg=(hip,k,sd)=>dragonLeg(T,{hip,knee:lerp2([hip[0]-60,hip[1]+110],[hip[0]+150,hip[1]+90],strike),ankle:lerp2([hip[0]-190,hip[1]+140],[hip[0]+300,hip[1]+210],strike),a:mix(Math.PI-.2,.55,strike)},{col,w:44*k,size:1.05*k,up:strike>.5?1:-1,grip:mix(.8,.12+.8*shut,strike),seed:sd});
  leg([-130,54],.86,3);
  dragonTrunk(T,[[-830,120+sway*2,3],[-640,140+sway,14],[-430,90,40],[-230,38,84],[-20,6,112],[170,-50,84],[mix(230,hx,.45),mix(-120,hy,.42)+40,46],[mix(230,hx,.8),mix(-120,hy,.88)+4,36],[hx,hy,38]],{col,spikes:0,scales:.35,belly:.42,w:7,seed:4});
  beastHead(c,{x:hx+16,y:hy-4,s:.72,a:.12+bend*.7,open,t,nib});
  if(rider){c.save();c.translate(96,-104);c.scale(.82,.82);wraith(c,{t,lean,reach,nib});c.restore();
    // The rein runs from his hand to the beak
    if(reach<.5){const co=Math.cos(lean),si=Math.sin(lean),h=[96+.82*(162*co+104*si),-104+.82*(162*si-104*co)];T.ink([h,[mix(h[0],hx,.5),mix(h[1],hy,.5)+34],[hx+34,hy+26]],6,'#0b090d',{dry:0});}}
  leg([-170,66],1,1);
  dragonWing(T,hideWing(f,-50,-16,1.05),{col,w:32,seed:2,rag:.3});
}
