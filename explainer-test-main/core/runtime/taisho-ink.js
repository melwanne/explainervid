import {drawPrintHand,scatter as rnd} from './taisho-print.js';
import {createLostPen} from './taisho-lost-edge.js';

/* Flat ink look, first drawn for Aragorn: every surface is one even colour with no shadow side, form comes
 * from thin ink lines, and only the features carry a little flat tone. People use it through who.pen and
 * who.arm on the drawPrintPerson rig, so they keep every pose, mood and story gesture. */
export const INK='#0a070c',BONE='#f4ece8',UMBER='#8a5a48',SAND='#d9b49a';
const bright=col=>{const n=parseInt(col.slice(1,7),16);return ((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)/255;};

/** The lost-edge pen with every airbrushed tone turned into a flat one. shade is the [light, deep] tone of
 * shadow round the features; strong keeps the deep one down the nose; nape is the colour behind the jaw
 * under long hair, null for bare skin; plain keeps lids and ears bare skin. */
export function inkPen(ctx,{skin=BONE,shade=[SAND,UMBER],strong=true,nape=INK,plain=false}={}) {
  const K=createLostPen(ctx);
  let side=false; // set once a side view starts
  const GOLD='#f6c41c',flat=col=>col===GOLD?(plain?skin:shade[0]):col;
  return {...K,
    fill:(d,col)=>K.fill(d,flat(col)),
    light:(q,far,how={})=>K.light(q,far,{...how,col:flat(how.col??GOLD),ink:shade[1]}),
    // Flat, the small tone at the corner of the mouth and the wide one round a side-view eye would be smudges
    soft:(d,col,blur,a=1)=>{if(blur===5&&a===.6||side&&blur===13||plain&&(col==='#7a3a1c'||col==='#a8604a'&&blur===8)) return;if(col===skin&&(a===1||plain)||plain&&col==='#c98a4a'){K.fill(d,skin);return;}if(a>.55) K.fill(d,bright(col)<.12?INK:shade[a>.78?1:0]);},
    // Only the small glints inside the eye keep their glow
    glow:(x,y,rx,ry,col,a,rot)=>{if(rx<24) K.glow(x,y,rx,ry,col,a,rot);},
    // The face itself is bare skin: only the features carry shadow
    shadeFace:()=>{},
    // From the side too; just the skin behind the jaw sinks into the dark under the hair
    shadeProfile:({J,chin})=>{side=true;if(nape) K.fill(`M300 200H560C500 380 505 560 520 690C526 760 520 800 ${556-8*J} ${chin-104}L470 ${chin-104}L440 ${chin-60}L410 ${chin-110}L300 ${chin-130}Z`,nape);},
    nose:face=>inkNose(K,face,{shade,strong}),
  };
}

/** A nose from few lines: one wedge of shade, one contour, two nostrils. It is drawn long and straight,
 * then bent to face.inkNose: len, wide, bridge, bulb, hook and snub, as in drawPrintPerson. Someone with a
 * nose of their own passes none of these. */
function inkNose(K,face,{shade,strong}) {
  const {len=1,wide=1,bulb=0,hook=0,snub=0,bridge=1}=face.inkNose??{};
  const bend=(x,y)=>{const tip=Math.max(0,Math.min(1,(y-680)/50)),k=bridge+(wide*(1+.22*bulb)-bridge)*tip;return [540+(x-540)*k+(x>540?9:4)*hook*Math.exp(-(((y-640)/34)**2)),600+(y-600)*len-(12*snub-7*hook)*tip*(1-.7*Math.abs(x-540)/50)];};
  const fill=(d,col)=>K.fill(d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,x,y)=>bend(+x,+y).join(' ')),col),pen=(q,...how)=>K.pen(q.flatMap((v,i)=>i%2?[]:bend(v,q[i+1])),...how);
  fill('M514 566C522 590 522 630 516 674C508 710 492 728 494 750C498 768 516 768 530 772L550 770C540 742 534 690 536 640C538 606 534 584 530 562Z',shade[0]);
  if(strong) fill('M518 590C526 626 522 668 514 702C504 726 500 742 508 756C520 764 530 758 530 744C526 700 530 650 531 608C530 598 524 590 518 590Z',shade[1]);
  fill('M508 768C522 764 532 772 542 774C554 772 564 764 578 768C570 784 554 792 542 791C528 791 514 784 508 768Z',shade[1]);
  pen([568,584,556,620,558,680,570,718],2.4,INK,.05,.3);pen([570,718,586,734,592,754,578,766],3.4,INK,.3,.2);pen([494,730,484,746,490,766,504,766],3.2,INK,.2,.2);
  pen([508,765,516,757,526,760,530,769],5.4,INK,.2,.2);pen([556,769,560,760,570,757,577,764],4.6,INK,.2,.2);pen([530,770,538,779,550,779,556,770],2.2,INK,.2,.2);
}

/** Shoulders and chest in one even colour. fold draws the creases and edge the few bright ones on the lit
 * side; seam is the closing down the front. Returns the outline, to draw on the cloth inside it. */
export function drawInkCoat(K,{col,edge,fold=INK,seam=true}) {
  const {fill,line,inside,pen}=K;
  const coat='M-30 1400C0 1210 110 1130 350 1056L545 1150L735 1056C950 1120 1050 1210 1100 1400C1120 1540 1130 1720 1130 2600H-60C-60 1720 -50 1540 -30 1400Z';
  // One even green: the folds are lines, and only the lit side catches a few bright ones
  line(coat,8,INK);fill(coat,col);
  inside(coat,()=>{
    for(const [q,w] of [[[318,1100,306,1200,316,1320,280,1470],5],[[236,1130,206,1220,206,1330,160,1470],4.4],[[150,1170,112,1250,108,1340,66,1450],4],[[60,1240,30,1330,28,1440,6,1560],3.6],[[768,1100,776,1200,748,1330,700,1490],5],[[852,1130,872,1240,856,1370,800,1540],4.6],[[936,1170,966,1280,956,1410,908,1570],4.2],[[1014,1240,1044,1350,1040,1480,1004,1640],3.8]]) pen(q,w,fold,.2,.03);
    for(const [q,w] of [[[800,1092,900,1120,990,1176,1046,1270],12],[[1056,1290,1078,1340,1090,1400,1096,1470],9],[[790,1130,800,1210,782,1310,744,1410],7],[[876,1160,896,1250,884,1350,846,1460],6]]) pen(q,w,edge,.15,.03);
  });
  if(seam) pen([546,1372,540,1480,552,1600,544,1760],3.4,INK,.6,.3);
  return coat;
}
/** Neck down to the collar: bare skin, with one line for the throat. */
export function drawInkNeck({c,fill,line,inside,pen,neck:lean=0},{skin=BONE,tone=UMBER,wide=1}={}) {
  // The top follows the head and the base stays in the collar, however far the pose moves the head
  const a=lean/wide,b=a*.62,d=a*.2;
  const neck=`M${432+a} 850C${438+b} 960 ${430+d} 1030 380 1090L545 1290L706 1090C${660+d} 1030 ${646+b} 960 ${650+a} 850Z`;
  c.save();c.translate(541,0);c.scale(wide,1);c.translate(-541,0);
  fill(neck,skin);line(neck,3,INK);
  inside(neck,()=>pen([654,1010,634,1070,606,1130,570,1190],2.4,tone));c.restore();
}

/** How far a limb's side faces the light, -1 to 1, for local y in the canvas as it stands (mirrored or not). */
const facing=c=>{const T=c.getTransform(),l=Math.hypot(T.c,T.d)||1;return (T.c*.8-T.d*.6)/l;};
/** Draws with the lit side as s (1 or -1). It fades through the turn, so a swinging arm never flickers. */
const lit=(c,draw)=>{const v=facing(c);c.save();c.globalAlpha*=Math.min(1,Math.abs(v)*7);draw(v>0?1:-1);c.restore();};

/** Makes a who.arm: arm and hand in ink, from drawPrintArm's options. An even sleeve in col with folds in
 * fold (solid: with no fade into a coat at the shoulder; upper false: only the forearm) and a bright line of edge down its lit side, then a cuff (null for none), laced if lace is a colour.
 * bare leaves the arm uncovered. nail colours the fingernails. skin and shade are the person's own. */
export const createInkArm=({col,edge,fold=INK,cuff=null,lace=null,bare=false,nail=null,skin=BONE,shade=[SAND,UMBER]})=>function inkArm(ctx,{wrist,elbow,shoulder=null,hand={},width:w=80,solid=false,upper=true}) {
  const K=inkPen(ctx,{skin,shade}),{c,fill,line,inside,pen}=K,ax=wrist.x-elbow.x,ay=wrist.y-elbow.y,len=Math.hypot(ax,ay)||1,angle=Math.atan2(ay,ax),scale=hand.scale??12.5,N=620;
  // Both halves of the sleeve end in the same half circle, so the elbow is round however far it bends
  const cap=w*1.467*N,end=shoulder?`C${-N-cap/len} ${-w*1.1} ${-N-cap/len} ${w*1.1} ${-N} ${w*1.1}`:`H-3000V${w*1.1}H${-N}`;
  const tube=`M0 ${-w*.7}C${-N*.3} ${-w*.9} ${-N*.6} ${-w*1.1} ${-N} ${-w*1.1}${end}C${-N*.6} ${w*1.1} ${-N*.3} ${w*.9} 0 ${w*.7}Z`;
  const forearm=draw=>{c.save();c.translate(wrist.x,wrist.y);c.rotate(angle);c.scale((shoulder?len:Math.min(len+60,N))/N,1);draw();c.restore();};
  // Both outlines go down before either sleeve is filled, so no line crosses the elbow
  if(shoulder){
    const X=elbow.x-shoulder.x,Y=elbow.y-shoulder.y,l=Math.hypot(X,Y)||1,u=w*(bare?.98:1.158);
    c.save();c.translate(shoulder.x,shoulder.y);c.rotate(Math.atan2(Y,X));c.scale(l/N,1);
    // It grows out of the coat, so there is no edge at the shoulder
    const fade=(col,to)=>{if(solid) return col;const g=c.createLinearGradient(0,0,N*to,0);g.addColorStop(0,col+'00');g.addColorStop(bare?.8:.35,col+'00');g.addColorStop(1,col);return g;};
    const up=`M0 ${-u}C248 ${-u*1.1} 496 ${-u*1.05} ${N} ${-u*.95}C${N+cap/l} ${-u*.95} ${N+cap/l} ${u*.95} ${N} ${u*.95}C496 ${u*1.05} 248 ${u*1.1} 0 ${u}Z`;
    if(upper) line(up,8,fade(INK,.8));c.restore();forearm(()=>line(tube,8,INK));
    c.save();c.translate(shoulder.x,shoulder.y);c.rotate(Math.atan2(Y,X));c.scale(l/N,1);
    if(upper) fill(up,fade(col,.6));if(!bare&&upper) lit(c,s=>pen([N*.4,-s*u*.84,N*.55,-s*u*.86,N*.72,-s*u*.84,N*.9,-s*u*.78],8,edge,.1,.03));
    c.restore();
  }else forearm(()=>line(tube,8,INK));
  // The hand goes under the cuff; with no cuff, a round wrist joins it to the arm
  const joint=new Path2D();joint.arc(wrist.x,wrist.y,scale*5.1,0,7);
  if(bare&&!hand.none) line(joint,8,INK);
  if(!hand.none){
    const at={x:wrist.x+ax/len*scale*2,y:wrist.y+ay/len*scale*2},turn=hand.angle??angle;
    const own=shade[1]!==UMBER,H={...K,fill:(d,v)=>K.fill(d,nail&&(v==='#fbe0d4'||v==='#f6d2c4')?nail:v),pen:(q,v,col,...how)=>K.pen(q,v,own&&col==='#a8604a'?shade[1]:col,...how),line:(d,v,col)=>K.line(d,v*.55,col),shadeFinger:(along,slim)=>lit(c,s=>{c.lineCap=c.lineJoin='round';for(const [k,v,col] of [[2.1,2,shade[0]],[2.45,1.45,shade[1]]]) line(along(-s*k),v*slim,col);})};
    if(hand.fist){
      // Closed on something: whatever it grips draws the fingers
      c.save();c.translate(at.x,at.y);c.rotate(turn);c.scale(scale,scale);
      const palm='M-5 -4.4C-1 -4.8 2 -6.4 6 -6.4C11 -6.4 13.4 -5 13.4 0C13.4 5 11 6.4 7 6.4C3 6.4 -1 5 -5 4.4Z',thumb='M0 -5C1 -8.6 5 -9.6 9 -9C12.4 -8.4 13 -5.4 10 -4.8C7 -4.6 5 -4 3 -2Z';
      for(const d of [palm,thumb]){H.line(d,.95,INK);fill(d,skin);}
      inside(palm,()=>{lit(c,s=>fill(`M-6 ${-s*7}H15V${-s*4.2}C9 ${-s*5} 3 ${-s*3} -6 ${-s*2.6}Z`,shade[0]));pen([1,-5,4,-3,6,1,5,5],.4,shade[1]);});c.restore();
    }else drawPrintHand(H,{...hand,angle:turn,scale,skin:skin,build:{...hand.build,tones:[shade[1],shade[0],shade[1]]},...at});
  }
  if(bare&&!hand.none) fill(joint,col);
  forearm(()=>{
    fill(tube,col);
    inside(tube,()=>{
      for(const s of [-1,1]) pen([0,s*w*.7,-N*.3,s*w*.9,-N*.6,s*w*1.1,-N,s*w*1.1],8,INK,.9,.2);
      if(bare){for(const k of [-.25,.2]) pen([-N*.03,k*w,-N*.2,k*w*1.1,-N*.4,k*w,-N*.62,k*w*.4],3,shade[1],.3,.03);return;}
      lit(c,s=>{
        pen([-N*.12,s*w*.6,-N*.34,s*w*.74,-N*.56,s*w*.88,-N*.8,s*w*.92],9,edge,.1,.03);
        for(const [x,l,d] of [[.16,.13,.5],[.34,.17,.6],[.56,.2,.72],[.78,.18,.66]]) pen([-N*x,-s*w*(.76+x*.3),-N*(x+l*.3),-s*w*d*.8,-N*(x+l*.7),-s*w*d*.35,-N*(x+l),s*w*.12],3.8,fold,.5,.03);
      });
    });
  });
  if(hand.none||!cuff) return; // tucked away, cuff and all
  c.save();c.translate(wrist.x,wrist.y);c.rotate(angle);
  // The cuff, laced down one side
  const v=w*.82,band=`M${w*.14} ${-v}Q${w*.02} 0 ${w*.14} ${v}L${-w*.62} ${v*1.06}Q${-w*.76} 0 ${-w*.62} ${-v*1.06}Z`;
  fill(band,cuff);
  inside(band,()=>{if(lace) lit(c,s=>{
      for(let i=0;i<4;i++){const x=-w*(.02+i*.17);pen([x,-s*v*.72,x-w*.05,-s*v*.6,x-w*.1,-s*v*.5,x-w*.15,-s*v*.36],3.4,lace,.5,.5);pen([x-w*.15,-s*v*.72,x-w*.1,-s*v*.6,x-w*.05,-s*v*.5,x,-s*v*.36],3.4,lace,.5,.5);}
    });
    for(const x of [w*.06,-w*.62]) pen([x,-v,x-w*.1,-v*.4,x-w*.1,v*.4,x,v],3,INK,.8,.8);});
  line(band,3,INK);c.restore();
};
