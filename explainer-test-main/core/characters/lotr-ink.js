import {drawPrintPerson,scatter as rnd} from '../runtime/taisho-print.js';
import {INK,BONE,inkPen,createInkArm,drawInkCoat,drawInkNeck} from '../runtime/taisho-ink.js';
import {PRINT_CAST} from './lotr-print.js';
import {ARAGORN_INK} from './aragorn-front-ink.js';

/* The LOTR cast in Aragorn's flat ink look: even colour, ink folds, no shadow on faces, necks or clothes.
 * Faces, poses and gestures are the retro print designs. Colours follow the books where they speak:
 * hobbits' brown curls and bright clothes, green and yellow above all; Frodo fairer than most with a cleft
 * chin; Gandalf's blue hat, grey cloak, silver scarf and white beard; Galadriel's deep gold hair and white
 * gown; Gollum's pale eyes and thin lank hair; Treebeard's green-grey bark, smooth brown arms and brown eyes
 * shot with green. The books do not describe the King of the Dead's face or crown, or Sauron's armour. */
const m=(s,x)=>s?1080-x:x;

/** One design: skin and its two flat tones, then whatever differs from the retro print person. */
function design(name,{skin=BONE,shade,strong=false,nape=null,cloth,arm={},nose,face={},hair,side={},...own}) {
  const who=PRINT_CAST[name],look={skin,...(shade?{shade}:{}),strong,nape,plain:true};
  return {...who,pen:ctx=>inkPen(ctx,look),skin,shade,
    face:{...who.face,skin,chins:false,blush:0,marks:null,inkNose:nose??who.face.nose,...face},
    hair:{...who.hair,edge:4,...hair},side:{...who.side,marks:null,...side},
    arm:createInkArm({...cloth,skin,...(shade?{shade}:{}),...arm}),...own};
}

/** The open front of a jacket: a waistcoat in one colour with its buttons. */
export function waistcoat({fill,line,inside,pen},{col,edge,button}) {
  const p='M462 1250L546 1180 646 1250C676 1490 690 1720 684 2600H416C408 1720 424 1490 462 1250Z';
  line(p,7,INK);fill(p,col);
  inside(p,()=>{for(const q of [[478,1330,470,1450,462,1570,466,1720],[624,1330,640,1450,642,1570,634,1720]]) pen(q,3,INK,.2,.03);pen([654,1290,668,1400,674,1540,670,1700],6,edge,.15,.03);});
  pen([546,1240,554,1420,554,1700,552,2000],3.4,INK,.6,.3);
  for(let i=0;i<6;i++){const b=new Path2D();b.arc(576,1310+i*112,11,0,7);line(b,5,INK);fill(b,button);}
}
/** Two turned-down collar points. */
export function collar({fill,line,pen},col,fold) {
  for(const s of [0,1]){const X=x=>m(s,x),p=`M${X(398)} 1026C${X(368)} 1044 ${X(350)} 1070 ${X(346)} 1094L${X(446)} 1270L${X(540)} 1236C${X(480)} 1180 ${X(426)} 1110 ${X(398)} 1026Z`;
    line(p,6,INK);fill(p,col);pen([X(384),1086,X(410),1140,X(436),1186,X(470),1222],2.6,fold,.2,.03);}
}
/** The brooch of Lorien: a green leaf veined with silver. */
export function drawLeafBrooch({fill,line,pen}) {
  const leaf='M548 1186C500 1210 500 1268 548 1308C598 1268 598 1210 548 1186Z';line(leaf,8,INK);fill(leaf,'#5aa845');
  pen([548,1192,545,1224,546,1264,548,1302],4,'#e8edf4',.4,.3);for(let i=0;i<4;i++) for(const s of [-1,1]) pen([547,1222+i*18,547+s*8,1216+i*18,547+s*16,1210+i*18,547+s*24,1206+i*18],2.6,'#e8edf4');
}
const lines=(K,list,w,col)=>{for(const q of list) K.pen(q,w,col,.3,.03);};
const both=(K,list,w,col)=>{for(const s of [0,1]) lines(K,list.map(q=>q.map((v,i)=>i%2?v:m(s,v))),w,col);};

const TAN='#eebf92',TAN_LINE='#8a4a24',CURL_CAP=PRINT_CAST.Frodo.hair.cap;
const Sam=design('Sam',{
  skin:TAN,shade:['#d99a68','#a5633a'],cloth:{col:'#8a5426',edge:'#d39a58',cuff:'#e6cf9e'},
  // Freckles from the garden
  face:{marks:K=>{const {c}=K;c.fillStyle='#a5633a';for(let i=0;i<46;i++){const u=(i+rnd(i))/46,x=372+u*332,y=694+34*Math.abs(u-.5)+(rnd(i+50)-.5)*66;c.beginPath();c.arc(x,y,1.8+1.6*rnd(i+20),0,7);c.fill();}
    both(K,[[488,772,468,790,456,812,460,838]],2.4,TAN_LINE);}},
  hair:{base:'#6b4320',strands:['#8f5f30','#4b2c12','#a5713c'],shine:['#b98148','#d0a066','#8f5f30'],capCol:'#4b2c12',gloss:.14},side:{capCol:'#6b4320'},
  wear:K=>{
    const {fill,line,pen}=K;drawInkCoat(K,{col:'#8a5426',edge:'#d39a58',seam:false});waistcoat(K,{col:'#e0ae35',edge:'#f7dc86',button:'#8a5426'});
    drawInkNeck(K,{skin:TAN,tone:TAN_LINE,wide:1.12});collar(K,'#e6cf9e','#8a6a3a');
    // The straps of the pack he carries for Frodo
    for(const s of [0,1]){const X=x=>m(s,x),p=`M${X(232)} 1096L${X(318)} 1066C${X(368)} 1230 ${X(384)} 1420 ${X(372)} 1640L${X(330)} 2600H${X(226)}L${X(272)} 1640C${X(284)} 1430 ${X(278)} 1260 ${X(232)} 1096Z`;
      line(p,7,INK);fill(p,'#5f3a1e');
      for(let i=0;i<16;i++){const y=1112+i*44,v=Math.min(1,(y-1066)/480),x=302+62*Math.sin(v*1.57);pen([X(x),y,X(x+2),y+7,X(x+3),y+14,X(x+4),y+22],3.2,'#d39a58',.6,.6);}
      const b=`M${X(266)} 1392H${X(392)}V1466H${X(266)}Z`;line(b,17,INK);line(b,9,'#d8b04a');}
  }});

const Frodo=design('Frodo',{
  skin:'#fbeee4',shade:['#e6bfa6','#a86a54'],cloth:{col:'#2c7566',edge:'#93cdb8',cuff:'#f3eee2'},
  face:{marks:(K,p)=>{const d=p.open*24;K.pen([541,886+d,538,895+d,540,905+d,542,915+d],3.2,'#a86a54',.4,.1);}},
  hair:{base:'#3c2010',strands:['#5e3519','#25120a','#734522'],shine:['#8a5830','#a9713f','#5e3519'],capCol:'#25120a',cap:CURL_CAP,gloss:.14},side:{capCol:'#3c2010'},
  wear:K=>{
    drawInkCoat(K,{col:'#2c7566',edge:'#93cdb8',seam:false});waistcoat(K,{col:'#b3332f',edge:'#ea8a76',button:'#e2b43c'});
    drawInkNeck(K,{skin:'#fbeee4',tone:'#a86a54',wide:.94});collar(K,'#f3eee2','#9a94a0');
    drawLeafBrooch(K);
  }});

const HAT='#3560b4',HAT_EDGE='#9dbbf0',WHITE={base:'#e4e3e4',strands:['#a9a8b2','#f6f5f3','#83828e','#ffffff'],shine:['#ffffff','#f6f5f3','#cfced6'],gloss:.2};
const Gandalf=design('Gandalf',{
  shade:['#dcb7a0','#8a5a48'],strong:true,nape:'#a9a8b2',cloth:{col:'#8b8f99',edge:'#d5d9e0',cuff:'#b9bec8'},
  face:{brow:{...PRINT_CAST.Gandalf.face.brow,hair:WHITE},marks:K=>{lines(K,[[448,488,500,478,590,478,634,488]],1.8,'#8a5a48');both(K,[[384,622,366,626,356,634,348,644],[382,634,366,642,356,654,350,664],[480,668,452,686,424,682,404,664],[470,682,448,698,424,694,410,680]],2,'#8a5a48');}},
  hair:WHITE,side:{capCol:'#a9a8b2'},
  behind:({fill,line})=>{const p='M150 452C300 380 780 380 930 452C1010 500 900 560 540 560C180 560 70 500 150 452Z';line(p,8,INK);fill(p,HAT);},
  wear:K=>{
    const {fill,line,inside,pen}=K;drawInkCoat(K,{col:'#8b8f99',edge:'#d5d9e0'});drawInkNeck(K);
    const p='M338 1070C420 1170 470 1200 548 1214C630 1200 690 1160 754 1062L806 1130C740 1270 640 1330 548 1336C450 1330 340 1270 284 1134Z';
    line(p,7,INK);fill(p,'#dfe5f0');inside(p,()=>{for(const q of [[330,1120,400,1220,470,1260,548,1272],[548,1272,640,1262,710,1210,776,1112],[312,1150,390,1262,470,1304,540,1308]]) pen(q,3,'#7a86a4',.2,.05);});
  },
  over:(K,p)=>{
    const {fill,line,inside,pen}=K,b=4*Math.sin(p.t*1.3)*p.wind;
    const cone=`M300 446C360 300 420 120 520 ${20+b}C560 ${-40+b} 640 ${-60+b} 716 ${-10+b}C668 ${10+b} 650 60 668 130C700 260 740 340 790 446C650 500 430 500 300 446Z`;
    line(cone,8,INK);fill(cone,HAT);inside(cone,()=>{
      lines(K,[[404,440,440,320,480,220,520,120],[500,460,520,350,540,250,556,170],[606,460,610,370,612,300,624,230],[694,450,682,390,668,330,656,290]],4,INK);
      pen([540,140,600,172,640,166,676,142],7,INK);pen([506,250,580,290,650,284,706,250],6,INK);
      pen([752,400,722,330,694,250,676,180],11,HAT_EDGE,.15,.03);pen([700,-2,672,8,656,40,656,84],8,HAT_EDGE,.2,.03);
      pen([300,424,430,476,650,476,790,424],5,INK,.8,.8);});
    const brim='M96 452C160 402 262 398 306 432C430 486 660 486 782 430C840 398 940 404 988 456C1000 506 800 560 540 560C280 560 80 508 96 452Z';
    line(brim,8,INK);fill(brim,HAT);inside(brim,()=>{lines(K,[[150,470,280,520,400,540,520,544],[930,474,830,520,720,540,620,546]],4,INK);pen([820,424,880,414,930,424,966,452],10,HAT_EDGE,.15,.03);});
    pen([306,432,430,486,660,486,782,430],6,INK);
  }});

const GOLDEN={base:'#d2a031',strands:['#a87418','#ecc65a','#8a5c12','#f5da84'],shine:['#fff0b0','#f9e08a','#ffffff'],gloss:.16};
const Galadriel=design('Galadriel',{
  skin:'#fbf3ee',shade:['#e8c8b8','#a87868'],nape:'#a87418',cloth:{col:'#f2f2f6',edge:'#c3cbe0',fold:'#7c84a4',cuff:'#e3bd48'},
  face:{marks:null,mouth:{...PRINT_CAST.Galadriel.face.mouth,lip:'#c0606a'}},
  hair:{...GOLDEN,capCol:'#a87418'},side:{capCol:'#a87418'},
  wear:K=>{
    const {fill,line,pen}=K;drawInkCoat(K,{col:'#f2f2f6',edge:'#c3cbe0',fold:'#7c84a4',seam:false});drawInkNeck(K,{skin:'#fbf3ee',tone:'#a87868',wide:.9});
    const p='M330 1068C400 1190 470 1260 548 1290C630 1260 700 1180 760 1060L792 1084C734 1236 640 1316 548 1350C450 1316 358 1240 298 1090Z',bare='M400 1078C380 1090 372 1096 366 1100L548 1330 722 1100C712 1096 700 1088 684 1078Z';
    fill(bare,'#fbf3ee');pen([634,1070,622,1112,600,1152,572,1192],2.4,'#a87868',.05,.02);line(p,7,INK);fill(p,'#e3bd48');
    for(let i=0;i<17;i++){const u=i/16,x=328+u*442,y=1092+Math.sin(u*Math.PI)*226-Math.abs(u-.5)*10;pen([x-7,y,x-3,y-8,x+3,y-8,x+7,y],3.2,'#8a5c12');}
  }});

const SLIME='#d5dcc4',SLIME_LINE='#66755a';
const Gollum=design('Gollum',{
  skin:SLIME,shade:['#b3bf9e','#7d8c6c'],cloth:{col:SLIME,edge:SLIME,bare:true},
  face:{marks:K=>{lines(K,[[420,470,480,456,600,456,662,472],[428,488,486,474,594,474,654,490],[440,506,492,494,588,494,640,508]],2.2,SLIME_LINE);
    both(K,[[404,520,388,484,396,444,386,404],[386,744,404,772,424,790,438,816],[484,770,462,792,450,816,454,846]],2.6,SLIME_LINE);}},
  hair:{base:'#1a1716',strands:['#2f2926','#0d0b0b'],shine:['#4a423d'],edge:2},
  side:{marks:K=>lines(K,[[732,450,700,440,664,444,634,458],[728,474,700,464,664,468,640,480],[600,470,574,430,590,390,568,350],[640,730,626,764,622,800,634,836]],2.4,SLIME_LINE)},
  wear:(K,p0)=>{
    const {c,fill,line,inside,pen}=K;c.translate(0,-60);
    const a=K.neck??0,b=a*.6,p=`M110 2600C70 1640 90 1330 180 1230C260 1160 400 1150 452 1070C${474+b*.5} 1000 ${472+b} 940 ${462+a} 860H${622+a}C${612+b} 940 ${610+b*.5} 1000 632 1070C680 1150 830 1160 900 1230C1000 1330 1010 1640 970 2600Z`;
    line(p,8,INK);fill(p,SLIME);
    // From the side the neck starts further back, under the skull
    if(p0.view){const X=x=>p0.view>0?x:1080-x,nape=`M${X(434)} 920C${X(446)} 990 ${X(452)} 1050 ${X(420)} 1108L${X(560)} 1130V920Z`;fill(nape,SLIME);pen([X(434),920,X(446),990,X(452),1050,X(420),1108],5,INK,.8,.3);}
    inside(p,()=>{for(const s of [-1,1]){const X=v=>540+s*v;
      // Collarbone, the cords of the neck and every rib
      pen([X(26),1172,X(120),1140,X(220),1176,X(328),1212],5,INK,.2,.03);pen([X(66),1010,X(58),1070,X(40),1120,X(18),1160],3.6,INK,.1,.05);
      for(let i=0;i<7;i++) pen([X(26),1270+i*86,X(110),1250+i*90,X(220),1290+i*92,X(286),1366+i*92],4.4,SLIME_LINE,.1,.03);}
      pen([540,1190,535,1400,545,1660,540,1980],3.6,SLIME_LINE,.2,.05);});
  }});

const king=PRINT_CAST['King of the Dead'];
const King=design('King of the Dead',{
  skin:'#f1eee6',shade:['#c9c2b4','#7d776c'],strong:true,nape:'#6d6a66',cloth:{col:'#8d8a86',edge:'#d8d5cc',cuff:'#b9b2a2'},
  face:{marks:K=>{lines(K,[[444,492,492,484,590,484,636,492],[456,508,496,500,586,500,624,508]],2,'#6a645a');both(K,[[366,730,388,752,404,782,412,816],[486,772,466,794,454,820,458,850]],2.8,'#6a645a');}},
  hair:{base:'#6d6a66',strands:['#8f8c86','#4b4946','#a9a69e'],shine:['#c9c6bc','#e4e1d6'],capCol:'#4b4946',gloss:.14},side:{capCol:'#6d6a66'},
  wear:K=>{
    const {line,fill,pen,lock}=K;drawInkCoat(K,{col:'#8d8a86',edge:'#d8d5cc'});drawInkNeck(K,{skin:'#f1eee6',tone:'#6a645a',wide:1.06});
    for(let i=0;i<44;i++){const u=i/43,x=250+u*590,y=1092+Math.sin(u*Math.PI)*120;lock([x,y-26,x+(u-.5)*30,y+20,x+(u-.5)*70,y+60,x+(u-.5)*120+16*Math.sin(i*2.1),y+118+20*rnd(i)],34,i+160,{base:'#a39d92',strands:['#c4beb2','#6d6a66'],shine:['#e4e1d6'],edge:5,gloss:.1});}
    const torc='M392 1070C420 1170 480 1206 546 1208C616 1206 676 1168 704 1066';line(torc,38,INK);line(torc,27,'#cfc8b6');
    for(let i=0;i<19;i++){const a=Math.PI*(.93-i*.047),x=547+Math.cos(a)*158,y=1066+Math.sin(a)*140;pen([x-12,y-12,x-3,y-5,x+4,y+5,x+12,y+12],4,INK);}
  },
  over:(K,p)=>{
    const {c,fill,line,inside,pen}=K,crown='M318 452C360 388 450 362 540 362C634 362 722 388 764 452L782 330L716 352L690 214L628 312L544 150L456 312L392 214L366 352L300 330Z';
    line(crown,9,INK);fill(crown,'#b4b4b0');inside(crown,()=>{lines(K,[[350,420,356,390,352,370,358,340],[440,372,436,350,442,330,438,310],[540,350,546,300,540,260,544,200],[640,372,646,350,640,330,644,306],[728,420,724,392,728,370,722,346]],3,INK);pen([318,440,420,350,660,350,764,440],5,INK,.5,.5);pen([770,350,742,372,726,392,716,416],6,'#efeee6',.2,.05);});
    // Cold fire where his eyes were
    if(p.alive) return;
    const k=Math.min(1,p.lid),eye=(X,Y,rx)=>{for(const [r,col] of [[1,INK],[.56,'#a9b8b0'],[.3,'#ffffff']]){const e=new Path2D();e.ellipse(X,Y,rx*r,34*r*(r<1?k:1),0,0,7);fill(e,col);}};
    if(p.view) eye(p.view>0?684:396,614+p.gazeY*9,34);else for(const x of [450,630]) eye(x+p.look*17+p.gazeX*22,616+p.gazeY*13,54);
  }});

/** Treebeard and Sauron draw themselves, so their designs stay and only the pen flattens them. map turns
 * one of their colours into another; null leaves that shape out, which is how the shadow side goes. */
function flatten(ctx,{map,rim}) {
  const K=inkPen(ctx,{plain:true}),{fill,line,pen,lock}=K,to=col=>col in map?map[col]:col;
  return {...K,light:()=>{},soft:()=>{},glow:(x,y,rx,ry,col,a,rot)=>{if(rx<=30&&rx===Math.abs(rx)) K.c.save(),K.fill((()=>{const e=new Path2D();e.ellipse(x,y,rx*.7,ry*.7,rot??0,0,7);return e;})(),to(col)),K.c.restore();},
    fill:(d,col)=>{const own=typeof d==='string'&&map.shape?.find(([test])=>test.test(d)),v=own?own[1]:to(col);if(v) fill(d,v);},
    line:(d,w=3,col=INK)=>{if(w===16||w===17) line(d,rim.w,rim.col);else line(d,Math.min(w,8),to(col)??INK);},
    pen:(q,w,col=INK,a,b)=>{const v=(map.pen??{})[col]??to(col);if(v) pen(q,Math.min(w,map.thin??5),v,a,b);},
    lock:(q,w,n,set={})=>lock(q,w,n,{...set,edge:4,...map.moss})};
}
/** Treebeard's beard in ink: one solid mass that grows from the jaw and parts round the mouth, then the
 * moustache over it. Its tips trail behind the head; p.gust throws them. */
function drawInkBeard(K,p) {
  const {c,fill,line,inside,pen}=K,look=p.look+(p.view||0)*2.4,o=p.open*62,swing=i=>(8*Math.sin(p.t*1.5+i*1.1)+4*Math.sin(p.t*2.7+i))*p.wind-p.gust*46;
  c.save();c.translate(540+p.x+look*8,1010+p.y+2.4*Math.sin(p.t*1.2));c.rotate(p.tilt*.7);c.translate(-540+look*19,-1010);
  // Tips from the left cheek to the right, and the notches between them
  const tips=[[338,1200],[376,1330],[432,1452],[494,1548],[552,1630],[606,1530],[664,1440],[712,1318],[750,1190]].map(([x,y],i)=>[x+swing(i)*(.35+(y-1150)/480),y+o*.5]);
  const notch=tips.slice(1).map(([x,y],i)=>[mix(tips[i][0],x,.5)+(i<4?10:-10),Math.min(tips[i][1],y)-78]);
  let d=`M316 792C292 900 296 1070 ${tips[0][0]} ${tips[0][1]}`;
  notch.forEach(([x,y],i)=>{const [a,b]=tips[i+1];d+=`Q${x-4} ${y+34} ${x} ${y}Q${mix(x,a,.35)-8} ${mix(y,b,.55)} ${a} ${b}`;});
  d+=`C790 1070 790 900 762 792C742 872 706 920 652 ${948+o*.4}C620 ${962+o*.9} 580 ${950+o} 540 ${946+o}C500 ${950+o} 460 ${962+o*.9} 428 ${948+o*.4}C376 920 338 872 316 792Z`;
  line(d,18,INK);fill(d,'#a3ab9a');
  inside(d,()=>{
    // Every other lock lighter, then the strands that run down each one
    tips.forEach(([x,y],i)=>{const a=(i-4)/4,X=540+a*190,Y=930+o*(1-Math.abs(a)*.6)-110*a*a;
      if(i%2===0) pen([X,Y,mix(X,x,.2)+a*40,mix(Y,y,.35),mix(X,x,.8)+a*26,mix(Y,y,.7),x,y+6],66,'#c3cab6',.5,.02);
      for(let n=0;n<5;n++){const k=(n-2)*15,r=rnd(i*7+n);pen([X+k,Y+20*r,mix(X,x,.2)+a*40+k*1.1,mix(Y,y,.35),mix(X,x,.8)+a*26+k*.7,mix(Y,y,.68),x+k*.15,y-20-70*r],n===2?6:4.5,n===2?INK:n%2?'#767f6c':'#eef0e2',.1,.02);}});});
  // The moustache: two halves from under the nose, hanging past the corners of the mouth
  for(const s of [-1,1]){const X=v=>540+s*v,w=swing(s+3)*.5,t=1120+o*.45,m=`M${X(3)} 852C${X(46)} 838 ${X(104)} 846 ${X(134)} 902C${X(162)} 960 ${X(166)} 1040 ${X(150)+w} ${t}C${X(138)} ${t-70} ${X(120)} 990 ${X(98)} ${944+o*.2}C${X(74)} 902 ${X(38)} 888 ${X(3)} 884Z`;
    line(m,14,INK);fill(m,'#c3cab6');inside(m,()=>{for(let n=0;n<5;n++){const k=n*9;pen([X(10),858+n*6,X(70+k*.2),848+k,X(142-k),900+k,X(152-k*.4)+w,t-20-n*22],n===2?5.5:4.5,n===2?INK:n%2?'#eef0e2':'#767f6c',.2,.02);}});}
  c.restore();
}
/** Treebeard without parts of the older drawing: its beard, and his arms when a picture draws its own (arms:false). */
function clear(K,p) {
  const arm=d=>p.arms===false&&typeof d==='string'&&/^M(730|350) 1090C/.test(d),twig=(q,w)=>w===7&&q[0]>=330&&q[1]>=860&&q[7]-q[1]>100;
  return {...K,lock:()=>{},fill:(d,...a)=>{if(!arm(d)) K.fill(d,...a);},line:(d,...a)=>{if(!arm(d)) K.line(d,...a);},inside:(d,fn)=>{if(!arm(d)) K.inside(d,fn);},pen:(q,w,...a)=>{if(!twig(q,w)) K.pen(q,w,...a);}};
}
const mix=(a,b,v)=>a+(b-a)*v;
const ownTreebeard=PRINT_CAST.Treebeard.own,ownSauron=PRINT_CAST.Sauron.own;
const BARK='#8f9870',Treebeard={...PRINT_CAST.Treebeard,skin:'#8a5c38',shade:['#74492a','#4c2d18'],arm:createInkArm({col:'#8a5c38',edge:'#8a5c38',bare:true,nail:'#b98858',skin:'#8a5c38',shade:['#74492a','#4c2d18']}),
  own:(K,p)=>{const F=flatten(K.c,{rim:{w:9,col:INK},map:{'#8a8c62':BARK,'#15160e':null,'#e9c33a':null,'#6d4526':'#8a5c38','#99996c':'#a2aa82','#a9a878':'#a2aa82','#585b3c':'#a2aa82','#4f7a3a':'#5c9145','#2c5230':'#467a3c','#c9c894':'#c4cba2','#4c5034':'#5f6848',
    pen:{'#15160e':'#5f6848','#a8743c':'#b98858'},shape:[[/^M500 540H532/,null],[/^M(522|558) 566C/,'#4f5a3c'],[/^M-[\d.]+ 0Q0/,'#5c9145']],thin:5.5,moss:{base:'#a3ab9a',strands:['#c3cab6','#767f6c','#dde1d0'],shine:['#eef0e2','#dde1d0'],gloss:.14}}});ownTreebeard(clear(F,p),p);drawInkBeard(F,p);}};
const IRON='#3a3742',BRONZE='#b98a3c',Sauron={...PRINT_CAST.Sauron,skin:IRON,shade:['#2a2732','#6f6a7c'],grip:{fingers:3,nail:BRONZE},arm:createInkArm({col:IRON,edge:'#6f6a7c',cuff:BRONZE,skin:IRON,shade:[IRON,IRON]}),
  own:(K,p)=>ownSauron(flatten(K.c,{rim:{w:14,col:'#8f8a9c'},map:{'#120e14':IRON,'#f6c41c':null,'#6a4a10':null,'#7a3a06':null,'#d9281e':null,'#ffe58c':BRONZE,'#4a3c54':'#6f6a7c','#5a2408':'#6f6a7c','#6a2024':INK,'#050305':INK,'#3a1014':INK,'#7c1a1c':INK,'#8a3a2c':'#6f6a7c','#2a2030':'#55515f',
    pen:{'#f6c41c':BRONZE},thin:6}}),p)};

/** The cast in flat ink, ready for drawPrintPerson. Retro print stories use these; PRINT_CAST holds the faces,
 * hair, gestures and stances they are built on. */
export const INK_CAST={Sam,Frodo,Gandalf,Aragorn:ARAGORN_INK,Galadriel,Gollum,'King of the Dead':King,Treebeard,Sauron};
/** One person in flat ink, by name. Same space and pose fields as drawPrintPerson. */
export function drawInkPerson(ctx,name,pose={}) {
  if(!Object.hasOwn(INK_CAST,name)) throw new RangeError(`No ink design for ${name}`);
  drawPrintPerson(ctx,INK_CAST[name],pose);
}
