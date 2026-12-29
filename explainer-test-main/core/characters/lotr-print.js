import {PRINT,createPrintPen,moveTorso,drawPrintNeck,drawPrintCoat,scatter as rnd} from '../runtime/taisho-print.js';

/* The LOTR cast in the retro print look, following the books where they describe someone:
 * curly hair for hobbits, Frodo fair with a cleft chin. So the two never look alike, Sam has our own
 * additions: short sandy curls, tan and freckles, earthy clothes and pack straps; Gandalf in a blue hat, grey cloak and
 * silver scarf with dark eyes; Aragorn grey-eyed, dark hair flecked with grey, wearing
 * the green Elessar; Galadriel golden-haired in white. The books never describe Sauron's
 * armour, so his is invented; only his yellow cat-slit eyes rimmed with fire are theirs. Each entry is a design for drawPrintPerson:
 * face, hair locks, clothes and sleeve. Locks are [start, two handles, end], width. */
const {ink:INK,gold:GOLD}=PRINT;
const flip=list=>list.map(([q,w,own])=>[q.map((v,i)=>i%2?v:1080-v),w,own]);
const both=list=>[...list,...flip(list)];

function collar(K,{wide=1,col='#f7f3ea',flat=false}={}) {
  const {c,fill,line,inside,pen,glow}=K;
  c.save();c.translate(540,0);c.scale(wide,1);c.translate(-540,0);
  for(const [p,s] of [['M372 1030L330 1078 452 1290 548 1168C480 1130 420 1090 372 1030Z',0],['M714 1026L762 1070 660 1290 548 1168C620 1130 670 1088 714 1026Z',1]]){
    fill(p,col);inside(p,()=>{if(s){if(flat) K.light([746,1030,722,1110,676,1190,634,1262],[[680,1310],[800,1080]],{n:8,len:13,w:2.6,dir:[.9,.5]});else glow(720,1120,90,130,GOLD,.9);}
      for(let i=0;i<12;i++){const x=s?740-i*15:352+i*15,d=s?-1:1;pen([x,1080+i*4,x+d*14,1120+i*5,x+d*20,1160+i*5,x+d*32,1200+i*7],2,'#8a8794');}});
    line(p,4.5);
  }
  c.restore();
}
function strap(K) {
  const {fill,line,inside,pen}=K,p='M236 1092L318 1062 1203 2600H1102Z';
  fill(p,'#7a3c14');inside(p,()=>{fill('M236 1092L264 1082 1142 2600H1102Z','#1e0b04');
    for(let i=0;i<64;i++){const x=298+i*12.4*1.14,y=1080+i*23;pen([x,y,x+3,y+6,x+6,y+11,x+9,y+16],3,GOLD);}});
  line(p,5);
}
/** A gardener's shirt, open at the neck: rough cloth, no collar points. */
function openShirt(K) {
  const {fill,line,inside,pen}=K;
  for(const p of ['M378 1030C352 1048 344 1072 356 1098C410 1190 470 1250 540 1296L552 1236C480 1180 420 1110 378 1030Z','M708 1026C738 1044 748 1070 738 1096C690 1190 620 1250 540 1296L552 1236C616 1180 672 1110 708 1026Z']){
    fill(p,'#d8b67c');inside(p,()=>{for(let i=0;i<30;i++){const x=350+i*13.4,y=1060+Math.sin(i/29*3.14)*170;pen([x,y-20,x+4,y,x+7,y+20,x+9,y+44],2,'#8a6230');}});line(p,4.5);
  }
}
/** Both straps of the pack he carries for Frodo, stitched, with a buckle each. */
function packStraps(K) {
  const {c,fill,line,inside,pen}=K;
  for(const s of [0,1]){
    c.save();if(s){c.translate(1088,0);c.scale(-1,1);}
    const p='M232 1096L322 1062C372 1230 384 1420 372 1640L330 2600H226L272 1640C284 1430 278 1260 232 1096Z';
    fill(p,'#5a2a10');inside(p,()=>{fill('M220 1100L254 1088C300 1260 306 1430 294 1640L250 2600H210Z','#1e0b04');
      for(let i=0;i<36;i++){const y=1084+i*36,x=(y<1640?306+52*Math.sin((y-1060)/370):356-(y-1640)*.044)-6;pen([x,y,x+1,y+6,x+1,y+11,x+1,y+17],3.4,GOLD);}});line(p,5);
    const b='M266 1392H394V1470H266Z';line(b,20,INK);line(b,11,'#d9a21b');c.restore();
  }
}
/** The open front of a coat, showing what is worn beneath. */
function front(K,{col,dark,button=GOLD,wide=1}) {
  const {c,fill,line,inside,pen}=K,p='M452 1270L548 1168 660 1270C690 1500 700 1720 690 2600H410C400 1720 410 1500 452 1270Z';
  c.save();c.translate(540,0);c.scale(wide,1);c.translate(-540,0);
  fill(p,col);inside(p,()=>{fill('M400 1200H480C450 1500 470 1760 456 2600H400Z',dark);
    for(let i=0;i<14;i++) pen([470+i*15,1250+rnd(i)*80,466+i*15,1400,462+i*16,1560,456+i*16,1700+rnd(i+2)*200],2.4,dark);
    pen([548,1180,556,1440,556,1700,552,2000],5);
    if(button) for(let i=0;i<6;i++){c.fillStyle=INK;c.beginPath();c.arc(578,1290+i*112,15,0,7);c.fill();c.fillStyle=button;c.beginPath();c.arc(578,1290+i*112,11,0,7);c.fill();pen([570,1286+i*112,573,1281+i*112,578,1279+i*112,583,1280+i*112],3,'#fff7c8');}});
  line(p,5);c.restore();
}

/** Pen hatching that models a face in place of soft shading: under the cheekbones, at the temples, beside
 * the nose and along the jaw, with creases on the brow. Each part is 0-1; col is the ink.
 * Set face.hatched as well, so the usual cheek lines are left out. */
function hatch({pen},{cheek=1,temple=1,nose=1,brow=0,jaw=0,w=1.5,col='#2a1410',out=0}={}) {
  for(const s of [0,1]){
    const q=a=>a.map((v,i)=>i%2?v:s?1080-v:v),many=(n,k,fn)=>{for(let i=0;i<Math.round(n*k);i++) fn(i,rnd(i+s*50));};
    // Separate strokes, each starting lower than the last, so they stay lines and never pile into a scar.
    many(19,cheek,(i,v)=>{const x=354-out+i*2.4,y=716+i*8,l=(62-i*2.2)*(.75+.4*v);pen(q([x,y,x+l*.35,y+l*.2,x+l*.7,y+l*.46,x+l,y+l*.8]),w,col,.5,.05);});
    many(16,temple,(i,v)=>{const x=358-out*.4+i*.6,y=500+i*7,l=22+16*v;pen(q([x,y,x+l*.35,y+3,x+l*.7,y+7,x+l,y+13]),w*.9,col,.5,.05);});
    many(8,nose,i=>pen(q([512-i*1.2,640+i*9,507-i*1.4,645+i*9,502-i*1.6,651+i*9,496-i*1.8,658+i*9]),w*.8,col,.4,.05));
    many(13,jaw,(i,v)=>{const x=404+i*8,y=846+i*6,l=16+12*v;pen(q([x,y,x+3,y+l*.35,x+5,y+l*.7,x+6,y+l]),w*.85,col,.05,.5);});
  }
  for(let i=0;i<Math.round(4*brow);i++) pen([440+i*6,488+i*15,490,480+i*15,590,480+i*15,640-i*6,488+i*15],w,'#7c4a3a');
}

/** A few days' stubble, a chosen exception to following the books: short separate hairs on the lip, chin and jaw, thinning out up the cheeks.
 * S is the profile's measurements when the face is seen from the side. */
function stubble({pen,soft},p,{S=null,amount=1,col='#2c1d1a'}={}) {
  const drop=p.open*46;
  // How far each point is inside the bearded area, in print units; below 0 is bare skin.
  const depth=S?(x,y)=>x>704&&y<S.my-18?Math.min(y-S.by-10,x-706):x>686?y-S.lo-44:y-(S.lo+22-(686-x)*.95)
    :(x,y)=>{const d=Math.abs(x-541);return y<830?d<80&&y<812?Math.min(y-774,80-d,d-7):d>84?y-(846-(d-84)*1.25):-1:d<74?y-(874+drop):y-(858-(d-74)*1.25);};
  if(S) soft(`M560 ${S.chin-190}C600 ${S.lo+10} 650 ${S.lo+40} 760 ${S.lo+52}V${S.chin+20}H540Z`,'#6a5a5c',16,.2*amount);
  else soft(`M366 760C400 850 450 890 541 ${884+drop}C632 890 682 850 716 760V1010H366Z`,'#6a5a5c',18,.2*amount);
  for(let r=0;r<24;r++) for(let k=0;k<30;k++){
    const i=r*30+k,x=(S?536:362)+k*(S?7.6:12.2)+(r%2)*5+9*rnd(i),y=(S?S.by+6:704)+r*(S?9:11.5)+8*rnd(i+400),deep=depth(x,y);
    if(deep<0||rnd(i+900)>Math.min(1,.25+deep/60)*amount) continue;
    const l=5+5*rnd(i+70),out=(S?-.5:(x-541)/260)+.5*(rnd(i+30)-.5);
    pen([x,y,x+out*l*.35,y+l*.35,x+out*l*.7,y+l*.7,x+out*l,y+l],1.5+.7*rnd(i+11),col,.3,.08);
  }
}

// Curls: short locks that hook back on themselves.
const CURLS=[[[560,240,400,170,270,300,330,420],96],[[620,240,780,170,850,300,770,410],96],[[430,300,290,320,270,470,350,500],78],[[690,300,820,330,830,460,750,500],78],
        [[380,430,280,470,290,600,360,590],62],[[720,430,820,470,810,600,738,594],62],[[372,540,300,590,320,690,372,668],46],[[736,540,800,590,786,690,730,664],44],
        [[560,250,430,260,360,400,440,470],84],[[620,250,740,270,760,420,680,470],82],[[500,300,390,390,400,520,480,508],66],[[660,300,740,390,720,520,650,506],64],
        [[570,270,480,330,480,480,560,500],66],[[600,270,680,350,650,500,574,480],58],[[560,236,470,176,384,220,372,320],70],[[570,236,660,170,740,220,736,320],70],[[520,250,560,186,650,190,668,262],50]];
// The same curls from the side, facing right: round the skull from brow to nape, then a second layer.
/** Frodo's curls: the same crown, looser, with stray ends flicking out all round. */
const LOOSE=[...Array.from({length:15},(_,i)=>{const a=-3.5+i*.275,d=Math.cos(a)<0?-1:1,v=rnd(i+9),x=545+Math.cos(a)*196,y=420+Math.sin(a)*176;
  return [[x-d*30,y,x+d*34,y-40-20*v,x+d*(66+26*v),y+10,x+d*(38+30*v),y+58+26*v],34+12*v];}),...CURLS];
const SIDE_CURLS=[...Array.from({length:13},(_,i)=>[1,-.5-i*.345]),...Array.from({length:9},(_,i)=>[.74,-.62-i*.4])].map(([k,a],i)=>{
  const at=(r,g)=>[520+212*r*k*Math.cos(g),440+(Math.sin(g)>0?330:225)*r*k*Math.sin(g)];
  return [[...at(.3,a+.25),...at(1.02,a+.3),...at(1.28,a-.12),...at(.98,a-.4)],k<1?74:86];});
const SIDE_CAP='M728 392C712 268 640 198 550 198C390 198 316 330 320 560C326 700 370 800 432 850L486 800C470 700 480 620 540 580C610 560 670 490 728 392Z';
const SIDE_FRINGE=[[[600,240,690,230,770,330,738,440],72],[[580,250,660,290,730,370,690,478],66],[[560,270,620,340,660,420,624,520],62],[[540,330,580,420,600,500,566,600],54],[[520,440,540,520,570,580,548,668],44]];
const CURL_CAP='M340 560C290 420 330 250 460 205C590 170 730 200 772 330C796 420 770 520 740 580L706 470 600 420 470 430 380 480Z';
// Short, tight curls that sit close to the head and leave the forehead and ears clear.
const CROP_CAP='M344 560C318 440 340 320 440 268C520 232 640 236 700 286C764 344 768 460 742 566L716 500C690 440 640 414 560 410C470 408 400 430 376 500Z';
const CROP=[[230,204,8],[184,164,7],[128,122,5]].flatMap(([rx,ry,n],ring)=>Array.from({length:n},(_,i)=>{
  const u=(i+(ring%2?.5:.15)+.5*(rnd(i*3+ring*7)-.5))/n,a=-3.3+u*3.46,x=542+(rx-22)*Math.cos(a),y=486+(ry-12)*Math.sin(a),d=rnd(i*5+ring)<.22===i<n/2?1:-1,k=50+38*rnd(i+ring*9);
  return [[x-d*k*.5,y-k*.35,x+d*k*.5,y-k*1.05,x+d*k*1.15,y+k*.15,x+d*k*.1,y+k*.62],56+22*rnd(i*2+ring*11)];}))
  .concat([[404,430,-1,46],[462,398,-1,66],[536,404,1,50],[596,386,1,70],[668,418,1,54]].map(([x,y,d,k])=>[[x-d*k*.6,y-k*1.1,x+d*k*.7,y-k*1.2,x+d*k,y+k*.5,x-d*k*.1,y+k*.6],k+8]));
// The same crop from the side: rings of short curls over the skull, clear of the ear and the nape.
const SIDE_CROP_CAP='M722 420C716 300 650 212 552 210C400 206 324 330 326 560C330 650 352 716 390 770L452 716C458 640 470 590 520 566C600 540 668 500 722 420Z';
const SIDE_CROP=[[206,206,13,-.2,-4],[158,158,11,-.3,-4.1],[104,104,7,-.4,-4.1],[44,48,3,-.5,-4]].flatMap(([rx,ry,n,from,to],ring)=>Array.from({length:n},(_,i)=>{
  const a=from+(to-from)*(i+.35*rnd(i*3+ring*7))/(n-1),x=524+rx*.94*Math.cos(a),y=430+ry*.94*Math.sin(a)*(Math.sin(a)>0?1.35:1),d=rnd(i*5+ring)<.3?-1:1,k=44+26*rnd(i+ring*9);
  return [[x-d*k*.5,y-k*.3,x+d*k*.4,y-k*1.05,x+d*k*1.15,y+k*.1,x+d*k*.15,y+k*.66],52+18*rnd(i*2+ring*11)];}));
const TAN='#eebf92',SANDY={base:'#99602a',strands:['#c98c40','#6b3e14','#dca458','#4f2c0e'],shine:['#efc070','#ffe0a0','#fff0c8']};
const BROWN={base:'#3a1c0c',strands:['#6b3a18','#8a5424','#241006'],shine:['#c98a3a','#f0c060','#ffeab0']};
const BLACK={base:'#0d0709',strands:['#2a1510','#3b1e12','#050203'],shine:['#8a5a1c','#d9a02c','#ffe9a0']};
const SILVER={base:'#c9c6c4',strands:['#8d8a92','#eceae6','#5d5a66','#f7f3ea'],shine:['#ffffff','#f3dfa0','#e9c65a'],gloss:.3};
const IRON={base:'#4a4038',strands:['#7a6e62','#2a221c','#94887a','#1c1612'],shine:['#c8a878','#f0dcb0','#fff0d0'],gloss:.22};
const BLONDE={base:'#c98f1e',strands:['#8a5410','#e7b53a','#5e3508','#f3cf62'],shine:['#fff3b8','#ffe27a','#fffbe4'],gloss:.36};

export const PRINT_CAST={
  Sam:{
    rest:{worry:.22,smile:.25},build:{slim:1.12,long:.9},
    gestures:{refuse:{pose:'open'},offer:{pose:'cup'}},
    // Tanned and freckled from the garden, so he never passes for Frodo in a small panel.
    skin:'#e2a873',face:{skin:TAN,shape:{temple:196,cheek:238,cheekY:728,jaw:122,jawY:916,chin:944},chins:true,ears:'slight',fringe:'#a8683c',eye:{iris:['#6b3a14','#c98a3a','#2a1206','#3a1c08'],size:.84,tall:1.02,wide:1.06,tilt:-.07,gap:3,hood:.2},brow:{weight:1.7,near:-4,arch:-3,col:'#5a3010'},nose:{len:.84,wide:1.24,bulb:1,snub:.7,bridge:1.25},mouth:{wide:1.14,thick:.85,dy:-12,lip:'#b8705a'},blush:.14,hatched:true,ink:'#8a4a24',
      marks:K=>{const {c}=K;hatch(K,{cheek:.75,temple:.8,nose:.6,w:1.4,col:'#8a4a24',out:52});c.fillStyle='#9a5a2a';for(let i=0;i<46;i++){const u=(i+rnd(i))/46,x=372+u*332,y=694+34*Math.abs(u-.5)+(rnd(i+50)-.5)*66;c.globalAlpha=.35+.3*rnd(i+9);c.beginPath();c.arc(x,y,2.2+1.9*rnd(i+20),0,7);c.fill();}c.globalAlpha=1;}},
    hair:{...SANDY,base:'#7e4c20',gloss:.16,wide:1.06,cap:CROP_CAP,capCol:'#3a1c0a',seed:7,front:CROP},
    side:{cap:SIDE_CROP_CAP,front:SIDE_CROP},
    sleeve:{col:'#8c4a1a',dark:'#0f0806',fold:'#3a1a08',flat:true},cuff:'#d8b67c',
    wear:K=>drawPrintCoat(K,{col:'#8c4a1a',dark:'#0f0806',fold:'#3a1a08',shine:'#d08a3c',wide:1.17,flat:true},()=>{
      front(K,{col:'#d29a24',dark:'#4a2606',button:'#7a3c14'});drawPrintNeck(K,{skin:TAN,wide:1.1,flat:true});openShirt(K);packStraps(K);}),
  },
  Frodo:{
    stance:{tilt:.03,y:8},rest:{worry:.35,lid:1.06},build:{slim:.9,long:.98},
    gestures:{refuse:{pose:'shy',x:-34,y:64,angle:-.16,size:.94},offer:{pose:'cup',angle:.08,size:.94}},
    face:{shape:{temple:178,cheek:180,cheekY:698,jaw:84,jawY:888,chin:930},ears:'slight',eye:{iris:['#4a94c8','#c9f0ff','#143a66','#1d4f80'],size:.9,r:23,tall:1,wide:1.1,tilt:.03,gap:3,hood:.25},brow:{weight:.8,up:6,arch:4,col:'#3a1c0c'},nose:{len:.9,wide:.86,snub:.4,bridge:.9},folds:0,blush:.2,hollow:.2,hatched:true,marks:K=>{hatch(K,{cheek:.6,temple:.7,nose:.5,w:1.2,col:'#7c4436'});K.soft('M536 884L532 912H550L546 884Z','#a8604a',4,.75);K.pen([541,884,539,893,540,902,542,911],2.6,'#5a2c22');},mouth:{lip:'#b8685a',wide:.92,dy:-8}},
    hair:{...BROWN,base:'#2c140a',gloss:.16,wide:.98,cap:CURL_CAP,capCol:'#180a05',
      front:LOOSE},
    side:{cap:SIDE_CAP,front:[...SIDE_CURLS,...SIDE_FRINGE,[[500,520,480,640,520,700,490,790],52],[[470,560,420,680,450,760,430,850],52]]},
    sleeve:{col:'#23564e',dark:'#0b0708',fold:'#0c2622',flat:true},
    wear:K=>drawPrintCoat(K,{col:'#23564e',dark:'#0b0708',fold:'#0c2622',shine:'#6fae9a',wide:.98,flat:true},()=>{
      front(K,{col:'#9a1a1e',dark:'#0b0708'});drawPrintNeck(K,{wide:.92,flat:true});collar(K,{flat:true});
      const {fill,line,pen,c}=K;
      // Leaf brooch
      fill('M548 1150C500 1176 500 1236 548 1276C598 1236 598 1176 548 1150Z','#4f9a3c');line('M548 1150C500 1176 500 1236 548 1276C598 1236 598 1176 548 1150Z',5);
      pen([548,1156,544,1190,546,1230,548,1270],4,'#eef2f8',.4,.3);for(let i=0;i<4;i++) for(const s of [-1,1]) pen([547,1186+i*18,547+s*8,1180+i*18,547+s*16,1174+i*18,547+s*24,1170+i*18],2.6,'#eef2f8');
    }),
  },
  Gandalf:{
    stance:{lean:.018,chin:74},rest:{brow:-.35,lid:.9},build:{slim:.94,long:1.14,knuckle:.16},
    gestures:{refuse:{pose:'warn',x:6,y:-34,angle:.1,size:1.02},offer:{pose:'cup',angle:-.08}},
    face:{shape:{temple:176,cheek:178,cheekY:724,jaw:104,jawY:900,chin:940},eye:{iris:['#3a2a22','#8a6a4c','#120a08','#1c100c'],size:.82,wide:1.08,shade:.9,hood:1,tilt:-.1,bags:1,gap:-2},brow:{hair:SILVER,weight:1.5,up:4},folds:2,hollow:.6,blush:0,hatched:true,ink:'#5a3428',fringe:'#b88a78',nose:{len:1.17,wide:1.2,hook:1,bulb:.55,bridge:1.2},
      marks:K=>{const {pen}=K;hatch(K,{cheek:.9,temple:1,nose:1,w:1.4,col:'#5a3428'});for(const s of [0,1]){const m=x=>s?1080-x:x;for(let i=0;i<4;i++) pen([m(384-i*3),622+i*9,m(368-i*2),624+i*13,m(358),630+i*16,m(350),640+i*19],2.2,'#8c5a48');for(let i=0;i<3;i++) pen([m(486-i*8),662+i*11,m(456),680+i*12,m(424),676+i*12,m(404+i*6),656+i*14],1.9,'#a8705a');}}},
    hair:{...SILVER,seed:40,
      back:both([[[470,420,300,520,250,820,300,1180],110],[[440,440,240,600,220,900,220,1090],90],[[480,440,350,620,330,900,372,1240],90]]),
      front:both([[[404,430,336,520,336,680,326,880],58],[[384,430,300,560,300,760,268,960],52],[[392,560,352,680,352,820,384,960],50,{root:.05}]]),
      beard:[...both([[[366,640,330,880,390,1160,430,1420],104,{root:.04}],[[400,740,370,960,430,1220,470,1520],100,{root:.04}]]),[[540,836,500,1040,560,1300,540,1640],130,{root:.2}],...both([[[470,810,440,1040,490,1300,506,1590],96,{root:.1}]])],
      tache:both([[[536,776,470,770,400,860,402,1010],50,{root:.12}],[[538,782,484,790,440,900,452,1040],36,{root:.1}]]),
      beardSet:{seed:80,shineAt:.12}},
    side:{ear:false,capCol:'#8d8a92',cap:'M560 430C380 420 320 520 330 620C340 760 400 840 440 870L540 800C510 700 540 560 640 480Z',back:[[[500,430,300,520,260,860,300,1230],120],[[470,440,260,600,230,900,250,1110],90]],
      front:[[[560,440,400,540,350,820,380,1160],104],[[600,440,470,540,430,760,440,1040],88],[[620,450,540,540,520,680,530,860],62]],
      beard:[[[520,720,500,900,560,1160,560,1440],104,{root:.05}],[[570,780,570,960,620,1240,640,1540],116,{root:.05}],[[640,820,660,980,690,1260,690,1620],120,{root:.1}],[[700,850,740,1000,750,1220,730,1480],100,{root:.1}],[[738,880,800,980,800,1160,760,1360],66,{root:.15}],[[556,640,540,760,580,880,620,1010],60,{root:.05}]],
      tache:[[[758,768,720,800,670,870,660,1010],52,{root:.2}],[[764,766,740,810,710,880,716,1000],44,{root:.2}],[[770,768,800,800,806,860,786,950],32,{root:.2}]]},
    sleeve:{col:'#72757e',dark:'#0b0a0e',fold:'#24262e',flat:true},cuff:'#c4c8d0',
    behind:({fill,line})=>{const p='M150 452C300 380 780 380 930 452C1010 500 900 560 540 560C180 560 70 500 150 452Z';fill(p,'#10141f');line(p,6);},
    wear:K=>drawPrintCoat(K,{col:'#72757e',dark:'#0b0a0e',fold:'#24262e',shine:'#c0c4ce',flat:true},()=>{drawPrintNeck(K,{flat:true});
      const {fill,line,pen}=K,p='M330 1078C420 1180 470 1200 548 1214C630 1200 690 1160 762 1070L800 1130C740 1270 640 1330 548 1336C450 1330 340 1270 290 1130Z';
      fill(p,'#dfe5f0');for(let i=0;i<12;i++) pen([340+i*36,1130+Math.sin(i/11*3.1)*120,350+i*35,1160+Math.sin(i/11*3.1)*120,356+i*34,1180+Math.sin(i/11*3.1)*110,360+i*33,1200+Math.sin(i/11*3.1)*108],4,'#7a86a4');line(p,5);}),
    over:(K,p)=>{const {c,fill,line,inside,pen,glow}=K,b=4*Math.sin(p.t*1.3)*p.wind;
      const cone=`M300 446C360 300 420 120 520 ${20+b}C560 ${-40+b} 640 ${-60+b} 716 ${-10+b}C668 ${10+b} 650 60 668 130C700 260 740 340 790 446C650 500 430 500 300 446Z`;
      fill(cone,'#2f56a8');inside(cone,()=>{fill('M280 460C360 300 420 120 520 0L560 60C500 200 470 320 470 500H280Z','#10141f');K.light([668,-20,592,70,650,250,736,480],[[840,480],[760,-40]],{n:22,len:36});
        for(let i=0;i<16;i++) pen([480+i*14,470,500+i*10,340,530+i*7,200,560+i*6,80+rnd(i)*90],2.6,i%4?'#14265a':'#a9c4f0');
        pen([560,150,610,176,650,172,690,150],9);pen([520,250,590,290,660,286,720,250],8);
        const band='M300 420C430 474 650 474 784 420L800 462C650 520 430 520 284 462Z';fill(band,'#14265a');});line(cone,5);
      const brim='M96 452C160 402 262 398 306 432C430 486 660 486 782 430C840 398 940 404 988 456C1000 506 800 560 540 560C280 560 80 508 96 452Z';
      fill(brim,'#3a66bc');inside(brim,()=>{K.light([838,390,812,430,836,470,870,530],[[1010,530],[1010,390]],{n:9,len:44,dir:[1,.1]});fill('M80 470C260 540 820 540 1000 470V600H80Z','#0b0a0e');for(let i=0;i<30;i++) pen([130+i*28,470+Math.sin(i/29*3.1)*46,136+i*28,490+Math.sin(i/29*3.1)*44,140+i*28,500+Math.sin(i/29*3.1)*44,146+i*28,512+Math.sin(i/29*3.1)*44],2.6,'#a9b8d6');});
      line(brim,5);pen([306,432,430,486,660,486,782,430],6);},
  },
  Aragorn:{
    stance:{lean:-.014},rest:{brow:-.4,lid:.86},build:{slim:1.06,long:1.04,knuckle:.08},
    gestures:{refuse:{pose:'firm',x:22,y:58,angle:.2,size:1.04},offer:{pose:'cup',angle:.1}},
    face:{shape:{temple:174,cheek:172,cheekY:696,jaw:112,jawY:906,chin:962},eye:{iris:['#76828c','#d8e2e8','#1c222a','#38424c'],size:.86,tall:.94,wide:1.12,hood:.6,tilt:.04,gap:-1},brow:{weight:1.75,up:-8,near:5,arch:-6,flick:-2},hollow:1,blush:0,folds:1,hatched:true,marks:(K,p)=>{hatch(K,{cheek:1,temple:1,nose:1,brow:.75});stubble(K,p);},nose:{len:1.1,wide:.98,hook:.6,bridge:1.1},mouth:{lip:'#a87064',wide:1.06,thick:.85,dy:14}},
    hair:{...BLACK,strands:['#2a1510','#3b1e12','#050203','#2a1510','#9a9aa4','#3b1e12','#050203'],seed:20,wide:1,cap:'M344 560C312 420 350 270 460 232C570 200 700 216 742 330C772 420 756 510 730 570L706 470 640 415 540 400 440 415 380 480Z',
      back:both([[[500,300,300,420,270,780,300,1130],110],[[470,330,250,480,230,820,250,1060],90],[[520,360,360,560,330,860,372,1180],86]]),
      front:[[[560,250,400,220,320,360,322,560],92],[[590,250,740,220,790,360,768,560],92],[[540,262,390,300,330,520,320,840],70],[[610,262,760,310,770,520,778,840],70],
        [[550,256,430,300,360,440,350,700],56],[[606,256,710,300,744,440,744,690],56],[[566,258,470,300,400,400,392,560],54],[[600,258,690,320,712,420,704,556],50],[[586,256,560,330,610,420,650,590],26],[[566,256,500,340,450,430,452,560],24]]},
    side:{marks:(K,p,S)=>stubble(K,p,{S,amount:.55}),ear:false,cap:SIDE_CAP,back:[[[520,250,280,340,230,760,270,1150],120],[[480,300,250,480,200,800,220,1040],80]],
      front:[[[560,236,350,250,280,600,310,1080],112],[[580,236,410,270,350,640,390,1120],100],[[600,238,480,300,430,620,460,1010],92],[[610,240,560,320,490,560,510,900],74],[[620,244,640,330,560,520,560,760],50],[[628,250,720,290,756,400,726,560],36],[[620,250,690,320,690,440,650,600],30]]},
    sleeve:{col:'#263c2e',dark:'#0b0708',fold:'#0c1610',flat:true},cuff:'#7a3c14',
    wear:K=>drawPrintCoat(K,{col:'#263c2e',dark:'#0b0708',fold:'#0c1610',shine:'#6f9a74',flat:true},()=>{
      front(K,{col:'#641a12',dark:'#0b0708',button:null});drawPrintNeck(K,{wide:1.08,flat:true});
      const {fill,line,pen,glow,inside}=K;
      for(const p of ['M352 1020L300 1090 470 1330 548 1200C470 1160 400 1110 352 1020Z','M732 1016L790 1080 640 1330 548 1200C630 1150 690 1100 732 1016Z']){fill(p,'#1c2620');inside(p,()=>K.light([758,1030,744,1110,690,1210,640,1290],[[680,1350],[830,1080]],{n:8,len:14,w:2.8,dir:[.9,.5]}));line(p,5);}
      // The Elessar: a clear green stone in a silver brooch shaped like an eagle
      const eagle='M548 1262C556 1262 562 1270 560 1282L582 1290C614 1284 640 1268 664 1236C666 1284 640 1328 594 1342L568 1346 576 1376 548 1364 520 1376 528 1346 502 1342C456 1328 430 1284 432 1236C456 1268 482 1284 514 1290L536 1282C534 1270 540 1262 548 1262Z';
      line(eagle,9);fill(eagle,'#cfd6e2');inside(eagle,()=>{K.soft('M430 1230H500V1350H430Z','#4a5270',9,.8);glow(640,1290,50,60,GOLD,.8);
        for(const s of [-1,1]) for(let i=0;i<7;i++) pen([548+s*(34+i*11),1294-i*4,548+s*(40+i*11),1310-i*4,548+s*(44+i*10),1322-i*4,548+s*(44+i*9),1338-i*5],2.6,'#3a4256');});
      const stone=new Path2D();stone.ellipse(548,1316,23,28,0,0,7);line(stone,6);fill(stone,'#1fa050');inside(stone,()=>{glow(556,1326,20,20,'#b8ffb0',.95);K.soft('M520 1286H540V1350H520Z','#06401c',5,.8);pen([536,1302,540,1296,546,1294,552,1295],4,'#ffffff');});}),
  },
  Galadriel:{
    stance:{tilt:-.02,y:-8},rest:{brow:.3,lid:.9},build:{slim:.76,long:1.16},
    gestures:{refuse:{pose:'grace',x:14,y:-6,angle:.14},offer:{pose:'grace',angle:.06}},
    face:{shape:{temple:168,cheek:170,cheekY:690,jaw:76,jawY:892,chin:942,top:250},fringe:'#d9a890',eye:{iris:['#6db4dc','#e6fbff','#1a4a78','#2c6a9a'],lashes:true,size:.88,wide:1.14,tall:.92,tilt:.13,gap:2,hood:.3},brow:{weight:.55,col:'#6b3d0c',up:8,arch:9,flick:6},folds:-1.4,blush:.12,hatched:true,ink:'#a8705a',marks:K=>hatch(K,{cheek:.5,temple:.7,nose:.5,w:1.1,col:'#a8705a'}),ears:'pointed',mouth:{lip:'#a3181e',full:true,wide:.9,dy:8},nose:{len:1.05,wide:.74,bridge:.72}},
    hair:{...BLONDE,base:'#a8741a',gloss:.22,seed:60,wide:1,capCol:'#3e2206',cap:'M344 540C320 410 360 262 470 228C570 200 690 214 736 320C764 410 752 490 728 550C742 480 690 410 560 382L540 376 520 382C400 410 350 480 344 540Z',
      back:both([[[500,280,260,400,190,860,250,1420],130],[[480,300,200,500,130,960,170,1500],110],[[510,320,320,560,290,960,330,1480],110],[[500,300,240,460,80,900,110,1330],80]]),
      front:both([[[546,246,410,240,330,380,326,560],80],[[544,250,390,300,320,560,300,900],62],[[544,250,410,300,340,470,318,740],52],[[542,250,440,290,366,390,346,560],46],[[356,560,300,860,350,1100,290,1330],70,{root:.03}],[[330,520,240,860,290,1120,210,1360],64,{root:.03}]])},
    side:{ear:false,cap:SIDE_CAP,back:[[[520,240,270,300,180,840,210,1440],130],[[480,280,240,460,130,900,150,1500],100]],
      front:[[[570,222,340,230,240,640,250,1380],130],[[590,224,400,250,310,680,340,1460],124],[[610,230,470,290,390,700,420,1360],112],[[630,238,540,320,470,620,500,1180],92],[[644,250,620,360,540,560,570,960],64],[[652,262,690,360,620,520,600,740],34]].map(([q,w])=>[q,w,{root:.08}])},
    sleeve:{col:'#eef0f6',dark:'#2a3054',fold:'#6a7298',flat:true},cuff:'#f7d64a',
    wear:K=>drawPrintCoat(K,{col:'#eef0f6',dark:'#2a3054',fold:'#6a7298',shine:'#ffffff',wide:.94,flat:true},()=>{
      drawPrintNeck(K,{wide:.86,flat:true});const {fill,line,pen}=K,p='M330 1068C400 1190 470 1260 548 1290C630 1260 700 1180 764 1060L790 1084C730 1230 640 1310 548 1344C450 1310 360 1240 300 1090Z';
      fill('M372 1050C430 1170 480 1240 548 1290C620 1240 670 1170 716 1050L548 1200Z','#fcf3e8');fill(p,'#f7d64a');line(p,4.5);
      for(let i=0;i<17;i++){const u=i/16,x=330+u*440,y=1086+Math.sin(u*Math.PI)*226-Math.abs(u-.5)*10;pen([x-7,y,x-3,y-8,x+3,y-8,x+7,y],3.4,'#a86f10');}}),
  },
  Gollum:{
    stance:{lean:-.03,y:40},rest:{lid:1.1,smile:-.45,worry:.2},build:{slim:.66,long:1.34,knuckle:.42,nails:'#8a8a5a',tones:['#4c5a3c','#93a07c','#5c6a4e']},
    gestures:{reach:{pose:'claw',both:true,x:-6,y:70,angle:-.3,size:.96,width:62}},
    face:{nape:['#5c6a4e','#10140c'],shape:{temple:206,cheek:170,cheekY:676,jaw:70,jawY:878,chin:910,top:206},skin:'#dfe6cf',eye:{iris:['#b4cf9a','#fbffe0','#4a6a3a','#6a8a52'],size:1.22,r:23,tall:1.2,wide:.94,pupil:.26,shade:1,gap:9,bags:.8,tilt:-.05},brow:{weight:.28,col:'#6a6a52',up:18},hollow:1,blush:0,folds:3,hatched:true,ink:'#3f4a34',fringe:'#c4cbae',ears:'pointed',mouth:{wide:1.5,lip:'#8a5a50',thick:.5,dy:-6},nose:{len:.92,wide:.84,hook:.5,snub:.5,bridge:.7},
      marks:K=>{const {pen,glow}=K;hatch(K,{cheek:1,temple:1,nose:.8,w:1.5,col:'#3f4a34'});glow(540,420,170,60,'#fffbe8',.8);for(let i=0;i<5;i++) pen([410+i*8,470+i*14,480,456+i*15,600,456+i*15,672-i*8,472+i*14],2.4,'#7c8468');
        pen([402,520,384,480,396,440,384,400],3,'#5c7c84');pen([396,460,410,440,420,430,424,408],2.4,'#5c7c84');for(let i=0;i<16;i++){const x=400+rnd(i)*280,y=360+rnd(i+30)*110;pen([x,y,x+3,y+3,x+7,y+3,x+10,y],3,'#9aa27c');}}},
    hair:{...BLACK,seed:90,gloss:.1,front:[[[500,300,410,300,346,400,338,700],9],[[520,296,430,310,372,420,352,640],6],[[540,294,480,320,440,400,436,520],6],[[570,296,690,310,740,420,738,660],9],[[590,300,690,340,722,440,722,590],6],[[480,306,380,330,330,480,316,760],7],[[610,304,730,360,760,520,762,730],7],[[554,294,590,330,610,390,604,480],5]]},
    side:{marks:({pen})=>{for(let i=0;i<5;i++) pen([736-i*4,440+i*22,700,430+i*22,660,436+i*22,630+i*6,452+i*22],2.4,'#7c8468');pen([600,470,570,430,590,390,566,350],3,'#5c7c84');for(let i=0;i<18;i++){const x=400+rnd(i)*280,y=270+rnd(i+30)*170;pen([x,y,x+3,y+3,x+7,y+3,x+10,y],3,'#9aa27c');}},
      front:[[[560,214,430,230,350,420,330,760],10],[[540,216,390,250,310,460,300,680],7],[[580,216,480,260,420,440,420,640],6],[[600,222,560,300,500,420,470,560],6],[[570,214,400,220,300,360,280,600],6]]},
    sleeve:{col:'#dfe6cf',dark:'#5c6a4e',fold:'#8c9674',bare:true,flat:true},skin:'#dfe6cf',
    wear:K=>{const {c,fill,line,inside,pen,glow}=K,skin='#dfe6cf';c.translate(0,-60);const p='M110 2600C70 1640 90 1330 180 1230C260 1160 400 1150 452 1070C474 1000 472 940 462 860H622C612 940 610 1000 632 1070C680 1150 830 1160 900 1230C1000 1330 1010 1640 970 2600Z';
      fill(p,skin);inside(p,()=>{K.soft('M430 860H650V990C600 1040 480 1030 430 970Z','#2c3424',16,.95);K.soft('M560 860H660V1040C620 1040 600 990 540 960Z','#0b0d08',8,.9);K.soft('M60 2600V1200H250C200 1400 230 1700 200 2600Z','#2c3424',26,.9);K.light([790,1150,930,1240,890,1420,870,2100],[[1040,2100],[1040,1150]],{n:34,len:46,ink:'#2c3424'});
        for(const s of [-1,1]){pen([540+s*24,1160,540+s*120,1130,540+s*220,1170,540+s*330,1210],12,'#1a1c14');pen([540+s*30,1180,540+s*120,1160,540+s*210,1200,540+s*300,1230],5,'#8c9674');
          pen([540+s*70,1010,540+s*60,1070,540+s*40,1120,540+s*18,1160],7,'#2c3424');
          for(let i=0;i<7;i++) pen([540+s*22,1270+i*86,540+s*110,1250+i*90,540+s*220,1290+i*92,540+s*290,1370+i*92],9,'#3f4a34');
          for(let i=0;i<40;i++){const y=1290+i*16,x=540+s*(60+rnd(i)*200);pen([x,y,x+s*8,y+6,x+s*14,y+16,x+s*16,y+28],2,'#7c8468');}}
        pen([540,1180,534,1400,546,1660,540,1980],6,'#3f4a34');});line(p,5);},
  },
  // King of the Men of the Mountains who broke their oath to Isildur. The book gives only his title and
  // his spear; the face, crown and clothes are invented. A ghost unless a pose says alive.
  'King of the Dead':{ghost:true,
    stance:{lean:.01,tilt:.015,y:6},rest:{brow:-.2,lid:.92,worry:.15,smile:-.25},build:{slim:.86,long:1.12,knuckle:.3},
    gestures:{refuse:{pose:'open',x:12,y:30,angle:.16,size:1.05},offer:{pose:'cup',angle:-.02,size:1.05}},
    face:{shape:{temple:180,cheek:172,cheekY:694,jaw:112,jawY:904,chin:958},eye:{iris:['#7a8a7a','#dce8d8','#2a342c','#465246'],size:.76,tall:.86,wide:1.12,hood:.7,tilt:.02,gap:5,bags:1.2,shade:1},brow:{weight:1.95,col:'#3a3028',up:-4,near:9,arch:3,flick:-6},hollow:1,blush:0,folds:2.4,fringe:'#a88470',nose:{len:1.08,wide:1.1,hook:.75,bridge:1.3},mouth:{lip:'#8a2a2c',full:true,wide:1.02,dy:12},
      // Fine pen hatching round the cheekbones, temples and brow, in place of soft shading
      marks:({pen})=>{for(const s of [0,1]){const m=x=>s?1080-x:x,q=a=>a.map((v,i)=>i%2?v:m(v));
        for(let i=0;i<34;i++) pen(q([366+i*3.4,716+i*4.6,382+i*3.2,724+i*4.7,398+i*3,736+i*4.7,410+i*2.6,752+i*4.4]),1.5,'#2a1410');
        for(let i=0;i<18;i++) pen(q([376+i*4,770+i*6,390+i*3.6,768+i*6,402+i*3.4,772+i*6,416+i*3,782+i*6]),1.2,'#2a1410');
        for(let i=0;i<16;i++) pen(q([362+i*2,500+i*6,374+i*2,506+i*6,384+i*2,514+i*6,392+i*2,524+i*6]),1.4,'#4a2a20');
        for(let i=0;i<12;i++) pen(q([508-i*8,574-i*1.5,504-i*8,584,498-i*8,592,490-i*8,598]),1.3,'#2a1410');}
        for(let i=0;i<4;i++) pen([440+i*6,488+i*15,490,480+i*15,590,480+i*15,640-i*6,488+i*15],1.6,'#7c4a3a');}},
    hair:{...IRON,seed:130,wide:1.02,capCol:'#1c1612',cap:'M344 560C312 420 350 270 460 232C570 200 700 216 742 330C772 420 756 510 730 570L706 470 640 415 540 400 440 415 380 480Z',
      back:both([[[480,340,270,480,220,860,190,1300],100],[[460,360,220,560,170,900,240,1180],84],[[500,360,330,600,300,960,340,1330],90]]),
      front:both([[[470,300,340,360,320,560,300,860],62],[[450,320,310,440,290,660,270,980],52],[[500,290,390,330,350,420,344,560],44]]),
      beard:[...both([[[372,720,350,880,400,1040,420,1200],70,{root:.05}],[[404,790,390,940,440,1090,470,1270],74,{root:.05}],[[470,850,450,980,490,1120,506,1300],70,{root:.1}]]),[[540,872,524,1000,552,1130,536,1290],70,{root:.2}]],
      tache:both([[[534,782,470,780,416,840,396,960],34,{root:.14}]]),beardSet:{seed:150,shineAt:.14}},
    side:{ear:false,cap:SIDE_CAP,back:[[[520,250,290,360,220,800,250,1260],116]],front:[[[560,236,350,260,290,600,300,1120],106],[[600,240,470,320,420,640,430,1060],88],[[620,250,560,360,520,560,540,900],60]],
      beard:[[[560,760,540,920,600,1080,600,1260],90,{root:.05}],[[640,840,660,960,690,1100,680,1300],96,{root:.1}]],tache:[[[758,768,720,800,680,860,664,980],38,{root:.2}]]},
    sleeve:{col:'#8a1420',dark:'#0b0708',fold:'#2a060a'},cuff:'#b8863a',
    wear:K=>drawPrintCoat(K,{col:'#8a1420',dark:'#0b0708',fold:'#2a060a',shine:'#d8584a'},()=>{
      front(K,{col:'#17120f',dark:'#0b0708',button:null});drawPrintNeck(K,{wide:1.06});const {line,pen,lock}=K;
      // A heavy fur collar under a twisted bronze torc
      for(let i=0;i<44;i++){const u=i/43,x=250+u*590,y=1092+Math.sin(u*Math.PI)*120;lock([x,y-26,x+(u-.5)*30,y+20,x+(u-.5)*70,y+60,x+(u-.5)*120+16*Math.sin(i*2.1),y+118+20*rnd(i)],34,i+160,{base:'#5a4632',strands:['#8a6e4c','#2c2016','#b0946a'],shine:['#e0c088','#fff0c0'],edge:5});}
      const torc='M392 1070C420 1170 480 1206 546 1208C616 1206 676 1168 704 1066';line(torc,40);line(torc,28,'#a8702a');
      for(let i=0;i<19;i++){const a=Math.PI*(.93-i*.047),x=547+Math.cos(a)*158,y=1066+Math.sin(a)*140;pen([x-12,y-12,x-3,y-5,x+4,y+5,x+12,y+12],7,i%2?'#ffe08a':'#5a3208');}}),
    over:(K,p)=>{const {fill,line,inside,pen,glow}=K;
      // An iron crown, plain and old
      const crown='M318 452C360 388 450 362 540 362C634 362 722 388 764 452L782 330L716 352L690 214L628 312L544 150L456 312L392 214L366 352L300 330Z';
      line(crown,13,'#e8d2ae');fill(crown,'#3a3a42');inside(crown,()=>{glow(740,330,130,170,GOLD,.95);fill('M290 300H400L430 470H300Z','#101016');
        for(let i=0;i<22;i++){const x=330+i*20;pen([x,430-Math.sin(i/21*3.1)*60,x+4,400-Math.sin(i/21*3.1)*60,x-2,370-Math.sin(i/21*3.1)*60,x+5,330-Math.sin(i/21*3.1)*80],2.6,i%3?'#14141a':'#c8c8d4');}
        pen([318,440,420,350,660,350,764,440],7,'#0b0b10',.5,.5);});line(crown,5);
      // Cold fire where his eyes were
      if(!p.alive&&p.view){const Y=614+p.gazeY*9,k=Math.min(1,p.lid);
        K.soft(`M628 ${Y+2}Q650 ${Y-36} 700 ${Y-32}Q722 ${Y-4} 706 ${Y+30}Q660 ${Y+38} 628 ${Y+2}Z`,INK,8,.96);glow(688,Y,30,34,'#c8fff0',.8*k);K.c.fillStyle='#ffffff';K.c.beginPath();K.c.ellipse(690,Y,6,10*k,0,0,7);K.c.fill();}
      else if(!p.alive) for(const x of [450,630]){const X=x+p.look*17+p.gazeX*22,Y=616+p.gazeY*13;const k=Math.min(1,p.lid);
        K.soft(`M${X-66} ${Y-4}Q${X-30} ${Y-44} ${X+20} ${Y-36}T${X+64} ${Y+4}Q${X+30} ${Y+48} ${X-20} ${Y+40}T${X-66} ${Y-4}Z`,INK,10,.96);glow(X,Y,46,40,'#c8fff0',.8*k);K.c.fillStyle='#ffffff';K.c.beginPath();K.c.ellipse(X,Y,10,10*k,0,0,7);K.c.fill();}},
  },
  Treebeard:{own:drawTreebeard,build:{slim:1.3,long:1.3},gestures:{}},
  // "He has only four on the Black Hand": Isildur cut one off with the Ring.
  Sauron:{own:drawSauron,build:{slim:1.2,long:1.1,plate:true,missing:[4]},gestures:{reach:{pose:'gauntlet',x:62,y:96,angle:-.02,size:1.16,width:96}},sleeve:{col:'#17131a',dark:'#050305',fold:'#4a1216',flat:true},cuff:'#d9a21b',skin:'#17131a'},
};

/** Treebeard, from the book: hardly any neck, bark for skin, a sweeping grey beard that is twiggy at the
 * roots and mossy at the ends, and deep brown eyes lit with green. The leaves on his head are invented. */
function drawTreebeard(K,p) {
  const {c,fill,line,inside,pen,glow,lock,soft}=K,breath=4*Math.sin(p.t*1.2),look=p.look+(p.view||0)*2.4,BARK='#8a8c62',DEEP='#15160e',RIM='#e9e2bd',LIT='#e9c33a';
  const plate=(d,draw)=>{line(d,16,RIM);line(d,9);fill(d,BARK);inside(d,draw);line(d,4);};
  // Long broken furrows; fall follows the shape down
  const furrows=(x0,x1,y0,y1,n,seed,cols=[INK,DEEP,'#4c5034','#c9c894'])=>{for(let i=0;i<n;i++){const x=x0+(x1-x0)*rnd(i+seed),y=y0+(y1-y0)*rnd(i+seed+70),l=60+170*rnd(i+seed+30),w=9*(rnd(i+seed+9)-.5);pen([x,y,x+w*2,y+l*.3,x-w*2,y+l*.65,x+w,y+l],2.4+5.5*rnd(i+seed+50),cols[i%cols.length],.2,.02);}};
  c.save();moveTorso(c,p);c.translate(0,breath);
  // Boughs for arms, smooth and brown, close against the trunk
  for(const s of [-1,1]){const X=v=>540+s*v,d=`M${X(190)} 1090C${X(330)} 1110 ${X(520)} 1150 ${X(590)} 1380C${X(610)} 1600 ${X(570)} 1900 ${X(600)} 2600H${X(400)}C${X(430)} 2000 ${X(420)} 1640 ${X(260)} 1500Z`;
    line(d,16,RIM);line(d,9);fill(d,'#6d4526');inside(d,()=>{if(s>0) fill(`M${X(500)} 1150C${X(540)} 1400 ${X(520)} 1800 ${X(540)} 2600H${X(700)}V1150Z`,LIT);else fill(`M${X(700)} 1100V2600H${X(500)}C${X(520)} 1900 ${X(540)} 1500 ${X(470)} 1180Z`,DEEP);
      for(let i=0;i<26;i++){const y=1210+i*48;pen([X(360+60*rnd(i)),y,X(430),y+16,X(480),y+14,X(530+30*rnd(i+4)),y-8],2+3*rnd(i+7),i%3?'#2a170b':'#a8743c');}});line(d,4);}
  plate('M150 2600C190 1900 170 1500 214 1290C240 1170 306 1090 330 980L742 980C768 1090 838 1170 866 1290C910 1500 890 1900 930 2600Z',()=>{
    fill('M100 2600V1200L330 960C330 1160 300 1300 318 1520C340 1800 300 2100 330 2600Z',DEEP);
    K.light([742,980,800,1200,776,1640,812,2600],[[980,2600],[980,980]],{n:36,len:80,w:6,dir:[.6,1],col:LIT});furrows(230,860,960,1900,110,300);});
  c.restore();
  c.save();c.translate(540+p.x+look*8,1010+p.y+breath*.6);c.rotate(p.tilt*.7);c.translate(-540,-1010);
  // Leaves on the broken crown
  for(let i=0;i<34;i++){const u=i/33,a=-2.75+u*2.35,r=150+95*rnd(i+3),x=540+Math.cos(a)*(210+r*.35),y=330+Math.sin(a)*(190+r*.55),sw=(6*Math.sin(p.t*2+i*1.3)*p.wind-p.gust*24),k=26+18*rnd(i+8);
    if(i%3===0) pen([540+Math.cos(a)*170,330+Math.sin(a)*120,540+Math.cos(a)*230,330+Math.sin(a)*190,x-10,y+14,x+sw*.6,y],12,INK,.7,.2);
    c.save();c.translate(x+sw,y);c.rotate(a+.8*(rnd(i+20)-.5)+sw*.02);const leaf=`M${-k} 0Q0 ${-k*.75} ${k} 0Q0 ${k*.75} ${-k} 0Z`;line(leaf,7);fill(leaf,u>.62?LIT:i%2?'#4f7a3a':'#2c5230');pen([-k*.8,0,-k*.2,-2,k*.3,2,k*.9,0],2.4,INK);c.restore();}
  const skull='M346 1130C322 860 306 640 326 470C334 380 348 330 366 286L346 232L392 250L388 158L414 118L436 196L478 214L470 132L498 60L520 72L518 150L548 208L590 190L612 220L640 176L668 170L664 236L716 262L728 300C752 370 764 470 760 610C760 790 752 940 730 1130Z';
  const f=look*24,face=fn=>{c.save();c.translate(f,0);fn();c.restore();};
  plate(skull,()=>{
    fill('M290 1020V60H404C430 260 372 420 392 600C402 760 372 880 400 1020Z',DEEP);
    for(let i=0;i<38;i++){const y=270+i*22,x=396+12*Math.sin(i*.6),l=16+46*rnd(i*3);pen([x-14,y-6,x+l*.2,y+4,x+l*.6,y+20,x+l,y+48],6*rnd(i+4)+2,INK,.7,.02);}
    K.light([690,150,700,420,676,700,706,1010],[[820,1010],[820,100]],{n:26,len:60,w:6,dir:[.45,1],col:LIT});
    furrows(400,740,190,470,46,20);furrows(350,740,640,960,40,120);
    // Rings of a lost bough
    for(let r=5;r>0;r--){const o=new Path2D();o.ellipse(636+f*.3,330,r*9,r*12,.2,0,7);line(o,3.4,r%2?INK:'#4c5034');}
  });
  face(()=>{
    // Deep sockets
    for(const s of [-1,1]){const X=v=>540+s*v;fill(`M${X(18)} 566C${X(60)} 520 ${X(150)} 522 ${X(182)} 580C${X(190)} 640 ${X(150)} 700 ${X(90)} 704C${X(46)} 700 ${X(22)} 640 ${X(18)} 566Z`,INK);
      for(let i=0;i<9;i++) pen([X(40+i*14),700+6*rnd(i),X(48+i*15),722,X(60+i*16),740,X(66+i*18),768+i*2],4,i%2?INK:'#4c5034',.7,.02);
      const h=33*Math.max(0,p.lid),ex=540+s*96,ey=626+p.gazeY*4,eye=`M${ex-60} ${ey+4}Q${ex-10} ${ey-h*1.35} ${ex+58} ${ey-2}Q${ex+6} ${ey+h*1.15} ${ex-60} ${ey+4}Z`;
      if(p.lid<.08){pen([ex-60,ey,ex-20,ey+22,ex+24,ey+22,ex+60,ey-2],9,'#c9c894',.3,.3);continue;}
      const gx=ex+p.gazeX*20,gy=ey-2+p.gazeY*11;glow(ex,ey,96,62,'#7fe04a',.55);line(eye,9,'#c9c894');fill(eye,'#efe8c4');
      inside(eye,()=>{const iris=(r,col)=>{const o=new Path2D();o.arc(gx,gy,r,0,7);fill(o,col);};iris(33,INK);iris(29,'#5a3413');glow(gx,gy+9,28,19,'#9dff5a',.95);for(let i=0;i<20;i++){const a=i*.314;pen([gx+12*Math.cos(a),gy+12*Math.sin(a),gx+17*Math.cos(a),gy+17*Math.sin(a),gx+22*Math.cos(a),gy+22*Math.sin(a),gx+28*Math.cos(a),gy+28*Math.sin(a)],2.2,i%3?'#2a1507':'#c8f07a');}iris(11.5,INK);
        fill(`M${ex-70} ${ey-60}H${ex+70}V${ey-h*.42}Q${ex} ${ey-h*.86} ${ex-70} ${ey-h*.1}Z`,'#0b070899');const o=new Path2D();o.arc(gx+10,gy-10,6,0,7);fill(o,'#fffbe4');});
      line(eye,5);}
    // Brows like ledges of bark: worry lifts the inner ends
    for(const s of [-1,1]){const up=-34*p.brow,w=p.worry*34,X=v=>540+s*v,d=`M${X(12)} ${572+up-w}C${X(60)} ${528+up-w*.6} ${X(130)} ${516+up+w*.2} ${X(206)} ${560+up+w*.7}L${X(188)} ${598+up+w*.7}C${X(130)} ${568+up+w*.2} ${X(70)} ${582+up-w*.4} ${X(20)} ${616+up-w}Z`;
      line(d,9);fill(d,s>0?'#a9a878':'#585b3c');inside(d,()=>{for(let i=0;i<12;i++) pen([X(16+i*16),520+up-w*.5,X(22+i*16),548+up,X(16+i*17),574+up,X(24+i*17),606+up],3.6,i%3?INK:'#d8d6a4');});
      for(let i=0;i<7;i++) pen([X(60+i*22),540+up+w*.1,X(66+i*22),520+up,X(76+i*23),508+up,X(92+i*24),496+up-8*rnd(i)],5,i%2?'#5a5c44':INK,.8,.02);}
    // A long knotted nose
    const nose='M516 560C522 660 494 740 476 800C470 838 506 856 540 850C578 856 612 836 604 798C584 740 562 660 566 560Z';line(nose,7);fill(nose,'#99996c');inside(nose,()=>{fill('M500 540H532C540 660 520 760 520 870H440Z',INK);K.light([574,560,566,680,590,760,596,850],[[640,850],[640,560]],{n:12,len:26,w:4,dir:[.4,1],col:LIT});for(let i=0;i<12;i++) pen([530+i*3,570+i*22,536+i*3,590+i*22,530+i*3,606+i*22,538+i*3,628+i*22],3,i%2?INK:'#4c5034');});
    for(const s of [-1,1]) pen([540+s*24,836,540+s*34,826,540+s*48,828,540+s*52,840],8,INK,.4,.3);
    // The mouth, a crack in the bark
    const o=p.open*62,sm=p.smile*22,m=`M446 ${896-sm}Q540 ${872+sm*.4} 634 ${896-sm}Q600 ${912+o+sm} 540 ${914+o+sm}Q480 ${912+o+sm} 446 ${896-sm}Z`;line(m,10);fill(m,'#1c0a08');if(o>14) inside(m,()=>glow(540,914+o,70,24,'#8a3020',.9));pen([426,900-sm,470,888-sm*.3,610,888-sm*.3,654,900-sm],8,INK,.3,.3);
  });
  // The beard: twigs at the roots, moss at the ends
  const MOSS={base:'#7e8674',strands:['#a9b09a','#4e5648','#c9cdb4','#2f362c'],shine:['#dfe2c4','#f0ecc8','#e9c33a'],gloss:.24,edge:8,root:.3},o=p.open*52;
  const strands=[[340,860,0],[738,860,0],[372,930,1],[708,930,1],[408,985,2],[672,985,2],[452,1000,3],[628,1000,3],[500,1010,4],[582,1010,4],[540,1010,5]];
  strands.forEach(([x,y,r],i)=>{const s=x<540?-1:x>540?1:0,sway=(9*Math.sin(p.t*1.5+i*1.7)+4*Math.sin(p.t*2.7+i))*p.wind-p.gust*34,X=x+f*.8,Y=y+o*(r>1?1:.3),L=330+r*48;lock([X,Y,X+s*24,Y+L*.35,X+s*8+sway*.5,Y+L*.7,X-s*26+sway,Y+L],70+r*3,i+900,MOSS);});
  for(const s of [-1,1]) for(let i=0;i<3;i++){const X=540+s*(22+i*26)+f,sway=6*Math.sin(p.t*1.7+i+s)*p.wind-p.gust*20;lock([X,862+i*4,X+s*70,872,X+s*(110+i*8),960,X+s*(100+i*14)+sway,1120+i*46],36,i+940+s,MOSS);}
  for(let i=0;i<22;i++){const u=i/21,x=352+u*376+f*.8,y=880+Math.sin(u*Math.PI)*(118+o);pen([x,y-16,x+(u-.5)*20,y+18,x+(u-.5)*60,y+50,x+(u-.5)*90+14*Math.sin(i*2),y+92+20*rnd(i)],7,i%3?'#3a2412':'#a8743c',.7,.04);}
  c.restore();
}

/** Black plate with a pale contour, gold edges and burning eye slits. */
function drawSauron(K,p) {
  const {c,fill,line,inside,pen,glow}=K,breath=4*Math.sin(p.t*1.6),pulse=.8+.2*Math.sin(p.t*3.1);
  const plate=(d,lit)=>{line(d,17,'#f3e2c4');line(d,9);fill(d,'#120e14');inside(d,lit);};
  c.save();moveTorso(c,p);c.translate(0,breath);
  plate('M-60 2000C-40 1500 60 1220 330 1120H750C1020 1220 1120 1500 1140 2000Z',()=>{
    glow(980,1420,200,420,'#d9281e',.95);for(let i=0;i<22;i++) pen([40+i*48,1240+rnd(i)*60,30+i*48,1500,10+i*50,1700,i*50,1990],5,i%3?'#3a1014':'#7c1a1c');});
  for(const s of [-1,1]) for(let i=2;i>=0;i--){
    const X=v=>540+s*v,y=1100+i*92,w=440+i*50;
    plate(`M${X(170)} ${y+20}C${X(280)} ${y-60} ${X(w-60)} ${y-40} ${X(w)} ${y+110}L${X(w+70)} ${y-120+i*50}L${X(w+36)} ${y+190}C${X(330)} ${y+110} ${X(240)} ${y+140} ${X(170)} ${y+170}Z`,()=>{
      if(s>0) K.light([X(w-130),y-60,X(w-60),y+10,X(w-80),y+90,X(w-50),y+200],[[X(w+100),y+200],[X(w+100),y-150]],{n:10,len:34});else glow(X(300),y+10,140,50,'#7c6a86',.6);
      for(let j=0;j<16;j++) pen([X(190+j*20),y+10,X(196+j*20),y+50,X(200+j*20),y+90,X(200+j*21),y+150],3,j%4?'#050305':'#6a2024');
      pen([X(180),y+160,X(280),y+124,X(380),y+110,X(w+20),y+176],8,GOLD);});
  }
  plate('M380 1130C440 1190 640 1190 700 1130L760 1300 690 1620 540 1720 390 1620 320 1300Z',()=>{
    K.light([664,1130,740,1310,680,1480,610,1720],[[800,1700],[800,1130]],{n:24,len:36});glow(540,1470,150,150,'#e0301c',.7*pulse);
    for(let i=0;i<5;i++){pen([330+i*8,1270+i*82,430,1330+i*82,500,1370+i*76,540,1390+i*76],9);pen([750-i*8,1270+i*82,650,1330+i*82,580,1370+i*76,540,1390+i*76],9);
      pen([330+i*8,1262+i*82,430,1322+i*82,500,1362+i*76,540,1382+i*76],3.4,'#8a3a2c');pen([750-i*8,1262+i*82,650,1322+i*82,580,1362+i*76,540,1382+i*76],4.4,GOLD);}});
  c.restore();
  c.save();c.translate(540+p.x+p.look*8,1000+p.y+breath*.5);c.rotate(p.tilt*.6);c.translate(-540,-1000);
  if(p.view){c.translate(540,0);c.scale(p.view,1);c.translate(-540,0);sauronSide(K,p,plate,pulse);c.restore();return;}
  // Crown of blades behind the helm
  const blade=(x,top,w,lean)=>plate(`M${x-w} 520L${x+lean-6} ${top}L${x+lean+6} ${top}L${x+w} 520Z`,()=>{fill(`M${x+4} 540L${x+lean} ${top}H${x+w+80}V540Z`,'#6a4a10');pen([x+w*.5,520,x+w*.4,400,x+lean*.8+6,top+90,x+lean+4,top+10],7,GOLD);});
  for(const [x,t,w,l] of [[360,190,34,-90],[720,190,34,90],[430,70,38,-46],[650,70,38,46],[540,-30,44,0]]) blade(x,t,w,l);
  plate('M540 380C690 390 770 470 762 620C756 760 700 880 640 960L540 1120 440 960C380 880 324 760 318 620C310 470 390 390 540 380Z',()=>{
    fill('M540 380C690 390 770 470 762 620C756 760 700 880 640 960L580 1050C640 900 690 760 670 610C660 500 610 420 540 380Z',GOLD);
    glow(664,640,50,260,'#ffe58c',.7,.05);fill('M770 560C760 760 700 900 600 1060L700 1060 820 800Z','#7a3a06');
    glow(430,560,60,170,'#6a5a78',.7,.1);
    for(let i=0;i<40;i++) pen([330+i*2.4,500+i*12,350+i*2.4,504+i*12,372+i*2.4,512+i*12,392+i*2.2,526+i*12],2,'#4a3c54');
    for(let i=0;i<34;i++) pen([752-i*3.4,560+i*13,726-i*3.4,566+i*13,706-i*3.2,572+i*13,684-i*3+rnd(i)*14,580+i*13],2.6,'#5a2408');
    for(const s of [-1,1]){const X=v=>540+s*v;
      // Brow ridge, eye slit and cheek plate
      fill(`M${X(20)} 660L${X(60)} 590L${X(196)} 560L${X(176)} 650L${X(70)} 700Z`,INK);
      const slit=`M${X(44)} 660L${X(82)} 622L${X(172)} 596L${X(150)} 646L${X(84)} 672Z`;
      glow(X(110),640,130,80,'#ff3a14',pulse);fill(slit,'#f6b81c');inside(slit,()=>{glow(X(110)+p.gazeX*14,640,60,30,'#ffee7a',1);fill(`M${X(110)+p.gazeX*22-5} 590h10l-2 90h-6z`,INK);});line(slit,11,'#d8200c');line(slit,4,'#ff8a1c');
      for(let i=0;i<5;i++) pen([X(40+i*17),806+i*2,X(42+i*16),850,X(40+i*14),890,X(34+i*11),940-i*8],9);
      pen([X(214),700,X(170),760,X(130),900,X(60),1010],8);
    }
    pen([540,390,532,560,534,800,540,1110],10);pen([548,390,542,560,544,800,548,1090],4,'#ffe58c');
  });
  c.restore();
}

/** The helm from the side, facing right: a long beak, one burning eye, blades raked back. */
function sauronSide(K,p,plate,pulse) {
  const {c,fill,line,inside,pen,glow}=K,lit=p.view>0;
  c.rotate(p.gazeY*.1);
  for(const [x,top,w,lean] of [[390,250,30,-150],[470,110,34,-120],[560,10,38,-90],[640,70,34,-50],[700,200,28,-16]])
    plate(`M${x-w} 540L${x+lean-6} ${top}L${x+lean+6} ${top}L${x+w} 540Z`,()=>{fill(`M${x+4} 560L${x+lean} ${top}H${x+w+60}V560Z`,'#6a4a10');pen([x+w*.5,520,x+w*.2,400,x+lean*.8+6,top+90,x+lean+4,top+10],7,GOLD);});
  plate('M510 380C640 372 724 440 748 550L772 640C800 740 830 830 872 930C800 910 744 900 704 912C670 980 610 1050 548 1090L436 966C356 870 322 750 320 630C318 470 390 388 510 380Z',()=>{
    if(lit){fill('M590 380C660 440 690 540 700 640C716 760 770 860 880 940V380Z',GOLD);fill('M690 560C706 700 760 840 872 930L700 916C690 800 676 680 690 560Z','#7a3a06');glow(700,470,60,90,'#ffe58c',.7);}
    else{fill('M300 380H440C360 480 350 700 400 840C430 930 490 1010 548 1090H300Z',GOLD);fill('M440 380C380 480 372 690 416 830C440 910 500 990 560 1080L590 1050C500 930 450 820 440 690C432 560 450 460 520 380Z','#7a3a06');}
    glow(560,560,90,150,'#6a5a78',.55);
    for(let i=0;i<34;i++) pen([470+i*3,470+i*12,492+i*3,474+i*12,514+i*3,482+i*12,534+i*2.8,496+i*12],2,'#4a3c54');
    // Brow ridge, slit, breathing cuts and the hinge of the cheek plate
    fill('M560 640L620 580L752 556L768 640L690 690Z',INK);const slit='M604 648L640 612L744 590L752 634L690 666Z';
    glow(690,630,130,80,'#ff3a14',pulse);fill(slit,'#f6b81c');inside(slit,()=>{glow(706+p.gazeX*12,626,60,30,'#ffee7a',1);fill(`M${706+p.gazeX*16} 580h9l-2 100h-5z`,INK);});line(slit,11,'#d8200c');line(slit,4,'#ff8a1c');
    for(let i=0;i<6;i++) pen([690+i*18,740+i*18,684+i*16,790+i*12,676+i*16,830+i*10,660+i*16,868+i*8],9);
    pen([450,560,440,720,500,880,620,1010],9);pen([458,560,450,716,508,868,626,996],3.4,'#8a3a2c');
    const bolt=new Path2D();bolt.arc(470,640,26,0,7);fill(bolt,'#2a2030');line(bolt,7);line(bolt,3,GOLD);
  });
}

/* Objects held in an open palm. draw(ctx,{x,y},size,t): x,y is the middle of the palm,
 * size 1 suits a hand at scale 12.5; skin colours the fingertips that grip a handle. */
const ellipse=(rx,ry,y=0)=>{const p=new Path2D();p.ellipse(0,y,rx,ry,0,0,7);return p;};
const held=draw=>(ctx,{x,y},size=1,t=0,skin=PRINT.skin)=>{ctx.save();ctx.translate(x,y);ctx.scale(size,size);draw(createPrintPen(ctx),t,skin);ctx.restore();};
export const PRINT_OBJECTS={
  // Plain gold: its fiery letters show only after it has been heated.
  'One Ring':held(({c,fill,line,inside,pen,glow,soft},t)=>{
    c.scale(.8,.8);
    soft('M-60 26C-40 62 50 66 78 30C60 44 -30 48 -60 26Z','#5a2412',8,.8);
    glow(0,0,110,88,'#ffc04a',.3);
    c.rotate(-.16);
    // A band seen from above: outer wall, then the inside of the far wall through the hole.
    const outer=new Path2D(),hole=ellipse(47,26,-9);
    outer.moveTo(-61,-4);outer.bezierCurveTo(-61,-24,-36,-44,0,-44);outer.bezierCurveTo(36,-44,61,-24,61,-4);outer.bezierCurveTo(63,26,34,46,0,46);outer.bezierCurveTo(-34,46,-63,26,-61,-4);outer.closePath();
    const band=new Path2D();band.addPath(outer);band.addPath(hole);
    line(outer,8);c.fillStyle='#d9971a';c.fill(band,'evenodd');
    c.save();c.clip(band,'evenodd');
    soft('M-70 -20C-66 40 -30 64 10 58L-10 30C-40 26 -52 6 -52 -20Z','#5a2408',7,.95);
    soft('M20 60C50 50 64 30 62 -10L48 -6C48 14 36 28 14 34Z','#ffe45c',6,1);
    soft('M-46 -34C-20 -50 26 -50 48 -32C26 -40 -20 -40 -46 -34Z','#fff3b0',4,1);
    for(let i=0;i<24;i++){const g=2.0+i*.055,X=k=>Math.cos(g)*61*k,Y=k=>2+Math.sin(g)*43*k;pen([X(1),Y(1),X(.94),Y(.94),X(.87),Y(.88),X(.8),Y(.82)],1.5,'#3a1606');}
    c.restore();
    c.save();c.clip(hole);c.globalAlpha=.95;
    const wall=new Path2D();wall.rect(-60,-50,120,90);wall.ellipse(0,5,44,24,0,0,7);c.fillStyle='#8a4a0c';c.fill(wall,'evenodd');
    soft('M4 -34C30 -32 44 -20 44 0L36 4C34 -10 20 -18 4 -20Z','#f6c41c',3,1);soft('M-46 -6C-40 -28 -16 -34 0 -32V-20C-20 -20 -34 -10 -36 4Z','#2a0c04',4,.9);
    soft(ellipse(44,24,5),'#5a2412',4,.35);c.restore();
    line(hole,3.4);
    pen([-30,-35,-14,-40,12,-40,30,-36],3,'#fffbe0',.1,.05);
    c.translate(41,24);const g=13*(.8+.2*Math.sin(t*3.3));for(const [dx,dy] of [[1,0],[0,1]]) pen([-dx*g,-dy*g,-dx*g*.3,-dy*g*.3,dx*g*.3,dy*g*.3,dx*g,dy*g],4,'#fffdf0');
  }),
  lantern:held(({c,fill,line,inside,pen,glow,soft},t,skin)=>{
    // Hangs from the curled fingers and swings from there.
    c.translate(0,-22);c.rotate(.045*Math.sin(t*1.7));
    const flick=.86+.09*Math.sin(t*7.3)+.05*Math.sin(t*12.1);
    glow(0,150,230,220,'#ffb02a',.24*flick);
    const loop='M-50 74C-58 20 -34 -8 0 -8C34 -8 58 20 50 74';line(loop,14);line(loop,7,'#c98a16');pen([14,-7,38,0,54,30,49,70],3,'#fff3b0');
    const cap='M-20 44H20L26 58C46 66 62 82 66 104H-66C-62 82 -46 66 -26 58Z',base='M-62 212H62L72 232V246H-72V232Z',glass='M-52 104H52C60 140 60 178 52 212H-52C-60 178 -60 140 -52 104Z';
    line(glass,8);fill(glass,'#f08a1c');
    inside(glass,()=>{
      glow(0,172,74,80,'#fff3a0',flick);soft('M-70 100H-34V216H-70Z','#7a2408',9,.8);soft('M-60 100H60V116H-60Z','#7a2408',7,.7);
      const s=5*Math.sin(t*5.1),h=8*flick,f=`M0 ${204}C-28 ${196} -20 ${166} ${-4+s*.4} ${142-h}Q${s} ${128-h} ${3+s} ${118-h}C${8+s*.5} ${142} 28 ${170} 20 ${192}Q14 204 0 204Z`;
      fill(f,'#ffd23a');line(f,2.4,'#b8420c');fill(`M0 202C-13 196 -9 176 ${s*.5} ${158-h*.5}C8 176 13 192 0 202Z`,'#fffbe0');
      pen([34,114,42,140,42,176,34,204],7,'#ffffffcc');
    });
    const metal=(d,y0,y1)=>{line(d,8);fill(d,'#c98a16');inside(d,()=>{soft(`M-80 ${y0}H-14C-22 ${(y0+y1)/2} -18 ${y1} -14 ${y1}H-80Z`,'#1a0a06',7,.95);soft(`M30 ${y0}H60V${y1}H36Z`,'#ffe45c',5,1);
      for(let i=0;i<18;i++){const y=y0+(y1-y0)*i/18;pen([-24+rnd(i)*8,y,-14,y+2,-6,y+3,4+rnd(i+4)*10,y+3],1.4,'#3a1606');}});};
    for(const [x,col] of [[-52,'#1a0a06'],[-18,'#5a2c08'],[18,'#c98a16'],[52,'#f6c41c']]){const k=x>0?1:-1,q=[x,104,x+k*Math.abs(x)*.14,140,x+k*Math.abs(x)*.14,178,x,212];pen(q,12,INK,.8,.8);pen(q,6.5,col,.8,.8);}
    metal(cap,44,104);metal(base,212,246);pen([-60,222,-20,225,20,225,60,222],3,'#5a2c08',.5,.5);
    pen([-26,58,-10,62,10,62,26,58],3.4,'#5a2c08',.5,.5);
    // Fingertips folded over the handle
    for(const [x,y,r] of [[45,2,1.22],[16,-6,1.38],[-15,-7,1.4],[-45,0,1.3]]){
      c.save();c.translate(x,y);c.rotate(x*.003);c.scale(r,r);
      const tip='M-12 -34C-13 -10 -13 8 -9 15C-5 21 5 21 9 15C13 8 13 -10 12 -34Z';
      line('M-12 -26C-13 -10 -13 8 -9 15C-5 21 5 21 9 15C13 8 13 -10 12 -26',6);fill(tip,skin);
      inside(tip,()=>{soft('M-20 -40H-7V24H-20Z','#b98468',4,.6);soft('M7 -40H20V24H7Z','#f6c41c',4,.7);soft('M-14 12Q0 22 14 12V26H-14Z','#a8604a',4,.7);});
      pen([-8,-9,-3,-6,3,-6,8,-9],1.8,'#a8705a');pen([-6,3,-2,5,2,5,6,3],1.3,'#c08c78');c.restore();
    }
  }),
  'light of Galadriel':held(({c,fill,line,inside,pen,glow,soft},t)=>{
    const beat=.88+.12*Math.sin(t*2.2);
    soft('M-46 70C-20 96 40 96 62 66C40 80 -20 82 -46 70Z','#5a3a5c',8,.7);
    glow(0,14,190,190,'#dff4ff',.5*beat);
    // Long thin rays behind the glass, turning slowly.
    for(let i=0;i<16;i++){const g=i/16*6.283+t*.05,r=(i%4?i%2?92:120:172)*beat,w=i%4?3.4:7,X=k=>Math.cos(g)*k,Y=k=>14+Math.sin(g)*k;pen([X(28),Y(28),X(r*.4),Y(r*.4),X(r*.7),Y(r*.7),X(r),Y(r)],w,i%4?'#ffffffcc':'#ffffff',.9,.02);}
    const body='M-13 -48C-15 -26 -48 -4 -48 34C-48 66 -26 82 0 82C26 82 48 66 48 34C48 -4 15 -26 13 -48Z';
    line(body,7.5);fill(body,'#dceef6');
    inside(body,()=>{
      soft('M-60 -50H-22C-28 -10 -40 20 -30 60L-10 90H-60Z','#2c5a9a',8,.85);soft('M60 90H0C34 74 42 40 34 6H60Z','#f6d860',6,.8);
      glow(0,30,42,44,'#ffffff',1);
      // Cut facets
      for(const q of [[-13,-46,-26,-10,-30,20,-20,78],[13,-46,26,-10,30,20,20,78],[0,-46,-6,0,-6,40,0,80]]) pen(q,2,'#3a78a8');
      for(const y of [6,48]) pen([-48,y,-18,y+12,18,y+12,48,y],2,'#3a78a8',.3,.3);
      pen([-34,14,-38,30,-34,50,-26,62],7,'#ffffff');
    });
    c.save();c.translate(0,30);for(let i=0;i<4;i++){c.rotate(Math.PI/4);const r=(i%2?34:20)*beat;pen([-r,0,-r*.2,0,r*.2,0,r,0],i%2?9:5,'#ffffff');}c.restore();
    // Silver stopper lit gold on one side
    const top='M-19 -48H19V-60H12V-72C22 -80 16 -98 0 -98C-16 -98 -22 -80 -12 -72V-60H-19Z';line(top,7.5);fill(top,'#d4d8e6');
    inside(top,()=>{soft('M-30 -100H-5V-44H-30Z','#2a2c48',5,.9);soft('M10 -100H30V-44H8Z','#f6c41c',4,.9);});pen([-12,-66,-4,-63,4,-63,12,-66],2.4,INK,.5,.5);
  }),
};
