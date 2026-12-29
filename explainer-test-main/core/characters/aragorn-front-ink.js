import {drawPrintPerson,scatter as rnd} from '../runtime/taisho-print.js';
import {LOST} from '../runtime/taisho-lost-edge.js';
import {INK,BONE,UMBER,SAND,inkPen,createInkArm,drawInkCoat,drawInkNeck} from '../runtime/taisho-ink.js';
import {PRINT_CAST} from './lotr-print.js';

/* Aragorn facing forward in hard ink: flat bone skin, shadows in two flat tones that break into pen
 * strokes, and flat clothes with ink folds. His colours
 * follow the book: dark hair flecked with grey, a pale stern face, keen grey eyes, a travel-stained dark green cloak. He sits on the same face rig as
 * the rest of the cast, so he looks about, blinks, speaks and takes every mood. */
const GREEN='#38553c',EDGE='#8fa884',LEATHER='#6e4a38';
/** Lines and stubble drawn on the skin, under the features. */
function marks(K,p) {
  const {pen}=K,drop=p.open*46;
  pen([456,470,500,462,580,462,632,470],1.8,UMBER);pen([474,448,510,442,570,442,612,449],1.4,UMBER);
  // Folds from the nose to the mouth
  pen([488,766,470,786,458,806,460,832],2.6,'#4a2c28',.2,.03);pen([594,766,612,786,624,806,622,832],2,'#4a2c28',.2,.03);
  for(let i=0;i<620;i++){
    const x=376+330*rnd(i),y=720+(230+drop)*rnd(i+700),d=Math.abs(x-540),lip=y>776&&y<812&&d<76&&d>6,chin=y>882+drop-d*.12&&d<90,jaw=d>=84&&y>880-(d-84)*1.3+drop*.6;
    if(!(lip||chin||jaw)||rnd(i+1500)>(lip?.62:.8)) continue;
    const l=6+6*rnd(i+90),out=(x-540)/300+.4*(rnd(i+33)-.5);pen([x,y,x+out*l*.3,y+l*.3,x+out*l*.6,y+l*.6,x+out*l,y+l],1.3+.8*rnd(i+60),rnd(i+7)>.35?'#2a1a1a':'#6a4a42',.5,.1);
  }
}

/** Neck, coat, high collar and the Elessar. */
function wear(K) {
  const {fill,line,inside,pen}=K;
  const coat=drawInkCoat(K,{col:GREEN,edge:EDGE});
  // Travel-stained: specks of dried mud, thicker towards the hem
  inside(coat,()=>{for(let i=0;i<70;i++){const v=Math.sqrt(rnd(i+410)),x=-20+1130*rnd(i+520),y=1230+620*v,l=3+9*rnd(i+630)*v,a=rnd(i+740)-.5;pen([x,y,x+l*.4,y+a*l*.4,x+l*.8,y+a*l*.8,x+l*1.2,y+a*l*1.2],3+6*rnd(i+850)*v,'#6b5a40',.6,.3);}});
  // Neck: bare skin like the face, with one line for the throat
  drawInkNeck(K);
  // High collar, one bright line along its lit edge
  const l='M404 1000C360 1030 346 1080 372 1126C420 1200 490 1250 546 1330L540 1262C484 1200 436 1140 418 1070Z',r='M682 1000C730 1030 746 1080 722 1126C676 1200 606 1250 546 1330L552 1262C608 1200 650 1140 668 1070Z';
  for(const d of [l,r]){line(d,6,INK);fill(d,GREEN);}
  inside(r,()=>pen([704,1024,738,1088,690,1170,606,1258],8,EDGE,.2,.04));
  // The Elessar: a green stone between silver wings
  const X=546,Y=1336;for(const s of [-1,1]) for(let i=0;i<6;i++) pen([X+s*14,Y-6+i*5,X+s*34,Y-16+i*7,X+s*58,Y-32+i*9,X+s*(88-i*9),Y-56+i*17],9-i*.6,LOST.steel[i%2?2:s>0?4:3],.4,.02);
  const gem=new Path2D();gem.ellipse(X,Y+8,22,28,0,0,7);line(gem,8,LOST.steel[3]);line(gem,2.4,INK);fill(gem,'#0f5a34');
  inside(gem,()=>{K.glow(X+6,Y+18,18,18,'#8affa0',.95);pen([X-11,Y-5,X-8,Y-11,X-3,Y-14,X+4,Y-13],4,'#ffffff');});
}

const base=PRINT_CAST.Aragorn;
export const ARAGORN_INK={...base,pen:ctx=>inkPen(ctx),wear,
  rest:{brow:-.45,lid:1},
  face:{...base.face,hideEars:true,skin:BONE,marks,eye:{...base.face.eye,size:.9,tall:1,hood:.3,iris:['#4e555c','#c3c9cc','#14171b','#33393f']},mouth:{...base.face.mouth,lip:'#a5746a'}},
  hair:{base:'#0d090e',strands:['#241a18','#3a2c27','#050306','#1a1114'],shine:['#4d4a4e','#8f8d92','#d3d1d2'],edge:3,gloss:.3,root:.4,shineAt:.26,seed:20,wide:1,cap:base.hair.cap,capCol:INK,
    back:[[[500,280,300,380,250,720,196,1090],116],[[480,300,250,460,190,800,130,1010],92],[[520,330,340,560,310,860,300,1160],92],[[580,280,780,380,820,720,846,1080],106],[[600,300,830,460,870,780,900,990],80],[[560,330,740,560,770,860,764,1140],86]],
    front:[[[530,255,360,270,300,500,262,900],72],[[575,255,740,280,800,500,816,880],66],[[530,250,380,240,310,420,284,760],86],[[570,250,720,250,790,420,796,730],80],[[540,240,400,215,320,350,316,600],98],[[560,240,700,215,770,350,770,580],96],
      [[560,246,480,270,398,370,384,566],62],[[566,248,680,280,716,390,694,600],50],[[562,250,510,290,450,390,446,536],46],[[566,250,640,300,676,400,650,508],36],[[562,250,540,310,492,390,476,470],34],[[564,250,590,310,612,390,588,560],34],[[562,250,560,320,548,390,520,452],24]]},
  side:{...base.side,cap:base.side.cap+'M424 830H550L556 868C552 884 546 900 538 916C534 894 528 878 520 866C516 896 508 926 496 952C492 918 486 890 476 868C472 904 464 940 450 972C446 930 438 890 424 860Z',capCol:INK,front:[...base.side.front,[[590,240,700,270,742,380,728,520],34],[[570,240,670,270,712,380,690,500],30],[[560,244,640,280,676,400,652,560],34]]},
  arm:createInkArm({col:GREEN,edge:EDGE,cuff:LEATHER,lace:SAND}),
  over:(K,p)=>{
    if(p.view) return;
    // Loose hairs, some thrown back and a few across the brow
    for(let i=0;i<14;i++){const a=rnd(i+300),s=p.wind*8*Math.sin(p.t*1.9+i),side=i%6?-1:1,w=v=>550+side*v;K.pen([w(8),262,w(120+40*a),250+50*rnd(i),w(210+30*a),380+140*rnd(i+9),w(250+70*rnd(i+4))+s,560+380*rnd(i+9)],1.7,i%4?'#4d4245':'#b9b6b8',.2,.02);}
    for(let i=0;i<5;i++){const s=p.wind*4*Math.sin(p.t*1.7+i),x=578+i*13+8*rnd(i);K.pen([562,256,590+i*6,330,x+26,430,x+s,540+70*rnd(i)],1.7,INK,.2,.02);}
  }};

/** Aragorn facing forward, from the shoulders up. Same space and pose fields as drawPrintPerson. */
export const drawAragornFrontInk=(ctx,pose={})=>drawPrintPerson(ctx,ARAGORN_INK,pose);
