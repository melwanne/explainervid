import {createPrintPen,scatter} from '../runtime/taisho-print.js';

/* Small full-body figures for wide action shots in the retro print style. They are backlit:
 * nearly solid ink with a thin chalk edge and warm light down one side, so the whole gesture
 * reads at phone size and sits with the painted portraits.
 * They stand with their feet on (0,0), are about 100 tall and face right. */
const INK='#0b0708',CHALK='#f1e2c4',GOLD='#f6c41c';
/** Parts are [path, width, colour, filled], drawn as one chalk outline with the colours inside. */
function solid(K,rim,parts) {
  for(const [d,w] of parts) K.line(d,w+2.2,rim);
  for(const [d,w,col,full] of parts){K.line(d,w+.6,INK);if(full) K.fill(d,col);else K.line(d,w-.6,col);}
}
const dot=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const hand=(x,y,a,l)=>[x+Math.cos(a)*l,y+Math.sin(a)*l];
/** An arm or leg that narrows from joint to joint. widths are half-widths at each point. */
const limb=(pts,widths)=>pts.slice(1).map(([x,y],i)=>{
  const [X,Y]=pts[i],l=Math.hypot(x-X,y-Y)||1,u=(x-X)/l,v=(y-Y)/l,a=widths[i],b=widths[i+1];
  return `M${X-v*a} ${Y+u*a}L${x-v*b} ${y+u*b}L${x+v*b} ${y-u*b}L${X+v*a} ${Y-u*a}Z`;}).join('')+pts.map(([x,y],i)=>dot(x,y,widths[i])).join('');
/** Points given along and across a direction, joined into a shape. */
const along=([x,y],a,list)=>`M${list.map(([p,q])=>`${x+Math.cos(a)*p-Math.sin(a)*q} ${y+Math.sin(a)*p+Math.cos(a)*q}`).join('L')}Z`;
/** A closed fist, or an open hand with four fingers and a thumb. Returns parts for solid(). */
function handParts(at,a,skin,open) {
  if(!open) return [[along(at,a,[[-1.4,-1.7],[1.6,-2.4],[3.7,-1.6],[4,1.2],[2.4,2.3],[-1.2,1.7]]),.4,skin,1]];
  const finger=(from,turn,l,w,side=0)=>{const q=hand(...at,a,from),p=[q[0]-Math.sin(a)*side,q[1]+Math.cos(a)*side];return [`M${p}L${hand(...p,a+turn,l)}`,w+.7,skin];};
  return [finger(1,-.85,4.6,1.2),...[-.3,-.1,.12,.36].map((v,i)=>finger(3,v,[4.4,5.1,4.8,3.8][i],1,[-1.6,-.6,.5,1.5][i])),[along(at,a,[[-1.4,-1.5],[2.6,-1.9],[4,-1],[4,1.3],[2.4,1.9],[-1.2,1.5]]),.3,skin,1]];
}
/** The lines that make a hand: knuckles on a fist, gaps between open fingers. */
function handLines(K,at,a,open) {
  const p=(u,v)=>[at[0]+Math.cos(a)*u-Math.sin(a)*v,at[1]+Math.sin(a)*u+Math.cos(a)*v];
  if(!open) for(const v of [-1,0,1]) K.line(`M${p(1.8,v)}L${p(3.8,v*1.05)}`,.32,'#7c4436');
}
/** A profile that reads as a face at any size: brow, eye, nostril, lips and pen shading. Shared box: x -1 to 12, y -101 to -83. */
const FACE='M-1 -94C-1 -101 7.6 -102 9.2 -96.6L9 -94.6C9.8 -93.4 11.4 -91.6 12 -90.7C11.9 -89.9 11 -89.7 10.2 -89.7L10.9 -88.6L10.2 -88L10.7 -86.9L9.9 -86.2C10.4 -84.4 9 -82.8 7 -83C4 -83.4 2 -85 1 -87L-1 -86Z';
function drawFace(K,{light,shade='#8a5a48',age=0}) {
  K.inside(FACE,()=>{
    K.fill('M-2 -104H2.6C.8 -97 3.4 -91 1.8 -87L4.6 -83L4 -80H-2Z','#3a1a14');
    for(let i=0;i<9;i++) K.pen([1.6,-94+i*1.1,3,-93.6+i*1.1,4,-93+i*1.1,5.2-.12*i,-92.2+i*1.1],.32,shade);
    for(let i=0;i<5;i++) K.pen([5.4+i*.7,-84.9+i*.2,5.8+i*.7,-84.3,6.2+i*.7,-83.7,6.4+i*.7,-83],.3,shade);
    K.line('M9.4 -98L9.2 -94.6L12.2 -90.6',1.1,light);K.line('M10.4 -86.4L9.8 -83.4',.9,light);
  });
  K.fill('M6 -93.5Q7.4 -94.7 9 -93.7Q8.4 -92.5 7.6 -92.4Q6.6 -92.5 6 -93.5Z','#fdf6ee');K.fill(dot(8,-93.4,.62),INK);
  K.pen([5.6,-93.5,6.6,-94.7,8,-94.8,9.2,-93.9],.62,INK,.3,.4);K.pen([5,-96,6.6,-97.1,8.4,-96.8,9.6,-95.6],1.25,INK,.2,.5);
  K.pen([10,-90.3,10.6,-90.9,11,-90.7,11.2,-90.2],.5,INK,.5,.3);K.pen([8.6,-87.9,9.4,-88.3,10.2,-88.2,10.9,-88],.85,'#8f2a24',.3,.5);
  K.pen([8.9,-91,8.2,-90,7.8,-89,8,-87.8],.34,shade,.3,.1);if(age) for(let i=0;i<3;i++) K.pen([5.4,-92.4+i*.7,5,-92+i*.7,4.6,-91.8+i*.7,4.2,-91.8+i*.8],.3,shade);
}

/** How each man looks from afar: cloak, tunic, legs, hair, beard, and what is on his head. */
export const WARRIORS={
  // Isildur: the plain high war-helm and the White Tree are from the books, the rest is ours.
  Isildur:{cloak:'#1a2a6a',tunic:'#17161f',leg:'#5a6070',hair:'#120c0c',helm:'#dfe5f0',tree:true,stand:{feet:[-9,9],nod:-.05,lean:-.02,off:[1.75,1.2]}},
  Aragorn:{cloak:'#24382c',tunic:'#3a2a20',leg:'#2a201a',hair:'#120c0c',stubble:true,stand:{feet:[-8,8],nod:.03,lean:.01,off:[1.5,.75]}},
  king:{cloak:'#8a1420',tunic:'#17120f',leg:'#17100c',hair:'#5a5048',beard:'#7a6e62',crown:'#c8c8d4',old:1,stand:{feet:[-6,8],nod:.05,lean:.02,off:[1.6,.7]}},
  hillman:{cloak:'#17120f',tunic:'#7a4a1c',leg:'#2a1c14',hair:'#3a2416',beard:'#4a3020',skin:'#e8c4a0',wraps:true,stand:{feet:[-9,6],nod:.1,lean:.04,off:[1.3,.55]}},
  spearman:{cloak:'#241a14',tunic:'#1f3a4a',leg:'#221812',hair:'#241610',cap:'#8a6a3a',stand:{feet:[-5,9],nod:-.03,lean:-.01,off:[1.8,1.5]}},
};
/** How each hobbit looks from afar. Hair, height and build follow the books; the coats are ours, and the
 * Fellowship share one grey-green cloak from Lorien. curls are [x,y,r] added to the ring round the head. */
const FRODO={cloak:'#0c1f16',fold:'#2f7a4a',coat:'#12301f',sleeve:'#163a26',hair:'#1c0d07',shine:'#b86a14',back:'#2a1210',skin:['#fcf3e8','#f4d8bc','#b89078'],eye:'#1d4f80',wide:1,ring:[7.3,1.6,2.4,1.3],seed:0,curls:[],
  face:'M-4 -76C-4 -85 9 -87 11 -79.5L11.4 -76.8L14 -74L11.6 -72.8L11.8 -71L10.8 -70.4C10.8 -67.4 8.6 -66 5 -66.4L-1 -67Z',nose:'M11.4 -80L11.2 -77L14 -74',brow:[5.6,-80.6,7.4,-81.8,9.4,-81.5,11,-80.3],mouth:[8.8,-70.3,9.8,-70.8,10.8,-70.7,11.7,-70.5]};
export const HOBBITS={
  Frodo:FRODO,
  // Brown curls, taller and steadier: a long straight nose, a heavy brow and a full jaw.
  Merry:{...FRODO,coat:'#8a2f14',sleeve:'#a03a18',hair:'#3a1c0c',shine:'#c87a34',back:'#4a2414',skin:['#f6dcc0','#eecaa4','#a87c60'],eye:'#5a3414',wide:1.06,ring:[7.6,1.2,3.3,.9],seed:5,curls:[[-5.6,-71.6,2.6]],
    face:'M-4 -76C-4 -85 9 -87 11 -80L11.8 -77.4L15 -73L12 -72L12.2 -70.4L11.4 -69.4C11.6 -65.8 8.8 -64 5 -64.8L-1 -66.4Z',nose:'M11.4 -80L11.8 -77.4L15 -73',brow:[5.4,-80,7.2,-81.3,9.6,-81,11.4,-79.4],mouth:[8.8,-69.8,9.8,-70,11,-69.9,12,-69.9]},
  // The youngest and smallest: hair almost golden, loose at the neck, a turned-up nose and a smile.
  Pippin:{...FRODO,coat:'#1c4a86',sleeve:'#2458a0',hair:'#a86a14',shine:'#ffe07a',back:'#8a4a1c',skin:['#fff0dc','#f8d8b8','#b89078'],eye:'#2a6a4a',wide:.97,ring:[7.8,2.4,2.2,1.6],seed:11,curls:[[-6.6,-72.6,2.8],[-5.8,-68.8,2.5],[12.2,-83.4,2]],
    face:'M-4 -76C-4 -85 9 -87.4 11.2 -79.6L10.9 -76.4L14 -75.4L12 -73L12 -71.2L11 -70.4C11.6 -67 8.4 -65.2 4.6 -66L-1 -67Z',nose:'M11.2 -79.6L10.9 -76.4L14 -75.4',brow:[5.6,-81.6,7.2,-83,9.2,-82.8,10.8,-81.4],mouth:[8,-71.2,9,-69.8,10.4,-69.8,11.9,-71]},
  // Sandy, tanned by the garden and stout.
  Sam:{...FRODO,coat:'#8c4a1a',sleeve:'#9c561f',hair:'#7e4c20',shine:'#e0a050',back:'#8a4a24',skin:['#e2a873','#d89a64','#96643c'],eye:'#5a3414',wide:1.24,ring:[6.9,1,2.3,.7],seed:7,
    face:'M-4 -76C-4 -85 9 -87 11 -79.5L11.4 -76.8L14 -74.4Q14.4 -72.8 12 -72.6L12 -71L11.2 -70.2C11.8 -66 8.6 -64.2 4.6 -65L-1 -66.4Z',nose:'M11.4 -80L11.4 -76.8L14 -74.4'},
};
const ITEMS={
  /** A long spear, held at the middle. broken 0-1 snaps it and drops the upper half. */
  spear(K,[x,y],a,t,glow,broken=0){
    const [u,v]=[Math.cos(a),Math.sin(a)],shaft=(p,q)=>{K.line(`M${x+u*p} ${y+v*p}L${x+u*q} ${y+v*q}`,3,INK);K.line(`M${x+u*p} ${y+v*p}L${x+u*q} ${y+v*q}`,1.7,'#a8763a');};
    shaft(-46,broken?5:56);
    if(broken){K.c.translate(x+u*5+16*broken,y+v*5+44*broken*broken);K.c.rotate(1.5*broken);K.c.translate(-x-u*5,-y-v*5);shaft(5,56);}
    K.line(`M${x+u*70} ${y+v*70}L${x+u*57-v*3.4} ${y+v*57+u*3.4}L${x+u*53} ${y+v*53}L${x+u*57+v*3.4} ${y+v*57-u*3.4}Z`,1.6);K.fill(`M${x+u*70} ${y+v*70}L${x+u*57-v*3.4} ${y+v*57+u*3.4}L${x+u*53} ${y+v*53}L${x+u*57+v*3.4} ${y+v*57-u*3.4}Z`,'#eef2f8');
  },
  /** Sting, which shines blue when orcs are near and plain steel otherwise. */
  sword(K,[x,y],a,t,glow){
    const [u,v]=[Math.cos(a),Math.sin(a)],tip=[x+u*46,y+v*46];
    if(glow) K.glow(x+u*24,y+v*24,34,14,'#7fd0ff',.75,a);
    K.line(`M${x-u*5} ${y-v*5}L${x+u*4} ${y+v*4}`,3.4,'#7a4a08');K.line(`M${x+u*4-v*5} ${y+v*4+u*5}L${x+u*4+v*5} ${y+v*4-u*5}`,2.6,'#d9a21b');
    K.fill(`M${x+u*5-v*2.6} ${y+v*5+u*2.6}L${tip[0]} ${tip[1]}L${x+u*5+v*2.6} ${y+v*5-u*2.6}Z`,glow?'#d8f4ff':'#fbf4e4');
  },
  ring(K,[x,y],a,t){
    const p=.8+.2*Math.sin(t*5);K.glow(x,y-5,26*p,26*p,'#ffd21e',.95);
    K.line(`M${x-5} ${y-6}a5 5.6 0 1 0 10 0a5 5.6 0 1 0 -10 0`,3,'#fff0a0');
  },
};
export const FIGURES={
  /** A hobbit in a travelling cloak. arm is the angle of the right arm: 0 ahead, -1.2 up and
   * clear of the face. tilt turns what he holds. light colours the edge that faces the light.
   * walk is a stride angle that keeps growing as he walks; leave it out to stand still.
   * who is a name in HOBBITS; name each one when two share a scene. */
  hobbit(K,{t,who='Frodo',walk=null,arm=0,tilt=0,lean=0,item=null,glow=false,wind=1,rim=CHALK,light=GOLD}){
    const {c}=K,L=HOBBITS[who],[SKIN,NEAR,FAR]=L.skin;c.rotate(lean);if(L.wide!==1) c.scale(L.wide,1);
    // Bare feet, broad and curly-haired on top
    const foot=(x,y)=>`M${x-2.4} ${y-6}L${x+2} ${y-6.4}Q${x+3.4} ${y-3.8} ${x+5.6} ${y-3}q.9 -.7 1.6 .3q1 -.3 1.4 .7q1 0 1.1 .9q.8 .4 .4 1.1L${x-3} ${y}Q${x-3.6} ${y-3} ${x-2.4} ${y-6}Z`,feet=[];
    const leg=(hip,side)=>{const s=side*Math.sin(walk),up=4*Math.max(0,side*Math.cos(walk)),x=2+12*s,y=-4-up;return [[limb([[hip,-31],[(hip+x)/2+2+up*.6,-17],[x,y-1]],[3.5,2.8,1.9]),.5,side>0?'#1c1210':'#140d0c',1],[foot(x,y+3.4),.4,side>0?NEAR:FAR,1]];};
    const f=wind*(4*Math.sin(t*3.1)+2.4*Math.sin(t*5.3)),sh=[4,-57],el=hand(...sh,arm+.28,14),wr=hand(...el,arm-.1,14),B=[-34-9*wind+f,-17-f*.6];
    const cape=`M4 -68C-7 -67 -12 -56 -15 -46C-20 -32 ${B[0]+14} ${B[1]-13} ${B[0]} ${B[1]}Q${B[0]+9} ${B[1]-1} ${B[0]+13} ${B[1]+5}Q${B[0]+20} ${B[1]-1} -13 -15Q-6 -12 0 -18L8 -40Z`,coat='M4 -68C-6 -65 -10 -50 -9 -30C-5 -26 6 -26 11 -30C14 -46 13 -62 4 -68Z';
    const curls=Array.from({length:13},(_,i)=>{const a=-4.1+i*.27,[ra,rb,ca,cb]=L.ring,r=ra+scatter(i+L.seed)*rb;return [2.5+Math.cos(a)*r,-79+Math.sin(a)*r,ca+scatter(i+4+L.seed)*cb];}).concat(L.curls),face=L.face;
    // One outline round everything, then the shapes inside it
    solid(K,rim,[[cape,.6,L.cloak,1],...(walk===null?[[limb([[-3,-31],[-7,-17],[-8,-5]],[3.5,2.8,1.9]),.5,'#140d0c',1],[limb([[6,-31],[9.4,-17],[8.6,-5]],[3.5,2.8,1.9]),.5,'#1c1210',1],[foot(-8,0),.4,FAR,1],[foot(8.6,0),.4,NEAR,1]]:[...leg(-2,-1),...leg(5,1)]),
      [coat,.6,L.coat,1],...curls.map(q=>[dot(...q),.4,L.hair,1]),[face,.5,SKIN,1]]);
    if(walk===null) for(const x of [-8,8.6]){for(let i=0;i<7;i++) K.pen([x+1+i*.8,-4.6+i*.22,x+1.6+i*.8,-5.4+i*.2,x+2.4+i*.8,-5+i*.2,x+2.2+i*.8,-4+i*.2],.4,'#3a1c0c');for(let i=0;i<3;i++) K.line(`M${x+7.4+i*.9} -1.4l.5 1`,.3,'#7c4436');}
    // Pale face with the back in shadow, and a few fine lines
    K.inside(face,()=>{K.fill('M-6 -90H1.6C.4 -82 2.4 -76 .6 -64H-6Z',L.back);for(let i=0;i<9;i++) K.pen([.8,-78+i*1.2,2.4,-77.7+i*1.2,3.6,-77.2+i*1.2,5-.1*i,-76.4+i*1.2],.36,'#8a5a48');K.line(L.nose,1.1,light);K.line('M11 -70L9.6 -66.6',.9,light);});
    K.fill('M6.4 -77.7Q8.2 -79.5 10.4 -77.9Q9.6 -76.3 8.4 -76.2Q7 -76.4 6.4 -77.7Z','#fdf6ee');K.fill(dot(9,-77.6,.85),L.eye);K.fill(dot(9.1,-77.6,.42),INK);K.pen([5.8,-77.6,7.4,-79.6,9.2,-79.5,10.8,-78],.75,INK,.3,.4);K.pen(L.brow,1,INK,.2,.4);
    K.pen([11.6,-73.4,12.2,-74,12.8,-73.8,13,-73.3],.5,INK,.5,.3);K.pen(L.mouth,.95,'#8f2a24',.3,.5);
    curls.slice(6).forEach(q=>K.fill(dot(...q),L.hair));
    // Folds, and light down the front edge
    for(let i=0;i<6;i++) K.pen([-6+i*1.5,-62,-11+i*1.2,-48,-15-i*2.6+f*.2,-34,B[0]*(.42+i*.1),B[1]-5+i],1,i%2?L.fold:INK);
    K.inside(coat,()=>{K.fill('M-12 -70H0C-5 -58 -3.6 -42 -4 -24H-12Z',INK);for(let i=0;i<9;i++) K.pen([-3.6,-60+i*3.4,-2,-59.6+i*3.4,-.6,-59+i*3.4,1+2*scatter(i),-58+i*3.4],.5,INK,.7,.05);K.light([7,-67,9.4,-56,9.6,-42,7.6,-27],[[16,-27],[16,-68]],{n:10,len:2.6,w:.5,dir:[1,.7],col:light});});
    if(walk===null) K.pen([10,-29,13,-22,11.6,-14,11.4,-5],1.5,light);
    curls.slice(5).forEach(([x,y,r],i)=>K.pen([x-r*.6,y-r*.3,x-r*.2,y-r,x+r*.6,y-r,x+r*.8,y-r*.1],.9,i%2?light:L.shine));
    if(item==='sword') ITEMS.sword(K,wr,arm+tilt,t,glow);
    const sleeve=limb([sh,el,hand(...el,arm-.1,11.4)],[3.7,3,2.2]);solid(K,rim,[...handParts(wr,arm-.1,NEAR,!item),[sleeve,.6,L.sleeve,1]]);handLines(K,wr,arm-.1,!item);K.inside(sleeve,()=>{for(let i=0;i<7;i++){const [x,y]=hand(...el,arm-.1,-4+i*2);K.pen([x,y-3,x+.6,y-1.4,x+.2,y,x-1,y+1.2],.45,INK,.6,.05);}});
    {const n=arm-Math.PI/2,o=v=>[v[0]-Math.cos(n)*2,v[1]-Math.sin(n)*2];K.line(`M${o(el)}L${o(hand(...el,arm-.1,9))}`,1.1,light);}
    if(item&&item!=='sword') ITEMS[item](K,wr,arm+tilt,t);
  },
  /** An Ent, walking like a tree on stiff legs. who is 'Treebeard', 'ent' or 'entwife' (bent, brown and
   * corn-haired, as in the book). arm and off are the angles of the near and far arm, walk a growing stride
   * angle, seed varies one from the next. Ents are about four times a hobbit's height. */
  ent(K,{t,who='ent',walk=null,arm=1.2,off=1.75,lean=0,seed=0,wind=1,rim=CHALK,light=GOLD}){
    const {c}=K,wife=who==='entwife',old=who==='Treebeard',bark=wife?'#7a4a26':'#4e5236',dark=wife?'#3a1f10':'#1c1f14',skin=wife?'#94602f':'#6d4526';c.rotate(lean+(wife?.05:0));
    const sway=wind*(Math.sin(t*1.6+seed)+.5*Math.sin(t*2.9+seed*2)),b=.3*Math.sin(t*1.3+seed);
    // Feet spread like roots, with too many toes
    const leg=(x,side)=>{const s=walk===null?0:side*Math.sin(walk),up=walk===null?0:4*Math.max(0,side*Math.cos(walk)),fx=x+13*s,y=-up,toes=[-6,-3.4,-1,1.6,4.4,7.4,10].map((d,i)=>`M${fx-1.5} ${y-6}Q${fx+d*.5} ${y-4} ${fx+d-.9} ${y}H${fx+d+.9}Q${fx+d*.7+1.4} ${y-4} ${fx+2.5} ${y-6}Z`).join('');
      return [[toes,.5,side>0?bark:dark,1],[limb([[x,-46],[(x+fx)/2+(side>0?1.8:-1),-31-up*.3],[(x+fx)/2+(side>0?.6:.8),-19-up*.6],[fx,y-9],[fx+.6,y-4.4]],[4.9,3.4,3.9,2.7,2.9]),.5,side>0?bark:dark,1]];};
    const reach=(sx,sy,a)=>{const e=hand(sx,sy,a,17),w=hand(...e,a-.22,16);return {e,w,d:limb([[sx,sy],hand(sx,sy,a+.12,8),e,hand(...e,a-.3,8),w],[2.5,1.7,2.1,1.25,1.5])+[-.62,-.34,-.1,.14,.4,.7].map(v=>limb([w,hand(...w,a-.22+v,3.6),hand(...w,a-.3+v*.8,7.6)],[.9,.65,.25])).join('')};};
    const near=reach(6.5,-73+b,arm+.02*sway),far=reach(-6.5,-73+b,off-.02*sway);
    const trunk=`M-8 -40C-10 -54 -11 -66 -8 -76C-6 -80 -5 -82 -5 -86L7 -86C7 -82 9 -79 10 -75C12 -64 10 -52 9.6 -40Q1 -36 -8 -40Z`,head=wife?'M-5 -82C-6 -90 -4 -97 1 -98C7 -98 9 -92 8.6 -88L10.6 -85.4L8.4 -84C8 -81 6 -79 2 -79Z':'M-5 -80C-6.4 -88 -5.6 -94 -4 -97L-5 -102L-1.4 -98.6L.6 -104L2.6 -98.8L6 -102L6 -97C8 -94 8.4 -91 8.4 -89.6L11.6 -85.6L8.6 -84.4C8.4 -81 6 -78 2 -78Z';
    solid(K,rim,[[far.d,.5,dark,1],...leg(-4,-1),...leg(4.6,1),[trunk,.5,bark,1],[head,.5,wife?'#a8682f':bark,1]]);
    // Bark runs unbroken from the trunk into the legs
    K.fill('M-7.6 -47H9.4V-37H-7.6Z',bark);K.fill('M-7.6 -47H-1.6L-1 -37H-7.6Z',dark);
    for(let i=0;i<(walk===null?18:0);i++){const x=-7+16*scatter(i+seed+60),y=-48+10*scatter(i+seed+80);K.pen([x,y,x+.6,y+3,x-.4,y+6,x+.2,y+10],.5+.7*scatter(i+9),i%4?INK:x>3?light:'#8a8c62',.3,.02);}
    if(walk===null) for(let i=0;i<22;i++){const s=i%2,x=(s?1.6:-6)+6*scatter(i+7),y=-34+24*scatter(i+17);K.pen([x,y,x+.5,y+2,x-.4,y+4,x+.2,y+7],.45+.5*scatter(i+3),i%5?INK:s?light:'#6c7050',.3,.02);}
    K.inside(trunk,()=>{K.fill('M-14 -90H-1C-4 -70 -1 -56 -2 -34H-14Z',dark);K.light([6,-88,9,-72,7,-54,7.4,-38],[[16,-38],[16,-88]],{n:10,len:3,w:.6,dir:[.4,1],col:light});for(let i=0;i<26;i++){const x=-9+19*scatter(i+seed),y=-84+40*scatter(i+40+seed);K.pen([x,y,x+.6,y+3,x-.5,y+6,x+.3,y+9],.5+.5*scatter(i+9),i%4?INK:light,.3,.02);}});
    K.inside(head,()=>{K.fill('M-9 -106H1C-1 -96 2 -88 0 -76H-9Z',dark);K.line(wife?'M8 -96L8.6 -88L10.6 -85.4':'M8 -96L8.6 -89L11.6 -85.6',1.2,light);if(wife) K.fill(dot(5.6,-85,1.25),'#b8402a');for(let i=0;i<8;i++) K.pen([-3+i*1.4,-97,-2.6+i*1.4,-95,-3.2+i*1.4,-93,-2.8+i*1.4,-91],.45,INK);});
    K.fill('M4 -90Q6 -92.4 8 -90.4Q6.6 -88 4 -90Z',INK);K.glow(6.2,-90.2,2.6,2.2,'#b8ff6a',.9);K.fill(dot(6.3,-90.2,.75),'#e8ffb0');
    if(wife) for(let i=0;i<13;i++){const u=i/12,x=-4.6+u*8,y=-93-4.4*Math.sin(u*3);K.lock([x,y,x-4,y+5,x-7+sway,y+13,x-6-3*scatter(i)+sway*1.6,y+22+5*scatter(i+5)],2.6,i+20,{base:'#d9a83a',strands:['#f3d070','#8a5a18'],shine:['#fff3b8'],edge:.8,root:.4});}
    else{for(let i=0;i<9;i++){const u=i/8,x=1+u*8,y=-82.5+1.5*Math.sin(u*3),l=(old?25:12)+5*scatter(i+seed);K.lock([x,y,x+1.4,y+l*.3,x+1+sway*.5,y+l*.7,x-1.4+sway,y+l],2.7,i+seed,{base:'#9aa08a',strands:['#cfd2b8','#5c6452'],shine:['#f3f0d0'],edge:.8,root:.4});}
      for(let i=0;i<15;i++){const a=-2.8+i*.17,r=8+4*scatter(i+seed+6),x=1+Math.cos(a)*r+sway*.5,y=-97+Math.sin(a)*r*.9;K.pen([1,-97,1+Math.cos(a)*4,-98,x,y+1,x,y],.7,INK,.6,.3);for(let j=0;j<3;j++){const q=a+(j-1)*1.1+sway*.05,l=3+1.4*scatter(i*3+j),X=x+Math.cos(q)*l,Y=y+Math.sin(q)*l,m=[(x+X)/2-Math.sin(q)*1.5,(y+Y)/2+Math.cos(q)*1.5],n=[(x+X)/2+Math.sin(q)*1.5,(y+Y)/2-Math.cos(q)*1.5],leaf=`M${x} ${y}Q${m} ${X} ${Y}Q${n} ${x} ${y}Z`;K.line(leaf,.9,INK);K.fill(leaf,i>10?light:(i+j)%2?'#4f7a3a':'#2c5230');}}}
    if(wife) for(let i=0;i<16;i++){const x=-8+17*scatter(i+3),y=-54+16*scatter(i+33);K.fill(dot(x,y,1.5),INK);K.fill(dot(x,y,1.1),i%3?'#5f8a3a':'#e0b040');}
    solid(K,rim,[[near.d,.5,skin,1]]);K.line(`M6.5 ${-74+b}L${near.e[0]} ${near.e[1]-1.4}L${near.w[0]} ${near.w[1]-1}`,.9,light);
  },
  /** A grown man in a cloak. who is a name in WARRIORS, which also sets how he stands. arm and tilt work
   * as for the hobbit, off is the angle of the far arm, kneel 0-1 goes down on one knee, bow 0-1 lowers
   * the head, walk is a growing stride angle, item is sword or spear, broken 0-1 snaps the spear.
   * For a ghost, draw him inside drawSpectral. */
  warrior(K,{t,who='hillman',walk=null,arm=.9,tilt=0,lean=0,kneel=0,bow=0,off=null,item=null,broken=0,wind=1,rim=CHALK,light=GOLD}){
    const {c}=K,L=WARRIORS[who],P=L.stand,skin=L.skin??'#f4e2d0',d=25*kneel,mix=(a,b)=>a.map((v,i)=>v+(b[i]-v)*kneel),f=wind*(4*Math.sin(t*3.1)+2*Math.sin(t*5.3)),breath=.35*Math.sin(t*1.9);c.rotate(lean);
    const boot=([x,y])=>`M${x-2.7} ${y-10}L${x+2.6} ${y-10}L${x+3} ${y-3.4}Q${x+7.6} ${y-2.8} ${x+9.4} ${y}L${x-3.2} ${y}Z`;
    const leg=(hip,knee,foot,near)=>[[limb([hip,knee,[foot[0],foot[1]-8]],[4,3,2.2]),.5,near?L.leg:'#120c0c',1],[boot(foot),.5,near?'#2a1a12':'#120c0c',1]];
    const stride=side=>{const s=side*Math.sin(walk),up=5*Math.max(0,side*Math.cos(walk)),x=1+16*s;return leg([side*2,-48],[(x+side*2)/2+4+up*.8,-26-up*.3],[x,-up],side>0);};
    const back=mix([P.feet[0],0],[-20,0]),fore=mix([P.feet[1],0],[13,0]);
    solid(K,rim,walk===null?[...leg([-3,-48+d],mix([P.feet[0]+1,-26],[-7,-5]),back,false),...leg([4,-48+d],mix([P.feet[1]+1,-26],[15,-24]),fore,true)]:[...stride(-1),...stride(1)]);
    if(walk===null){K.pen([fore[0]+2.6,-10,fore[0]+3.2,-14,fore[0]+3.2,-19,fore[0]+3.4,-23],1,light);if(L.wraps) for(let i=0;i<4;i++) K.line(`M${fore[0]-2} ${-11-i*3}L${fore[0]+2.8} ${-12.6-i*3}`,.5,'#c8a878');}
    c.save();c.translate(0,d+breath*(1-kneel));c.translate(0,-50);c.rotate(P.lean*(1-kneel));c.translate(0,50);
    const sh=[4.5,-76.5],el=hand(...sh,arm+.26,14),wr=hand(...el,arm-.13,13),B=[-24-8*wind+f,-(kneel?28:13)-f*.5],hem=kneel?-30:-34;
    const swing=walk===null?0:.55*Math.sin(walk),sh2=[7,-76],el2=hand(...sh2,(off??P.off[0])-swing,13),wr2=hand(...el2,(off===null?P.off[1]:off-.2)-swing,12);
    const cape=`M5 -84C-6 -84 -11 -72 -13 -58C-16 -40 ${B[0]+9} ${B[1]-14} ${B[0]} ${B[1]}Q${B[0]+7} ${B[1]} ${B[0]+11} ${B[1]+5}Q${B[0]+17} ${B[1]} -7 ${B[1]+3}L6 -50Z`;
    const coat=`M4 -83.5C-5 -82 -9.6 -76 -9 -67C-8.6 -60 -6.8 -57 -6.6 -53.6L-9.6 ${hem}Q1 ${hem+5} 12.4 ${hem}L8.8 -53.6C9.6 -58 13 -64 12.4 -72C12 -79 8.4 -82.6 4 -83.5Z`;
    // Cloak, far arm, neck, then the tunic over them
    solid(K,rim,[[cape,.6,L.cloak,1],[limb([sh2,el2,wr2],[3,2.5,1.7]),.5,'#120c0c',1],...handParts(wr2,(off===null?P.off[1]:off-.2)-swing,'#b89078',false),[limb([[3.4,-88],[3.6,-81]],[2.7,3.2]),.4,skin,1],[coat,.6,L.tunic,1]]);
    K.inside(cape,()=>{K.fill(`M6 -84C-4 -76 -7 -60 -7 -46L${B[0]+17} ${B[1]+4}L-4 ${B[1]+8}L10 -50Z`,INK);for(let i=0;i<8;i++) K.pen([-3-i*.7,-78+i*1.2,-9-i*.4,-62,-12-i*1.6+f*.2,-42,B[0]*(.36+i*.08),B[1]-2],.55+.25*(i%3),i%3===1?rim+'88':INK);});
    K.inside(coat,()=>{
      K.fill(`M-12 -86H1C-5 -74 -3 -62 -2.4 -54L-4.6 ${hem+6}H-14Z`,INK);
      for(let i=0;i<11;i++) K.pen([-3+i*.35,-78+i*2.1,-1+i*.35,-77.6+i*2.1,.6+i*.3,-77+i*2.1,2+2*scatter(i),-76+i*2.1],.5,INK,.7,.05);
      for(let i=0;i<7;i++) K.pen([-3+i*1.8,-53,-3.4+i*2,-47,-4+i*2.3,-41,-4.6+i*2.5,hem+2],.45+.35*(i%2),INK);
      K.light([10.2,-82,9.4,-74,10.8,-64,6.9,-53.6],[[16,-53],[16,-84]],{n:9,len:2.8,w:.5,dir:[1,.7],col:light});K.light([7.2,-53.6,8.4,-46,9.4,-40,10,hem+3],[[17,hem+3],[14,-53.6]],{n:5,len:2.6,w:.45,dir:[1,.8],col:light});
    });
    K.line('M-6.6 -53.6Q1 -51.8 8.8 -53.6',2.1);K.line('M-6 -53.9Q1 -52.3 8.4 -54',.4,'#a8763a');K.line('M3.4 -54.6H6V-51.6H3.4Z',.7,GOLD);K.line(`M-8.8 ${hem-.8}Q1 ${hem+3.6} 11.6 ${hem-.8}`,.5,rim+'99');
    if(L.tree) K.line('M4 -57.5V-70M4 -62L.6 -66.6M4 -62L7.4 -66.6M4 -66L1.4 -70.6M4 -66L6.6 -70.6',.9,'#fbf4e4');
    K.line(dot(-1.6,-79.6,1.3),1.5);K.fill(dot(-1.6,-79.6,1.2),GOLD);
    handLines(K,wr2,(off===null?P.off[1]:off-.2)-swing,false);
    // Head: about a seventh of his height
    c.save();c.translate(3,-85);c.rotate(.55*bow+P.nod);c.scale(.76,.8);c.translate(-3,84+2*bow);
    const mane='M4 -102.4C-5 -103 -7 -95 -6 -88C-6.4 -83 -8 -80 -8.6 -77Q-3 -76 .4 -80L1.4 -91Q3 -95 9.4 -96.8C9.4 -100.6 7.6 -102.4 4 -102.4Z';
    solid(K,rim,[[mane,.5,L.hair,1],[FACE,.4,skin,1]]);drawFace(K,{light,age:L.old});K.fill(mane,L.hair);
    for(let i=0;i<9;i++) K.pen([4-i*.4,-101.6+i*.2,-3+i*.3,-99+i*.5,-4.6+i*.6,-90,-7+i*.85,-78],.4,i%3?'#050303':i%2?light:'#8a6a50');
    if(L.stubble) for(let i=0;i<22;i++){const x=4.6+5*scatter(i+3),y=-87.4+4*scatter(i+31);if(y>-88+(10-x)*.35) K.line(`M${x} ${y}l.15 .5`,.26,'#2c1d1a');}
    if(L.beard){const p='M1.4 -89.4Q5 -87.2 8.2 -89.4Q10 -89.6 11 -88.6L10 -87.6L11 -86.4C11 -82 9 -77.6 6.4 -74.4C2.4 -77.6 .4 -84 1.4 -89.4Z';solid(K,rim,[]);K.line(p,.5);K.fill(p,L.beard);K.pen([8.4,-87.6,9.2,-88,10,-87.9,10.6,-87.7],.7,'#5a1a16',.4,.5);for(let i=0;i<8;i++) K.pen([2.4+i,-87.4+.3*Math.abs(i-3),2.8+i*.9,-84,4+i*.6,-80,5.4+i*.24,-75.6],.38,i%3?'#1a100c':light);}
    if(L.helm){const p='M-6 -92C-7 -101 -2 -108 3 -114C9 -108 12 -101 10.6 -95.8L6.4 -97L5 -93.6L1.6 -95L-.6 -86L-5 -84Z';solid(K,rim,[[p,.6,L.helm,1]]);K.inside(p,()=>{K.fill('M-8 -84V-104L2 -116C-3 -106 -3.4 -96 -1.6 -84Z','#2a3048');for(let i=0;i<8;i++) K.pen([-2.4,-104+i*2,-1,-103.7+i*2,.2,-103.2+i*2,1.4,-102.4+i*2],.4,'#4a5270');K.light([4,-115,6,-108,8.4,-102,8,-95],[[14,-95],[12,-115]],{n:7,len:1.8,w:.4,col:light});});}
    if(L.cap){const p='M-6 -95C-6 -104 9.6 -105 10.4 -96.6Z';solid(K,rim,[[p,.6,L.cap,1]]);K.inside(p,()=>{K.fill('M-7 -94V-106H0C-3 -102 -3 -98 -2.4 -94Z','#2a1a0c');K.light([6,-105,7.4,-102,8,-99,8,-96],[[12,-96],[12,-105]],{n:4,len:1.4,w:.4,col:light});});K.line('M-5.6 -95.8L10 -97.2',.9,'#4a3418');}
    if(L.crown){const p='M-6 -96L-8 -105L-3 -101L0 -109L3 -102L7.6 -108L8 -101L11.4 -103.6L10.4 -96Q2 -99 -6 -96Z';solid(K,rim,[[p,.6,L.crown,1]]);K.inside(p,()=>{K.fill('M-9 -95V-107L-2 -104L-1.6 -95Z','#2a2a36');K.light([7.4,-109,7.8,-104,8,-100,8,-95],[[13,-95],[13,-109]],{n:4,len:1.4,w:.4,col:light});});K.line('M-5 -97Q3 -100 10 -97',.9,'#4a4a56');}
    c.restore();
    if(item){c.save();ITEMS[item](K,wr,arm+tilt,t,false,broken);c.restore();}
    const sleeve=limb([sh,el,hand(...el,arm-.13,11)],[3.9,3.1,2.3]),a=arm-.13,at=(q,u,v)=>[q[0]+Math.cos(a)*u-Math.sin(a)*v,q[1]+Math.sin(a)*u+Math.cos(a)*v];
    solid(K,rim,[...handParts(wr,a,skin,!item),[sleeve,.6,L.tunic,1]]);handLines(K,wr,a,!item);
    K.inside(sleeve,()=>{for(let i=0;i<8;i++){const p=at(el,-4+i*1.9,-2.4);K.pen([...p,...at(p,.5,1),...at(p,.3,1.8),...at(p,-.8,2.6+scatter(i))],.42,INK,.6,.05);}K.light([...at(el,-1,1.6),...at(el,3,1),...at(el,7,1.2),...at(el,11,.7)],[at(el,12,5),at(el,-1,5)],{n:5,len:1.2,w:.32,dir:[-Math.sin(a)-.4*Math.cos(a),Math.cos(a)-.4*Math.sin(a)],col:light});});
    K.line(`M${at(el,10.4,-2.3)}L${at(el,10.4,2.3)}`,1.1,'#a8763a');
    c.restore();
  },
  /** Gollum crouching. plead 0-1 lifts his hands before his face. item: 'ring' goes in his hand. */
  gollum(K,{t,plead=0,item=null,rim=CHALK,light='#cfd9b4'}){
    const q=.9*Math.sin(t*17)*plead+.8*Math.sin(t*2.6)*(1-plead),sh=[13,-31+q],mix=(m,n)=>m.map((v,i)=>v+(n[i]-v)*plead),dark='#1f281c',mid='#465540';
    const el=mix([24,-14],[27,-27]),wr=mix([31,-1],[39,-39+q]),low=mix([20,-8],[25,-22]),far=mix([24,0],[34,-33-q]);
    const fan=(p,to,l)=>[-.55,-.2,.15,.5].map(v=>{const m=hand(...p,to+v,l*.6);return `M${p}L${m}L${hand(...m,to+v*.4+.25,l*.5)}`;}).join('');
    const head=`M13 ${-46+q}C12 -57 27 -60 32 -51C33.6 -47 31 -41 26 -38.6C20 -36.4 14 -39 13 ${-46+q}Z`;
    solid(K,rim,[[limb([sh,low,far],[2,1.5,1]),.5,dark,1],[fan(far,-1.2*plead+.4*(1-plead),7),1.6,dark],[limb([[-12,-10],[1,-26],[-6,-3],[4,-.6]],[3.2,2.1,1.5,.9]),.5,dark,1],['M-12 -10C-16 -22 -6 -34 12 -32',8.6,mid],[limb([[-11,-10],[8,-23],[3,-3],[14,-.6]],[3.4,2.3,1.6,1]),.5,mid,1],[limb([[13,-33],[19,-41]],[2.6,2.1]),.5,mid,1],[head,.6,mid,1],[limb([sh,el,wr],[2.3,1.7,1.1]),.5,mid,1],[fan(wr,-1.2*plead+.4*(1-plead),8),1.8,mid]]);
    // The face: thin hair, brow, flat nose, a wide mouth, and pen shading down the back of the skull
    K.inside(head,()=>{for(let i=0;i<10;i++) K.pen([12.6+i*.35,-52+i*1.5,14,-51.6+i*1.5,15.2,-51+i*1.5,16.8,-50+i*1.5],.45,INK,.6,.05);});for(let i=0;i<5;i++) K.pen([21+i,-57.6+q,16+i*.8,-58+q,12+i,-53+q,10.6+i*1.1,-45+q+i],.5,INK);
    K.pen([20.6,-50.6+q,23,-52.4+q,26,-51.6+q,27,-49.6+q],.8,INK,.3,.3);K.pen([28,-51+q,29.4,-52.2+q,31,-51.8+q,32,-50.2+q],.7,INK,.3,.3);K.pen([27.4,-47+q,28.8,-45.2+q,28.6,-44.2+q,27.2,-44+q],.6,INK,.3,.4);K.pen([21.6,-41.6+q,24.4,-43+q,28,-42.8+q,30.4,-41.6+q],.8,INK,.3,.4);

    // Spine, ribs and brow catch the moon
    K.pen([-16,-14,-16,-25,-5,-36,9,-36],1.6,light);for(let i=0;i<5;i++) K.pen([-9+i*4,-30-i*.8,-7+i*4,-27,-6+i*4,-25,-6+i*4,-22],.9,light);
    K.pen([4,-23,7,-24,9,-20,6,-12],1.3,light);K.pen([15,-51,19,-57,27,-57,31,-51],1.5,light);
    const open=Math.abs(Math.sin(t*.9+1))<.06?.2:1;for(const x of [24.4,30]){K.glow(x,-47.5+q,5,4.6,'#c8ff8a',.75);K.c.fillStyle='#f0ffc8';K.c.beginPath();K.c.ellipse(x,-47.5+q,1.7,1.9*open,0,0,7);K.c.fill();}
    if(item) ITEMS[item](K,wr,0,t);
  },
  /** Gollum falling on his back, one hand still holding the Ring up. Here (0,0) is his middle. */
  'gollum falling'(K,{t,spin=0,item='ring',rim=CHALK,light='#ffb03b'}){
    K.c.rotate(spin);
    const a=4*Math.sin(t*13),b=4*Math.sin(t*11+2),dark='#1f281c',mid='#465540',wr=[33,-43+a*.4],free=[4,-40+b];
    const fingers=(p,to)=>[-.55,-.2,.15,.5].map(v=>{const m=hand(...p,to+v,4.6);return `M${p}L${m}L${hand(...m,to+v*.4+.25,3.8)}`;}).join('');
    solid(K,rim,[[limb([[8,-4],[-2,-22],free],[2.2,1.6,1]),.5,dark,1],[fingers(free,-1.8),1.6,dark],[limb([[-16,8],[-34,-6+b],[-46,-22+b],[-54,-20+b]],[3.2,2.2,1.5,.9]),.5,dark,1],
      ['M-17 8C-12 16 6 12 16 0',9,mid],[limb([[-17,9],[-30,22+a],[-47,16+a],[-55,20+a]],[3.4,2.3,1.6,1]),.5,mid,1],['M15 -1L22 -6',4.8,mid],
      ['M17 -7C15 -18 28 -26 37 -19C43 -13 40 -3 32 -1C25 1 18 -1 17 -7Z',.6,mid,1],[limb([[14,-3],[26,-26],wr],[2.6,1.8,1.2]),.5,mid,1],[fingers(wr,-1.4),1.8,mid]]);
    K.pen([-16,14,-6,18,8,14,17,4],1.7,light);for(let i=0;i<5;i++) K.pen([-10+i*5,8-i*1.2,-9+i*5,12-i*1.4,-8+i*5,14-i*1.6,-6+i*5,15-i*2],.9,light);
    K.pen([20,0,28,3,37,-1,41,-9],1.5,light);
    // Wide eyes and an open mouth, turned up to the Ring
    for(const [x,y] of [[27,-17],[33.4,-15]]){K.glow(x,y,5.4,5,'#c8ff8a',.8);K.fill(dot(x,y,2.1),'#f0ffc8');K.fill(dot(x+.5,y-.7,.8),INK);}
    K.fill('M32 -9C35 -11 38 -9 37 -6.6C35 -5 32.4 -6 32 -9Z',INK);
    if(item) ITEMS[item](K,wr,0,t);
  },
};
/** Draws a figure with its feet at (x,y), or its middle for one in the air. size is its height; facing -1 turns it left. */
export function drawPrintFigure(ctx,name,{x=0,y=0,size=400,facing=1,t=0,...pose}={}) {
  if(!Object.hasOwn(FIGURES,name)) throw new RangeError(`No figure called ${name}`);
  ctx.save();ctx.translate(x,y);ctx.scale(size/100*facing,size/100);FIGURES[name](createPrintPen(ctx),{t,...pose});ctx.restore();
}
