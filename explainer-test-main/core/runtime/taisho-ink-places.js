import {createPrintPen,drawBanner,drawBirds,drawEmbers,drawFireflies,eyeSweep,scatter as rnd} from './taisho-print.js';
import {isWoodblock,curlFlame,cloudScrolls,wipeSky,greatRing} from './taisho-woodblock.js';

/* Places in the cast's flat ink look: even colours stacked from far to near, form from thin ink lines, and no
 * gradients, side light or black shadow. Same names, sizes and `ground` as PRINT_BACKDROPS. */
const INK='#0a070c',wrap=v=>v-Math.floor(v);
const disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p;};
/** Fill with an ink outline round it. */
const shape=(K,p,col,w=4)=>{K.fill(p,col);K.line(p,w,INK);};

/** A flat cloud with a scalloped top and two curling ink lines. */
function cloud(K,x,y,s,col,i,tall=1) {
  const n=5,top=[];let d=`M${x-s} ${y}`;
  for(let j=0;j<n;j++){const a=x-s+2*s*j/n,b=a+2*s/n,h=s*tall*(.2+.3*Math.sin(Math.PI*(j+.5)/n)+.08*rnd(i*7+j));top.push([a,b,h]);d+=`C${a-s*.06} ${y-h} ${b+s*.06} ${y-h} ${b} ${y-(j<n-1?h*.32:0)}`;}
  shape(K,`${d}C${x+s*.5} ${y+s*.1*tall} ${x-s*.5} ${y+s*.1*tall} ${x-s} ${y}Z`,col,3.4);
  if(isWoodblock()) return cloudScrolls(K,y,top);
  for(const j of [1,3]){const [a,b,h]=top[j];K.pen([a+s*.06,y-h*.1,a+s*.1,y-h*.55,b-s*.1,y-h*.6,b-s*.07,y-h*.26],3,INK,.1,.05);}
}
/** A clump of leaves: a scalloped round with a few leaf-shaped ink marks. */
function cloudLeaf(K,x,y,r,col,seed,t) {
  let d='';const n=9,at=j=>{const a=j/n*6.283+rnd(seed)*2;return [x+Math.cos(a)*r,y+Math.sin(a)*r*.72];};
  for(let j=0;j<n;j++){const [a,b]=at(j),[e,f]=at(j+1),mx=(a+e)/2,my=(b+f)/2;d+=`${j?'':`M${a} ${b}`}Q${x+(mx-x)*1.42} ${y+(my-y)*1.42} ${e} ${f}`;}
  shape(K,d+'Z',col,5);
  for(let j=0;j<5;j++){const a=rnd(seed+j*3)*6.283+.1*Math.sin(t*1.8+j),q=r*(.25+.4*rnd(seed+j)),X=x+Math.cos(j*1.3+seed)*q,Y=y+Math.sin(j*1.3+seed)*q*.7,l=r*.2;K.pen([X,Y,X+l*.4*Math.cos(a),Y+l*.4+l*.2*Math.sin(a),X+l*.8*Math.cos(a),Y+l*.7,X+l*Math.cos(a),Y+l*1.1],4,INK,.1,.04);}
}
/** Flat bands of sky with slowly wavering edges: [[top as a share of ground, colour], ...], far to near. */
function bands(K,W,H,ground,t,list) {
  list.forEach(([y,col],k)=>{
    if(!k){K.fill(`M0 0H${W}V${H}H0Z`,col);return;}
    let d=`M0 ${H}V${ground*y}`;for(let i=0;i<=90;i++) d+=`L${W*i/90} ${ground*(y+.018*Math.sin(i*.075*k+k*2+t*.35)+.007*Math.sin(i*.19+k-t*.5))}`;K.fill(d+`V${H}Z`,col);});
  if(isWoodblock()) wipeSky(K.c,{W,H});
}
function stars(K,W,h,t,count,seed) {
  const {c}=K;for(let i=0;i<count;i++){c.globalAlpha=.35+.65*Math.max(0,Math.sin(t*(1+rnd(i)*2)+i*3));K.fill(disc(W*rnd(i+seed),h*rnd(i+seed+70),1.6+2.8*rnd(i+seed+40)**3),'#f6efd6');}c.globalAlpha=1;
}
/** Clouds drifting across and round again. tall squashes them into fog, rows are heights as shares of spread. */
function clouds(K,{W,y,spread,count,seed,t,cols,size=1,speed=.02,tall=1,rows=[0,.72,.36,1]}) {
  for(let i=0;i<count;i++){const s=(150+110*rnd(i+seed+10))*size,x=-s+wrap((i+.5*rnd(i+seed+20))/count+t*speed*(.8+.4*rnd(i+seed+30)))*(W+2*s);cloud(K,x,y+spread*(rows[i%rows.length]+.08*rnd(i+seed+40)),s,cols[i%cols.length],i+seed,tall);}
}
/** A bank of cloud right across the picture, filled down to the bottom. */
function bank(K,W,H,y,r,col,t,seed) {
  const n=Math.ceil(W/r/1.5)+3,x0=-r*1.5+r*.5*Math.sin(t*.22+seed),X=i=>x0+i*r*1.5;let d=`M${X(0)} ${H+20}V${y}`;
  for(let i=0;i<n;i++){const h=r*(.7+.5*rnd(i+seed));d+=`C${X(i)} ${y-h*1.25} ${X(i+1)} ${y-h*1.25} ${X(i+1)} ${y}`;}shape(K,d+`V${H+20}Z`,col,4);
  for(let i=0;i<n;i++) K.pen([X(i)+r*.3,y+r*.2,X(i)+r*.45,y-r*.2,X(i)+r*.75,y-r*.42,X(i)+r*1.1,y-r*.4],3,INK,.1,.05);
}
/** Short ink strokes scattered evenly, no two on top of each other. at(x,y) may turn them: it returns the slant. */
function strokes(K,{x,y,w,h,nx,ny,len,seed=0,width=3.4,cols=[INK],slant=()=>0}) {
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){
    const X=x+w*(i+.15+.7*rnd(i+j*19+seed)+(j%2?.25:-.25))/nx,Y=y+h*(j+.6*rnd(i+j*23+seed+7))/ny,l=len*(.6+.8*rnd(i+j*29+seed+3)),s=slant(X,Y)*l;
    K.pen([X,Y,X+s*.4+l*.05,Y+l*.3,X+s*.7-l*.04,Y+l*.7,X+s,Y+l],width*(.7+.6*rnd(i+j*7+seed)),cols[(i+j*2)%cols.length],.12,.04);
  }
}
/** Ripples or cracks lying flat on the ground, larger toward the viewer. */
function ripples(K,{W,y,H,t,count,seed=0,cols,drift=0,size=1}) {
  for(let i=0;i<count;i++){const v=(i+rnd(i+seed))/count,x=W*(wrap(rnd(i+seed+9)+t*drift*(.5+v))*1.24-.12),Y=y+(H-y)*v**1.25+(drift?4*Math.sin(t*1.6+i):0),l=W*(.02+.06*v)*(.6+.8*rnd(i+seed+5))*size;K.pen([x-l,Y,x-l*.3,Y-4-6*v,x+l*.3,Y+3+5*v,x+l,Y],2.4+4.5*v,cols[i%cols.length],.12,.04);}
}
/** One tongue of fire in flat colours, each inside the last. */
function flame(K,x,y,w,h,s,cols,edge=4) {
  if(curlFlame(K,x,y,w,h,s,cols,edge)) return;
  cols.forEach((col,i)=>{const k=1-i*.3,a=w*k,b=h*k*(i?.9:1),q=s*k,p=`M${x-a} ${y}C${x-a*1.7} ${y-b*.4} ${x-a*.2-q*.5} ${y-b*.55} ${x+q} ${y-b}C${x+a*.15+q*.3} ${y-b*.66} ${x+a*1.9} ${y-b*.5} ${x+a} ${y}Z`;if(!i&&edge) K.line(p,edge,INK);K.fill(p,col);});
}
/** Rough ground or far peaks: points alternate high and low. Returns its outline. */
function ridge(K,W,H,y,{n=12,rise,rough=.5,seed=0,col,w=5}) {
  const pts=Array.from({length:n+1},(_,i)=>[W*((i+(i%n?(rnd(i+seed)-.5)*rough:0))/n*1.1-.05),y-(i%2?rise*(.45+.55*rnd(i+seed+5)):rise*.16*rnd(i+seed+9))]),p=`M${-W*.1} ${H+20}V${pts[0][1]}L${pts.map(q=>q.join(' ')).join('L')}L${W*1.1} ${pts[n][1]}V${H+20}Z`;
  shape(K,p,col,w);return {p,pts};
}
/** Mordor's broken ground, in two flat steps with cracks. */
function waste(K,W,H,ground,t,[far,near],light,seed=0) {
  const {inside}=K,u=Math.min(W,ground*1.2)/1080;
  const a=ridge(K,W,H,ground*.93,{n:14,rise:ground*.13,seed:seed+40,col:far});
  inside(a.p,()=>{a.pts.forEach(([x,y],i)=>{if(i%2) for(const s of [-.1,.35]) K.pen([x+s*20,y+14,x+W*.012*(s>0?1:-1),y+ground*.02,x+W*.018*(s>0?1:-1),y+ground*.045,x+W*.03*(s>0?1:-1),y+ground*.08],3.6*u+1,INK,.1,.03);});});
  const b=ridge(K,W,H,ground*1.0,{n:9,rise:ground*.035,rough:.7,seed:seed+80,col:near});
  inside(b.p,()=>ripples(K,{W,y:ground*1.01,H,t,count:26,seed:seed+11,cols:[INK,INK,light]}));
}
const slit=(K,x,y,w,h,col)=>shape(K,`M${x-w} ${y}V${y-h*.6}Q${x-w*.8} ${y-h} ${x} ${y-h*1.15}Q${x+w*.8} ${y-h} ${x+w} ${y-h*.6}V${y}Z`,col,2.6);
/** Chimney smoke as one flat ribbon that curls and thins as it climbs. */
function smoke(K,x,y,height,size,t,seed,col='#c3d3cf') {
  const at=u=>[x+u*height*.24+Math.sin(u*7-t*1.5+seed)*40*u*size,y-u*height],L=[],R=[];
  for(let i=0;i<=26;i++){const u=i/26,[a,b]=at(u),w=size*(7+30*Math.sin(Math.PI*Math.pow(u,.7))*(.75+.25*Math.sin(u*13-t*2.2+seed)))*(1-u*.35)*Math.min(1,(1-u)*5);L.push(`${a-w} ${b}`);R.unshift(`${a+w} ${b}`);}
  shape(K,'M'+[...L,...R].join('L')+'Z',col,3);
  const q=[.16,.36,.56,.8].flatMap(at);K.pen(q,2.6,INK,.1,.05);
}
/** Blades of grass in tufts, bending together in the wind. */
function tufts(K,{x,y,w,h,count,seed,t,size=1,light}) {
  for(let i=0;i<count;i++){
    const X=x+w*rnd(i+seed),Y=y+h*rnd(i+seed+200),lean=(7+9*Math.sin(t*1.8+X*.011))*size,col=i%5?INK:light;
    for(const k of [-1,0,1]) K.pen([X+k*5*size,Y,X+k*7*size,Y-10*size,X+k*9*size+lean*.4,Y-20*size,X+k*11*size+lean,Y-(30-6*Math.abs(k))*size],2.6*size,col,.5,.05);
  }
}
/** The flowers of Bag End's garden: snapdragons and sunflowers, red and golden. */
function flowers(K,{x,y,w,count,seed,t,size}) {
  for(let i=0;i<count;i++){
    const X=x+w*(i+.5*rnd(i+seed))/count,Y=y+16*size*rnd(i+seed+30),h=(34+34*rnd(i+seed+9))*size,s=Math.sin(t*1.6+X*.013+i)*6*size,sun=i%3===1,col=sun?'#e6b53a':i%2?'#c2402f':'#df6f3c';
    K.pen([X,Y,X,Y-h*.4,X+s*.4,Y-h*.7,X+s,Y-h],4*size,INK,.6,.5);
    if(sun){const r=11*size;for(let j=0;j<9;j++){const a=j/9*6.283,p=new Path2D();p.ellipse(X+s+Math.cos(a)*r,Y-h+Math.sin(a)*r,r*.62,r*.36,a,0,7);K.line(p,2.4*size,INK);K.fill(p,col);}shape(K,disc(X+s,Y-h,r*.62),'#6b4320',2*size);}
    else for(let j=0;j<4;j++) shape(K,disc(X+s*(1-j*.16)+(j%2?4:-4)*size,Y-h+j*9*size,(5+j*1.3)*size),col,2.2*size);
  }
}
/** The Party Tree: one broad crown in flat scallops. */
function tree(K,x,y,s,t) {
  shape(K,`M${x-s*.09} ${y+s*.1}C${x-s*.04} ${y-s*.2} ${x-s*.05} ${y-s*.4} ${x-s*.12} ${y-s*.6}H${x+s*.12}C${x+s*.05} ${y-s*.4} ${x+s*.05} ${y-s*.2} ${x+s*.1} ${y+s*.1}Z`,'#5f3f28');
  const sway=u=>Math.sin(t*1.1+u)*s*.012,puffs=[[-.36,-.62,.24],[.36,-.6,.24],[-.2,-.9,.25],[.2,-.92,.26],[0,-.7,.32]].map(([a,b,r],i)=>[x+a*s+sway(i),y+b*s,r*s]);
  for(const [a,b,r] of puffs) K.line(disc(a,b,r),9,INK);
  for(const [a,b,r] of puffs) K.fill(disc(a,b,r),'#2f6a50');
  for(const [a,b,r] of puffs) for(const v of [2.5,3.5,4.4]) K.pen([a+r*.8*Math.cos(v),b+r*.8*Math.sin(v),a+r*.86*Math.cos(v+.25),b+r*.86*Math.sin(v+.25),a+r*.82*Math.cos(v+.5),b+r*.82*Math.sin(v+.5),a+r*.66*Math.cos(v+.7),b+r*.66*Math.sin(v+.7)],3.2,INK,.1,.05);
}

export const INK_PLACES={
  /** Four keeps above a sea of red cloud. Not a place from the books. behind() draws a sky and anyone in it. */
  fortress(K,{W,H,t,ground,behind=null}){
    const {fill,line,pen,inside,c}=K,wide=W>H,X0=W*.52,Y0=ground*.42,R=W+H;
    if(behind) behind();
    else{fill(`M0 0H${W}V${H}H0Z`,'#2f5a9a');
    if(isWoodblock()){wipeSky(c,{W,H});greatRing(K,{x:X0,y:Y0,r:Math.min(W*.46,ground*.36)});}else for(let i=0;i<14;i++){const a=i/14*6.283+t*.028,w=.1+.012*Math.sin(t*1.7+i);fill(`M${X0} ${Y0}L${X0+R*Math.cos(a-w)} ${Y0+R*Math.sin(a-w)}L${X0+R*Math.cos(a+w)} ${Y0+R*Math.sin(a+w)}Z`,'#e9cf7c');}
    shape(K,disc(X0,Y0,Math.min(W,ground)*.12),'#f6e6b0',5);}
    clouds(K,{W,y:ground*(behind?.74:wide?.62:.56),spread:ground*(behind?.12:.2),count:Math.round(W/150)+3,seed:11,t,cols:['#b9574a','#c96a55'],size:wide?1.5:1.7,speed:.014,tall:1.25});
    bank(K,W,H,ground*(behind?.82:.76),Math.min(W*.14,190),'#c96a55',t,5);
    for(const [u,h,w] of [[.1,.5,.115],[.27,.3,.09],[.74,.34,.09],[.86,.58,.13]]){
      const X=W*u-(wide?60:0),B=Math.min(170,W*w),h2=ground*h*(wide?1.3:1),y=ground-h2,k=B/150,a=B*.12,n=(B+2*a)/5;
      drawBanner(c,{x:X+B*.5,y:y-B*.62-120*k,pole:150*k,length:190*k,height:58*k,t,seed:u*40,col:h>.4?'#b0332c':'#3560b4',trim:'#e9cf7c',dir:u>.8?-1:1});
      let d=`M${X} ${ground*1.1}V${y}L${X-a} ${y-B*.2}V${y-B*.62}`;for(let i=0;i<5;i++) d+=`H${X-a+n*(i+.62)}V${y-B*.46}H${X-a+n*(i+1)}V${y-B*.62}`;d+=`H${X+B+a}V${y-B*.2}L${X+B} ${y}V${ground*1.1}Z`;
      shape(K,d,'#d8cba8',5);
      inside(d,()=>{line(`M${X-a} ${y}H${X+B+a}M${X-a} ${y-B*.2}H${X+B+a}`,3.4,INK);
        for(let r=0;r<h2/46;r++) for(let i=0;i<2;i++){if(rnd(r*3+i+u*50)<.45) continue;const x=X+B*(.06+.6*rnd(r+i*9+u*70)),Y=y+30+r*46;pen([x,Y,x+B*.08,Y+2,x+B*.16,Y+2,x+B*.24,Y],2.8,'#8f7f5c',.3,.2);}});
      for(let r=0;r<h2/110-1;r++) slit(K,X+B*(r%2?.64:.36),y+100*Math.min(1,k+.2)+r*110,B*.06,B*.3,'#3b3140');
    }
    drawBirds(c,{W,y:ground*.1,t,count:7,seed:20,size:1.1,spread:ground*.24,col:INK,edge:INK,speed:.045});
    clouds(K,{W,y:ground*.93,spread:ground*.14,count:Math.round(W/170)+4,seed:70,t,cols:['#a8483f','#b9574a','#d07c62'],size:wide?1.7:1.9,speed:.026,tall:1.25,rows:[0,.5,.9]});
    bank(K,W,H,ground*1.08,Math.min(W*.15,210),'#b9574a',t,9);
    clouds(K,{W,y:ground*1.13,spread:(H-ground)*.9,count:Math.round(W/170)+5,seed:140,t,cols:['#b9574a','#c96a55','#a8483f'],size:wide?1.6:2,speed:.024,tall:1.1,rows:[0,.35,.7,1]});
  },
  /** The Grey Havens at sunset, white ships waiting. black: the Corsairs' black-sailed fleet. */
  harbor(K,{W,H,t,ground,black=false}){
    const {fill,line,pen,c}=K,s=ground/1500,sunX=W*(W>H?.33:.5);
    bands(K,W,H,ground,t,[[0,'#a8483c'],[.24,'#c96846'],[.5,'#df8d57'],[.72,'#efb878']]);
    shape(K,disc(sunX,ground*.8,ground*.13),'#f8e3a4',5);
    clouds(K,{W,y:ground*.1,spread:ground*.42,count:Math.max(4,Math.round(W/280)),seed:60,t,cols:['#e6a07a','#efb890'],size:Math.max(.8,s),speed:.018,tall:.6});
    // The two far headlands of the firth
    for(const [a,b,h] of [[-.05,.36,.1],[1.05,.6,.13]]) shape(K,`M${W*a} ${ground}V${ground*(.9-h)}C${W*(a*.6+b*.4)} ${ground*(.88-h)} ${W*(a*.35+b*.65)} ${ground*(.9-h*.4)} ${W*b} ${ground*.93}Z`,'#8a5a66',4);
    drawBirds(c,{W,y:ground*.08,t,count:8,seed:44,size:1.25*Math.max(.7,s),spread:ground*.5,speed:.06});
    const HULL=black?'#3a2f3a':'#e9e4d6',SAIL=black?'#2c2632':'#f6f0e0',MARK=black?'#8f4a44':'#b9a98a';
    for(const [X,k,f] of [[W*.17,1,1],[W*.86,.8,-1]]){
      const b=ground*.93+11*s*Math.sin(t*1.1+k*5),x=v=>X+f*v*s*k,y=v=>b-v*s*k,air=26*Math.sin(t*1.5+k*4)+10*Math.sin(t*3.7+k);
      c.save();c.translate(X,b);c.rotate(.026*Math.sin(t*.9+k*7));c.translate(-X,-b);
      for(const [a,h,e,g] of [[0,1300,-225,150],[0,1300,245,180],[-205,1015,-228,150],[205,1040,245,180]]) line(`M${x(a)} ${y(h)}L${x(e)} ${y(g)}`,3.4*k,INK);
      shape(K,`M${x(-13)} ${y(60)}L${x(-8)} ${y(1330)}H${x(8)}L${x(13)} ${y(60)}Z`,'#7a4e30',4);
      drawBanner(c,{x:X,y:y(1330)-20*s,pole:40*s,length:170*s*k,height:46*s*k,t,seed:k*9,col:black?'#8f2f2c':'#7fa6b8',trim:INK,dir:f});
      const sail=`M${x(-190)} ${y(1008)}Q${x(-90+air)} ${y(860)} ${x(-160)} ${y(560)}Q${x(air)} ${y(530-air*.5)} ${x(165)} ${y(576)}Q${x(120+air*1.4)} ${y(840)} ${x(200)} ${y(1034)}Z`;shape(K,sail,SAIL,5);
      for(let i=0;i<6;i++) pen([x(-130+i*54),y(985),x(-100+i*46+air),y(880),x(-104+i*46+air),y(740),x(-116+i*48),y(600)],3.4,MARK,.1,.04);
      for(const q of [`M${x(-212)} ${y(1008)}L${x(212)} ${y(1040)}`,`M${x(-176)} ${y(556)}L${x(180)} ${y(576)}`]){line(q,15*k,INK);line(q,8*k,'#7a4e30');}
      const hull=`M${x(-250)} ${y(210)}Q${x(-190)} ${y(120)} ${x(0)} ${y(96)}Q${x(170)} ${y(110)} ${x(250)} ${y(180)}Q${x(215)} ${y(10)} ${x(150)} ${y(-90)}H${x(-150)}Q${x(-230)} ${y(20)} ${x(-250)} ${y(210)}Z`;shape(K,hull,HULL,5);
      K.inside(hull,()=>{for(let i=0;i<3;i++) line(`M${x(-240)} ${y(110-i*50)}Q${x(0)} ${y(50-i*48)} ${x(240)} ${y(112-i*50)}`,3,i?MARK:INK);});
      c.restore();
    }
    const swell=(y,a)=>Array.from({length:49},(_,i)=>`L${W*i/48} ${y+Math.sin(i*.65+t*1.4+a)*6+Math.sin(i*.35-t*.9)*6}`).join('');
    for(const [y,col,a] of [[ground*.9,'#3f7384',0],[ground*.98,'#356374',2],[ground*1.07,'#2c5364',4]]){const d=`M-20 ${H+20}V${y}${swell(y,a)}L${W+20} ${y}V${H+20}Z`;shape(K,d,col,4.4);}
    // The sun's path, broken by the swell
    for(let i=0;i<15;i++){const v=i/15,l=W*(.03+.07*v)*(.55+.45*Math.sin(t*2.6+i*1.9)),X=sunX+Math.sin(t*1.3+i*2.2)*W*.02*(1+v),y=ground*.918+v*(H-ground*.93);pen([X-l,y,X-l*.3,y-4,X+l*.3,y+4,X+l,y],4+v*9,i%3?'#f8e3a4':'#efb878');}
    ripples(K,{W,y:ground*.92,H,t,count:40,seed:20,cols:[INK,'#9cc4c8','#9cc4c8'],drift:.03});
  },
  /** Hobbiton under the Hill on a clear evening. */
  village(K,{W,H,t,ground}){
    const {fill,line,pen,inside,c}=K,u0=Math.min(W,H)/1080;
    bands(K,W,H,ground,t,[[0,'#1f3a5c'],[.3,'#2f5a74'],[.56,'#4f8288']]);
    for(let i=0;i<70;i++){c.globalAlpha=.35+.65*Math.max(0,Math.sin(t*(1+rnd(i)*2)+i*3));fill(disc(W*rnd(i+900),ground*.5*rnd(i+970),1.6+2.8*rnd(i+940)**3),'#f6efd6');}c.globalAlpha=1;
    const mr=ground*.05;shape(K,disc(W*.2,ground*.2,mr),'#f2e8c8',4);
    for(const [a,b,r] of [[-.3,-.2,.2],[.25,.3,.26],[.3,-.35,.12]]) line(disc(W*.2+a*mr,ground*.2+b*mr,r*mr),2.4,'#b3a37c');
    const n=Math.max(4,Math.round(W/260));
    for(let i=0;i<n;i++){const s=(150+110*rnd(i+210))*Math.min(1.25,ground/1500+.35),x=-s+wrap((i+.5*rnd(i+220))/n+t*.02*(.8+.4*rnd(i+230)))*(W+2*s);cloud(K,x,ground*([.13,.36,.24,.44][i%4]+.03*rnd(i+240)),s,i%2?'#6f9ca0':'#86aeac',i);}
    // The Hill, with ink lines following its slope
    const X=W*.76,h=ground*.5,hill=`M${X-W*.56} ${ground}C${X-W*.36} ${ground-h*.42} ${X-W*.2} ${ground-h*1.02} ${X} ${ground-h*1.04}S${X+W*.34} ${ground-h*.42} ${X+W*.5} ${ground}Z`;
    shape(K,hill,'#5b8a5a',5);
    inside(hill,()=>{
      // Rows of short strokes that lean the way the slope falls
      for(let j=0;j<5;j++) for(let i=0;i<7;i++){
        const v=(i-3+(j%2)*.5)/3.4+(rnd(i+j*9)-.5)*.12,y=ground-h*(.9-.17*j-.16*v*v)+h*.04*rnd(i+j*7),x=X+W*(.13+.062*j)*v,l=h*(.055+.03*rnd(i+j*5)),e=v*1.1;
        pen([x,y,x+e*l*.4,y+l*.2,x+e*l*.75,y+l*.6,x+e*l*.95,y+l*1.1],3.4,(i+j*2)%5?INK:'#a5c48c',.12,.04);
      }
    });
    tree(K,W*(W>H?.33:.24),ground*.735,Math.min(W*.42,ground*.24),t);
    for(const [u,v,r] of [[.1,.86,.42],[.95,.88,.4],[.5,.93,.7]]){
      const bagEnd=u===.5,x=W*u,y=ground*v,R=Math.min(W*r,900),z=Math.min(1,R/420),green=bagEnd?'#3f7a48':'#356a48',p=`M${x-R} ${H}C${x-R*.8} ${y+40} ${x-R*.4} ${y-R*.28} ${x} ${y-R*.28}S${x+R*.8} ${y+40} ${x+R} ${H}Z`;
      const q=u<.3?.24:u>.7?-.24:-.32,cx=x+R*q,cy=y-R*.28+R*q*q*.35;
      smoke(K,cx,cy-62*z,ground*(bagEnd?.17:.24),z*.8,t+u*20,u*9);
      shape(K,`M${cx-20*z} ${cy+60}V${cy-52*z}H${cx-27*z}V${cy-66*z}H${cx+27*z}V${cy-52*z}H${cx+20*z}V${cy+60}Z`,'#9a4a34');
      for(let i=0;i<3;i++) pen([cx-19*z,cy-34*z+i*22*z,cx-6*z,cy-36*z+i*22*z,cx+6*z,cy-34*z+i*22*z,cx+19*z,cy-35*z+i*22*z],2.4,INK,.5,.5);
      shape(K,p,green,5);
      const dx=x+R*.05,dy=y-R*.05,D=Math.min(62,R*.13);
      inside(p,()=>{
        // The path down from the door
        const path=`M${dx-D*.7} ${dy+D*.9}C${dx-D*1.2} ${dy+D*3} ${dx+D*1.9} ${dy+D*4} ${dx+D*.4} ${H}H${dx+D*4.4}C${dx+D*4.6} ${dy+D*4} ${dx+D*.6} ${dy+D*3} ${dx+D*.7} ${dy+D*.9}Z`;
        shape(K,path,'#c9b88c',4);
        inside(path,()=>{for(let i=0;i<16;i++){const a=dy+D*1.4+(H-dy)*rnd(i+61)*.9,b=dx+D*(-.6+3.6*rnd(i+66));pen([b,a,b+10,a-5,b+22,a-4,b+30,a+3],2.8,'#8a7850',.3,.1);}});
        for(const [i,a] of [.5,.66,.8].entries()) for(const s of [-1,1]) pen([x+s*R*a*.8,y-R*(.2-.14*a),x+s*R*a*.88,y-R*(.17-.17*a),x+s*R*a*.95,y-R*(.12-.2*a),x+s*R*a,y-R*(.05-.22*a)],3.6,i===1?'#86b06a':INK,.1,.03);
        tufts(K,{x:x-R,y:y-R*.16,w:R*.82,h:H-y+R*.1,count:30,seed:u*70,t,size:z,light:'#86b06a'});
        tufts(K,{x:x+R*.42,y:y-R*.1,w:R*.6,h:H-y+R*.1,count:24,seed:u*90+7,t,size:z,light:'#86b06a'});
      });
      // Bag End's door is green with a brass knob in the exact middle
      shape(K,disc(dx,dy,D*1.24),'#b98c54',5);
      for(let i=0;i<14;i++){const a=i/14*6.283;line(`M${dx+Math.cos(a)*D*1.04} ${dy+Math.sin(a)*D*1.04}L${dx+Math.cos(a)*D*1.21} ${dy+Math.sin(a)*D*1.21}`,2.6,INK);}
      const door=disc(dx,dy,D);shape(K,door,bagEnd?'#2f8f52':'#b0432f',4);
      inside(door,()=>{for(let i=1;i<6;i++) line(`M${dx-D+i*D/3} ${dy-D}V${dy+D}`,2.8,INK);});shape(K,disc(dx,dy,D*.13),'#e6b53a',3);
      // Lamplight: flat rings that flicker instead of a glow
      for(const s of bagEnd?[-1,1]:[u>.7?-1:1]){const wx=dx+s*D*2.4,wy=dy+D*.08,lit=.9+.1*Math.sin(t*4.3+u*30+s)+.05*Math.sin(t*9.7+u*50);
        c.globalAlpha=.3;fill(disc(wx,wy,D*1.02*lit),'#f3cf6a');c.globalAlpha=1;const pane=disc(wx,wy,D*.52);shape(K,disc(wx,wy,D*.64),'#b98c54',4);shape(K,pane,'#f7d878',3);line(`M${wx-D*.52} ${wy}H${wx+D*.52}M${wx} ${wy-D*.52}V${wy+D*.52}`,3.4,INK);}
      flowers(K,{x:dx-D*4,y:dy+D*1.7,w:D*2.7,count:7,seed:u*40,t,size:z*1.05});
      flowers(K,{x:dx+D*1.5,y:dy+D*1.7,w:D*2.7,count:7,seed:u*40+5,t,size:z*1.05});
    }
    // A few fireflies over the grass; the rest pass in front of the person
    drawFireflies(c,{y:ground*.6,W,H:H-ground*.6,t,count:Math.round(W/52),seed:810,size:Math.max(.7,u0*.8)});
  },
  /** Barad-dur, and the Eye in its topmost window searching the land. */
  'dark tower'(K,{W,H,t,ground}){
    const {fill,line,pen,inside,c}=K,x=W*.8,w=Math.min(W*.13,190),top=ground*.275,L=v=>x+v*w;
    bands(K,W,H,ground,t,[[0,'#5e2428'],[.3,'#8e3a2e'],[.6,'#bd5c36']]);
    clouds(K,{W,y:ground*.1,spread:ground*.36,count:Math.max(5,Math.round(W/230)),seed:300,t,cols:['#4a2c34','#5f3539'],size:1.25,speed:.022});
    // The mountain of fire, far away on the left
    const fx=W*.17,fy=ground*.62;smoke(K,fx,fy+8,ground*.36,Math.min(1.7,W/800),t,31,'#6d4044');
    const cone=`M${fx-W*.26} ${ground}L${fx-W*.035} ${fy}Q${fx} ${fy+16} ${fx+W*.035} ${fy}L${fx+W*.28} ${ground}Z`;shape(K,cone,'#4f3036',5);
    inside(cone,()=>{const lava=.5+.5*Math.sin(t*2.1);for(const q of [[-.01,.1],[.016,-.07]]) pen([fx+W*q[0],fy,fx+W*(q[0]+q[1]*.3),fy+ground*.08,fx+W*(q[0]+q[1]*.2),fy+ground*.15,fx+W*(q[0]+q[1]),fy+ground*.28],10+3*lava,'#ee8a3c',.6,.05);strokes(K,{x:fx-W*.2,y:fy+30,w:W*.4,h:ground*.28,nx:6,ny:3,len:ground*.05,seed:33,slant:X=>(X-fx)/W*3});});
    // The beam, in two flat sheets
    const sw=eyeSweep(t),a=Math.PI-.24+.62*sw,R=W*1.5,half=1+.35*Math.sin(Math.PI*sw),B=g=>`${x+R*Math.cos(g)} ${top-R*Math.sin(g)}`;
    for(const [q,col,alpha] of [[.1,'#f0a050',.42],[.045,'#fbe0a0',.6]]){c.globalAlpha=alpha*(.9+.1*Math.sin(t*3.1));fill(`M${x} ${top}L${B(a+q*half)}L${B(a-q*half)}Z`,col);}c.globalAlpha=1;
    const p=`M${L(-1)} ${ground+60}L${L(-.62)} ${ground*.52}L${L(-.8)} ${ground*.44}L${L(-.5)} ${ground*.4}L${L(-.42)} ${ground*.24}L${L(-.66)} ${ground*.21}L${L(-.6)} ${ground*.1}L${L(-.38)} ${ground*.17}L${L(-.27)} ${ground*.06}L${L(-.12)} ${ground*.15}L${L(0)} ${ground*.015}L${L(.12)} ${ground*.15}L${L(.27)} ${ground*.06}L${L(.38)} ${ground*.17}L${L(.6)} ${ground*.1}L${L(.66)} ${ground*.21}L${L(.42)} ${ground*.24}L${L(.5)} ${ground*.4}L${L(.8)} ${ground*.44}L${L(.62)} ${ground*.52}L${L(1)} ${ground+60}Z`;
    shape(K,p,'#3a3340',6);inside(p,()=>{
      for(const y of [.24,.4,.44,.52]) line(`M${L(-1)} ${ground*y}H${L(1)}`,3.6,INK);
      for(let i=0;i<7;i++) pen([L(-.42+i*.14),ground*.54,L(-.47+i*.157),ground*.66,L(-.56+i*.187),ground*.82,L(-.75+i*.25),ground+40],4,i===5?'#7d7488':INK,.2,.1);
      pen([L(.3),ground*.26,L(.33),ground*.3,L(.36),ground*.34,L(.38),ground*.39],6,'#7d7488',.2,.05);
      for(let i=0;i<13;i++) slit(K,L((i%3-1)*.26),ground*(.36+i*.047),w*.045,w*.17,Math.sin(t*(1.6+rnd(i)*2)+i*5)>-.75?'#ee8a3c':'#6a3030');});
    const win=`M${x-w*.17} ${top+w*.34}V${top-w*.05}Q${x-w*.14} ${top-w*.3} ${x} ${top-w*.46}Q${x+w*.14} ${top-w*.3} ${x+w*.17} ${top-w*.05}V${top+w*.34}Z`;
    c.globalAlpha=.35+.1*Math.sin(t*3.1);fill(disc(x,top,w*.62),'#ee6a34');c.globalAlpha=1;shape(K,win,'#d8432a',6);
    inside(win,()=>{flame(K,x,top+w*.4,w*.13,w*.68,w*.03*Math.sin(t*5),['#f0a03c','#f8dc78'],0);pen([x-w*.05*sw,top-w*.24,x-w*.02,top-w*.08,x-w*.02,top+w*.12,x-w*.05*sw,top+w*.28],w*.075,INK,.05,.05);});
    drawEmbers(c,{W,H:ground,t,count:Math.round(W/34),seed:700});
    waste(K,W,H,ground,t,['#4c3038','#3d2830'],'#8e5148');
  },
  /** The Morannon between the Towers of the Teeth. */
  'black gate'(K,{W,H,t,ground}){
    const {fill,line,pen,inside,c}=K,g=ground,m=W/2,w=Math.min(W*.5,900);
    bands(K,W,H,ground,t,[[0,'#43262e'],[.26,'#6b3032'],[.5,'#97442f']]);
    clouds(K,{W,y:g*.06,spread:g*.4,count:Math.max(6,Math.round(W/190)),seed:400,t,cols:['#7a3434','#8f403a','#5a2c34'],size:1.35,speed:.025});
    ridge(K,W,H,g*.72,{n:9,rise:g*.24,seed:12,col:'#573039'});
    // A winged shape passing far off
    {const q=wrap(t/13+.08),X=W*(1.1-q*1.2),Y=g*(.2+.05*Math.sin(q*6)),k=Math.min(W,1500)*.05,f=Math.sin(t*4.2);fill(`M${X-k*.95} ${Y-k*.02}Q${X-k*.55} ${Y-k*.2} ${X-k*.25} ${Y-k*.06}Q${X-k*.1} ${Y-k*(.5+.6*f)} ${X+k*.35} ${Y-k*(.9*f+.25)}Q${X+k*.9} ${Y-k*(.8*f)} ${X+k*1.35} ${Y-k*(.5*f-.25)}Q${X+k*1.02} ${Y-k*(.3*f-.08)} ${X+k*.86} ${Y+k*.14}Q${X+k*.6} ${Y-k*.02} ${X+k*.42} ${Y+k*.14}L${X+k*1.3} ${Y+k*.3}L${X+k*.2} ${Y+k*.2}Q${X-k*.4} ${Y+k*.16} ${X-k*.95} ${Y-k*.02}Z`,INK);}
    let d=`M${m-w-60} ${g+80}V${g*.6}`;const step=w*.14;for(let X=m-w-60;X<m+w+60;X+=step) d+=`H${X+step*.55}V${g*.6+26}H${X+step}V${g*.6}`;d+=`V${g+80}Z`;
    shape(K,d,'#4f4650',6);inside(d,()=>{for(let r=0;r<7;r++){const y=g*(.65+r*.05);for(let i=0;i<16;i++){if(rnd(i+r*17)<.5) continue;const X=m-w+w*2*(i+(r%2)*.5)/16;pen([X,y,X+w*.03,y+2,X+w*.06,y+2,X+w*.09,y],3,INK,.3,.2);}}});
    // The iron gate itself
    const gate=`M${m-w*.36} ${g+80}V${g*.5}L${m} ${g*.46}L${m+w*.36} ${g*.5}V${g+80}Z`;shape(K,gate,'#39323c',7);
    inside(gate,()=>{for(let i=-5;i<=5;i++) if(i) line(`M${m+i*w*.066} ${g*.45}V${g+80}`,3.4,INK);for(let r=0;r<5;r++){const y=g*(.56+r*.085);line(`M${m-w*.36} ${y}H${m+w*.36}`,17,INK);line(`M${m-w*.36} ${y}H${m+w*.36}`,10,'#6d6472');for(let i=-5;i<=5;i++) if(i) fill(disc(m+i*w*.066,y,4.4),INK);}line(`M${m} ${g*.46}V${g+60}`,9,INK);});
    // Watchmen's torches going to and fro along the wall
    for(let i=0;i<6;i++){const v=wrap(t*(.03+.012*rnd(i+4))+rnd(i+70))*2,q=v<1?v:2-v,X=m+(i%2?1:-1)*(w*.42+q*Math.max(0,w*.54-190)),Y=g*.598-14-3*Math.abs(Math.sin(t*5+i));line(`M${X} ${Y+20}V${Y}`,6,INK);flame(K,X,Y+2,9,30+7*Math.sin(t*11+i*4),4*Math.sin(t*8+i),['#ee8a3c','#f8dc78'],3);}
    for(const s of [-1,1]){const X=v=>m+s*(w*.6+v),q=`M${X(-74)} ${g+80}L${X(-54)} ${g*.36}L${X(-88)} ${g*.31}L${X(-62)} ${g*.2}L${X(-22)} ${g*.29}L${X(0)} ${g*.13}L${X(22)} ${g*.29}L${X(62)} ${g*.2}L${X(88)} ${g*.31}L${X(54)} ${g*.36}L${X(74)} ${g+80}Z`;
      shape(K,q,'#3f3742',6);inside(q,()=>{line(`M${X(-100)} ${g*.36}H${X(100)}M${X(-100)} ${g*.31}H${X(100)}`,3.6,INK);pen([m+s*w*.6+34,g*.4,m+s*w*.6+38,g*.52,m+s*w*.6+42,g*.68,m+s*w*.6+48,g*.84],7,'#85798c',.1,.03);for(const v of [-30,-8]) pen([m+s*w*.6+v,g*.5,m+s*w*.6+v-4,g*.62,m+s*w*.6+v-7,g*.76,m+s*w*.6+v-12,g*.92],3.6,INK,.1,.04);
        for(let i=0;i<8;i++) slit(K,X(0),g*(.44+i*.075),7,26,Math.sin(t*(1.4+rnd(i+s)*2)+i*5+s)>-.8?'#ee8a3c':'#6a3030');});}
    drawEmbers(c,{W,H:g,t,count:Math.round(W/50),seed:730});
    waste(K,W,H,ground,t,['#4a3338','#3b2930'],'#8a5a50',7);
  },
  /** Emyn Muil by moonlight: bare cliffs with a gully between them. */
  'rocky hills'(K,{W,H,t,ground}){
    const {pen,line,inside}=K,mx=W*.27,my=ground*.25,mr=Math.min(W*.17,ground*.12);
    bands(K,W,H,ground,t,[[0,'#23406a'],[.32,'#33608a'],[.62,'#5a8ea6']]);stars(K,W,ground*.5,t,60,500);
    shape(K,disc(mx,my,mr),'#f2e8c8',5);for(const [a,b,r] of [[-.35,-.25,.2],[.3,.3,.27],[.35,-.38,.12],[-.2,.48,.1]]) line(disc(mx+a*mr,my+b*mr,r*mr),3,'#b3a37c');
    clouds(K,{W,y:ground*.2,spread:ground*.4,count:Math.max(5,Math.round(W/300)),seed:820,t,cols:['#7ea6bc','#93b8c8'],size:1.3,speed:.042,tall:.75});
    for(const [k,[top,open,col,lit]] of [[.3,.1,'#6f8ea2','#b9d0d6'],[.14,.3,'#536f88','#93b0c0'],[.4,.5,'#3b526c','#7893a8']].entries()) for(const s of [-1,1]){
      const X=u=>W/2+s*W*(open*.5+u*(.62-open*.5)),Y=u=>ground*(.95-(.95-top)*u**.5)+30,n=7,pts=[[X(0),H+20]];
      for(let i=0;i<=n;i++){const u=i/n,j=(rnd(i+k*20+(s>0?50:0))-.5)*ground*.05;pts.push([X(u),Y(u)+j],[X(Math.min(1.05,u+.09)),Y(u)+j-ground*(.015+.02*rnd(i+k*9))]);}
      pts.push([X(1.2),H+20]);const p=`M${pts.map(q=>q.join(' ')).join('L')}Z`;shape(K,p,col,6-k*.5);
      inside(p,()=>{const step=k<2?.13:.12;for(let i=0;i<9;i++) for(let j=0;j<4;j++){const u=(i+.6*rnd(i+j*9+k*70+s*7))*step,x=X(u),y=Y(u)+ground*(.05+.15*j+.05*rnd(i+j*3+k)),l=ground*(.04+.06*rnd(i+j*5+12));pen([x,y,x+7,y+l*.3,x-6,y+l*.7,x+4,y+l],3.4+rnd(i+j),(i+j*2)%4?INK:lit,.12,.04);
          if((i+j)%3===0) pen([x,y,x+s*W*.012,y-4,x+s*W*.026,y+2,x+s*W*.04,y-6],3.2,INK,.2,.05);}});
    }
    clouds(K,{W,y:ground*.9,spread:ground*.05,count:Math.max(4,Math.round(W/260)),seed:860,t,cols:['#93b8c8','#a9c8d0'],size:1.3,speed:.055,tall:.5});
    waste(K,W,H,ground*1.03,t,['#3d526a','#314358'],'#7893a8',21);
  },
  /** The Dead Marshes: fog, dark pools and the pale candles that burn over them. */
  'dead marshes'(K,{W,H,t,ground}){
    const {fill,line,pen,inside}=K,FOG=['#a3a86e','#b4b67c','#8f965e'];
    bands(K,W,H,ground,t,[[0,'#5d6a45'],[.28,'#7b8652'],[.55,'#9ba064']]);
    shape(K,disc(W*.66,ground*.33,ground*.07),'#e4deaa',4);
    clouds(K,{W,y:ground*.1,spread:ground*.4,count:Math.max(5,Math.round(W/250)),seed:640,t,cols:FOG,size:1.35,speed:.024,tall:.6});
    for(const [u,h,s] of [[.08,.5,1],[.93,.58,-1],[.24,.24,-1]]){const x=W*u,b=ground*.8,l=ground*h,sway=8*Math.sin(t*.9+u*9),parts=[[[x,b+40,x+s*12,b-l*.3,x-s*16,b-l*.6,x+s*26+sway,b-l],34*h+16]];
      for(let i=0;i<7;i++){const v=.3+i*.09,y=b-l*v,d=i%2?s:-s,r=l*(.3-i*.022),X=v<.6?x+s*(12-28*(v-.3)/.3):x+(sway+s*42)*(v-.6)/.4-s*16;parts.push([[X-d*4,y+6,x+d*r*.3,y-r*.1,x+d*r*.6,y-r*.42,x+d*r+sway,y-r*(.36+rnd(i)*.3)],15*h+5]);}
      for(const [q,w] of parts) pen(q,w+9,INK,.9,.16);for(const [q,w] of parts) pen(q,w,'#5a4e3c',.95,.05);}
    clouds(K,{W,y:ground*.74,spread:ground*.05,count:Math.max(4,Math.round(W/260)),seed:680,t,cols:FOG,size:1.15,speed:.04,tall:.4});
    const pool=`M-20 ${H+20}V${ground*.77}H${W+20}V${H+20}Z`;shape(K,pool,'#46563f',5);
    // Flat islands of mud between the pools
    for(let i=0;i<7;i++){const v=(i+.5)/7,x=W*wrap(i*.41+.18),y=ground*.8+(H-ground*.82)*v,r=W*(.12+.12*v),h=ground*(.012+.022*v);shape(K,`M${x-r} ${y}C${x-r*.8} ${y-h} ${x-r*.2} ${y-h*1.2} ${x} ${y-h*.8}S${x+r*.8} ${y-h} ${x+r} ${y}C${x+r*.6} ${y+h*.8} ${x-r*.5} ${y+h} ${x-r} ${y}Z`,'#6a6d45',3.6);}
    ripples(K,{W,y:ground*.785,H,t,count:44,seed:20,cols:['#a3b083',INK,'#7f8f66'],drift:.022});
    for(let i=0;i<13;i++){const v=(i+.5)/13,q=rnd(i+44),x=W*wrap(i*.382+.06)+14*Math.sin(t*.8+i),y=ground*(.785+.2*v*q),k=.7+1.5*v*q+.5*v,h=62*k*(1+.16*Math.sin(t*5+i*2)+.1*Math.sin(t*11+i)),a=.5+.5*Math.sin(t*1.5+i*2.4);
      K.c.globalAlpha=.16+.16*a;fill(disc(x,y-h*.4,(40+10*a)*k),'#e8f6c0');K.c.globalAlpha=1;for(let r=0;r<3;r++) pen([x-20*k,y+(12+r*13)*k,x-4,y+(9+r*13)*k,x+6,y+(15+r*13)*k,x+20*k*(1-r*.18),y+(12+r*13)*k],5*k*(1-r*.18),'#d3e6a8');
      flame(K,x,y,11*k,h,5*Math.sin(t*4+i),['#cfe8a4','#f6fbdc'],3.4);}
    for(const [u,v,r] of [[.03,1,.2],[.98,.98,.22],[.52,1.06,.3]]){const x=W*u,y=ground*v,R=W*r,blades=[];
      for(let i=0;i<30;i++){const q=(rnd(i+u*90)-.5)*2,X=x+q*R*.86,Y=y+Math.abs(q)*60-10,l=ground*(.05+.1*rnd(i+7)),s=(rnd(i+17)-.5)*70+16*Math.sin(t*1.6+X*.01);blades.push([[X,Y+40,X+s*.1,Y-l*.4,X+s*.4,Y-l*.8,X+s,Y-l],i%3]);}
      for(const [q] of blades) pen(q,15,INK,.9,.2);for(const [q,j] of blades) pen(q,8,j?'#7d7a44':'#b0a45a',.9,.04);
      const bank=`M${x-R} ${H+20}Q${x-R*.6} ${y-20} ${x} ${y-34}T${x+R} ${H+20}Z`;shape(K,bank,'#5f6440',5);inside(bank,()=>tufts(K,{x:x-R*.7,y:y+20,w:R*1.4,h:H-y,count:12,seed:u*60,t,light:'#94955c'}));}
  },
  /** The hill of Erech at midnight, and Isildur's black stone: a globe as high as a man, half buried. */
  'stone of erech'(K,{W,H,t,ground,stone=true}){
    const {fill,line,pen,inside}=K;
    bands(K,W,H,ground,t,[[0,'#2f2a58'],[.34,'#4a3b74'],[.6,'#745488']]);stars(K,W,ground*.55,t,80,300);
    clouds(K,{W,y:ground*.13,spread:ground*.34,count:Math.max(4,Math.round(W/290)),seed:320,t,cols:['#7a6aa0','#8f7cae'],size:1.2,speed:.024,tall:.75});
    // The White Mountains, snow on their heads
    for(const [k,[y,rise,col]] of [[.8,.36,'#6a5c94'],[.88,.26,'#54477c']].entries()){
      const {p,pts}=ridge(K,W,H,ground*y,{n:8,rise:ground*rise,seed:k*30+3,col});
      inside(p,()=>pts.forEach(([x,yy],i)=>{if(i%2){const h=ground*.075,w=W*.07;shape(K,`M${x-w*2} ${yy-40}H${x+w*2}V${yy+h*.9}L${x+w*.7} ${yy+h*.7}L${x+w*.4} ${yy+h*1.25}L${x+w*.08} ${yy+h*.75}L${x-w*.28} ${yy+h*1.35}L${x-w*.6} ${yy+h*.75}L${x-w*2} ${yy+h}Z`,k?'#cfc4dc':'#e9e2f0',3.4);strokes(K,{x:x-W*.05,y:yy+h*1.5,w:W*.12,h:ground*.14,nx:2,ny:2,len:ground*.045,seed:i+k*9,slant:X=>(X-x)/W*9});}}));
      line(p,5,INK);
    }
    clouds(K,{W,y:ground*.8,spread:ground*.04,count:Math.max(3,Math.round(W/300)),seed:350,t,cols:['#8f7cae','#a18cba'],size:1.1,speed:.038,tall:.4});
    const hill=`M${-W*.1} ${H+20}V${ground*.94}Q${W*.3} ${ground*.8} ${W*.62} ${ground*.8}T${W*1.1} ${ground*.9}V${H+20}Z`;shape(K,hill,'#46507a',6);
    inside(hill,()=>tufts(K,{x:0,y:ground*.88,w:W,h:H-ground*.86,count:Math.round(W/16),seed:60,t,size:1.15,light:'#8f9ac0'}));
    if(stone){const r=Math.min(W*.2,ground*.13),x=W*.76,y=ground*.86,p=new Path2D(),a=.42;p.arc(x,y-r*.42,r,Math.PI-a,a);p.closePath();shape(K,p,'#25222e',7);
      inside(p,()=>{for(let i=0;i<4;i++){const q=r*(.84-i*.15);pen([x+q*Math.cos(-.95),y-r*.42+q*Math.sin(-.95),x+q*1.05*Math.cos(-.5),y-r*.42+q*1.05*Math.sin(-.5),x+q*1.05*Math.cos(0),y-r*.42+q*1.05*Math.sin(0),x+q*Math.cos(.42),y-r*.42+q*Math.sin(.42)],i?3.2:7,i?'#6f6a84':'#b6aecb',.05,.03);}
        const s=.9+.1*Math.sin(t*1.7);fill(`M${x-r*.62} ${y-r*.8}Q${x-r*.5} ${y-r*(1.16*s+.1)} ${x-r*.14} ${y-r*1.24}Q${x-r*.34} ${y-r*1.02} ${x-r*.62} ${y-r*.8}Z`,'#b6aecb');});
      tufts(K,{x:x-r*1.05,y:y+r*.02,w:r*2.1,h:r*.14,count:18,seed:77,t,size:1.2,light:'#8f9ac0'});}
  },
  /** The Dwimorberg: dark pines, one standing stone, and the Dark Door. lit 0-1 is the cold light inside. */
  'haunted mountain'(K,{W,H,t,ground,lit=.6}){
    const {fill,line,pen,inside,c}=K,m=W/2,R=Math.min(W*.62,ground*.95),FOG=['#9db4ac','#aec2b6'];
    bands(K,W,H,ground,t,[[0,'#3f5a60'],[.3,'#5f7f80'],[.58,'#8ea79c']]);
    clouds(K,{W,y:ground*.1,spread:ground*.34,count:Math.max(5,Math.round(W/260)),seed:520,t,cols:['#7f9c9a','#91aca6'],size:1.3,speed:.026,tall:.75});
    const p=`M${m-R*1.3} ${H}L${m-R*.98} ${ground*.62}L${m-R*.78} ${ground*.5}L${m-R*.5} ${ground*.4}L${m-R*.36} ${ground*.24}L${m-R*.14} ${ground*.17}L${m+R*.02} ${ground*.06}L${m+R*.16} ${ground*.19}L${m+R*.34} ${ground*.25}L${m+R*.46} ${ground*.42}L${m+R*.8} ${ground*.52}L${m+R*.96} ${ground*.66}L${m+R*1.3} ${H}Z`;
    shape(K,p,'#4a5a62',6);inside(p,()=>{for(const [a,b,e,f] of [[.02,.07,-.1,.42],[.02,.07,.2,.46],[-.36,.25,-.56,.62],[.34,.26,.52,.6]]) pen([m+R*a,ground*b,m+R*(a*.6+e*.4)+16,ground*(b*.65+f*.35),m+R*(a*.35+e*.65)-14,ground*(b*.35+f*.65),m+R*e,ground*f],5.4,INK,.2,.04);
      strokes(K,{x:m-R*.9,y:ground*.2,w:R*1.8,h:ground*.55,nx:9,ny:5,len:ground*.05,seed:5,cols:[INK,INK,'#8a9ea2'],slant:X=>(X-m)/R*.8});});
    clouds(K,{W,y:ground*.44,spread:ground*.05,count:Math.max(3,Math.round(W/380)),seed:560,t,cols:FOG,size:1,speed:.034,tall:.4});
    const w=Math.min(W*.17,ground*.13),y=ground*.9,h=ground*.3,beat=lit*(.85+.15*Math.sin(t*2.3)),arch=(k,o)=>`M${m-w*k} ${y+o}V${y-h*.62}Q${m-w*k} ${y-h*k} ${m} ${y-h*(k+.06)}Q${m+w*k} ${y-h*k} ${m+w*k} ${y-h*.62}V${y+o}Z`;
    shape(K,arch(1.36,40),'#8d9a98',6);
    for(let i=0;i<15;i++){const a=Math.PI*(1+i/14);line(`M${m+Math.cos(a)*w*1.04} ${y-h*.62+Math.sin(a)*h*.42}L${m+Math.cos(a)*w*1.32} ${y-h*.62+Math.sin(a)*h*.74}`,3.4,INK);}for(const s of [-1,1]) for(let i=0;i<4;i++) line(`M${m+s*w} ${y-h*(.48-i*.16)}H${m+s*w*1.36}`,3.4,INK);
    const door=arch(1,40);shape(K,door,'#17191f',6);
    // Cold light and pale shapes, in flat wisps
    inside(door,()=>{for(const [k,col,a] of [[1,'#2f6a5e',.75],[.6,'#5aa890',.7]]){c.globalAlpha=Math.min(1,a*beat*1.4);const e=new Path2D();e.ellipse(m,y+30,w*1.05*k,h*.62*k,0,0,7);fill(e,col);}
      for(let i=0;i<5;i++){const v=wrap(i/5+t*.09),X=m+w*.55*Math.sin(t*.7+i*2.3),Y=y+20-h*v*1.05;c.globalAlpha=Math.min(1,1.3*beat)*Math.sin(Math.PI*v);pen([X-w*.2,Y+h*.1,X-w*.02,Y+h*.04,X-w*.12,Y-h*.05,X+w*.14,Y-h*.14],w*.12,'#c8eedd',.1,.02);}c.globalAlpha=1;});
    const land=`M-20 ${H+20}V${ground*.955}C${W*.15} ${ground*.925} ${m-w*2.4} ${ground*.908} ${m} ${ground*.908}S${W*.85} ${ground*.925} ${W+20} ${ground*.955}V${H+20}Z`;shape(K,land,'#5d6e66',6);
    const path=`M${m-w*.95} ${ground*.89}C${m-w*1.1} ${ground*1.02} ${m-w*2} ${ground*1.06} ${m-w*2.4} ${H+20}H${m+w*1.9}C${m+w*1.6} ${ground*1.06} ${m+w*1.1} ${ground*1.02} ${m+w*.95} ${ground*.89}Z`;inside(land,()=>{shape(K,path,'#a3a894',4);inside(path,()=>ripples(K,{W,y:ground*.94,H,t:0,count:26,seed:3,cols:['#6f7566']}));tufts(K,{x:0,y:ground*.99,w:m-w*1.5,h:H-ground*.98,count:22,seed:40,t,light:'#91a294'});tufts(K,{x:m+w*1.6,y:ground*.99,w:W,h:H-ground*.98,count:30,seed:90,t,light:'#91a294'});});
    // The standing stone before the door, like a warning finger
    const sx=m-Math.min(W*.33,w*2.7),q=`M${sx-w*.26} ${ground*1.01}L${sx-w*.18} ${ground*.63}L${sx+w*.04} ${ground*.585}L${sx+w*.2} ${ground*.65}L${sx+w*.28} ${ground*1.01}Z`;shape(K,q,'#7c8a8b',6);inside(q,()=>{pen([sx+w*.03,ground*.6,sx+w*.08,ground*.7,sx+w*.05,ground*.82,sx+w*.1,ground*.98],4,INK,.2,.05);strokes(K,{x:sx-w*.16,y:ground*.66,w:w*.34,h:ground*.3,nx:2,ny:4,len:ground*.04,seed:9,cols:[INK,'#b5c1bd']});});
    tufts(K,{x:sx-w*.42,y:ground*1.005,w:w*.84,h:ground*.015,count:9,seed:15,t,light:'#91a294'});
    for(let i=0;i<12;i++){const s=i%2?1:-1,u=.34+.2*rnd(i+4)+(i>7?.1:0),x=m+s*W*u,b=ground*(.96+.06*i/12),l=ground*(.26+.2*rnd(i+24)),k=Math.min(W*.075,l*.24),sw=7*Math.sin(t*1.2+i*2);let d=`M${x-k*.12} ${b+30}V${b}`;
      for(const r of [-1,1]) for(let j=0;j<5;j++){const v=r<0?j/5:1-(j+1)/5,Y=b-l*v,hw=k*(1-v)*1.15+4;d+=r<0?`L${x-hw} ${Y}L${x-hw*.42+sw*v} ${Y-l*.13}`:`L${x+hw*.42+sw*v} ${Y-l*.13}L${x+hw} ${Y}`;if(r<0&&j===4) d+=`L${x+sw} ${b-l*1.12}`;}
      d+=`L${x+k*.12} ${b}V${b+30}Z`;shape(K,d,i%3?'#365049':'#2d443f',5);inside(d,()=>{for(let j=0;j<4;j++) for(const r of [-1,1]) pen([x+sw*.2,b-l*(j*.2+.16),x+r*k*(1-j*.2)*.3,b-l*(j*.2+.12),x+r*k*(1-j*.2)*.6,b-l*(j*.2+.08),x+r*k*(1-j*.2)*.85,b-l*(j*.2+.02)],3,INK,.2,.04);});}
  },
  /** An old forest such as Fangorn: huge trunks, trailing lichen and falling leaves. */
  'dark forest'(K,{W,H,t,ground}){
    const {fill,line,pen,inside}=K,k=Math.min(W,ground*.62)/1080;
    bands(K,W,H,ground,t,[[0,'#3f7a68'],[.3,'#6fa07c'],[.62,'#a5c08c']]);
    // Shafts of light through the leaves
    for(let i=0;i<4;i++){const x=W*(.4+i*.19),s=W*.012*Math.sin(t*.7+i*2);K.c.globalAlpha=.32+.1*Math.sin(t*.9+i*1.9);fill(`M${x+s} -20H${x+W*.06+s}L${x-W*.14} ${ground}H${x-W*.3}Z`,'#dfe6b0');}K.c.globalAlpha=1;
    const tree=(x,w,b,col,mark,seed,edge)=>{const l=(rnd(seed)-.5)*w*1.2,p=`M${x-w*.5+l} -40C${x-w*.62} ${b*.4} ${x-w*.42} ${b*.72} ${x-w*.6} ${b*.88}Q${x-w*.9} ${b*.97} ${x-w*1.6} ${b+20}Q${x-w*.8} ${b+4} ${x-w*.4} ${b+6}Q${x-w*.1} ${b+36} ${x+w*.1} ${b+34}Q${x+w*.3} ${b+4} ${x+w*.5} ${b+4}Q${x+w*.9} ${b+6} ${x+w*1.6} ${b+24}Q${x+w*.8} ${b*.96} ${x+w*.55} ${b*.86}C${x+w*.4} ${b*.7} ${x+w*.66} ${b*.4} ${x+w*.5+l} -40Z`,boughs=[-1,1].map(s=>{const y=b*(.18+.2*rnd(seed+s+4)),r=w*(1.7+rnd(seed+7));return [x+s*w*.2,y+w*.5,x+s*r*.4,y,x+s*r*.8,y-w*.2,x+s*r*1.3,y-w*1.1];});
      for(const q of boughs) pen(q,w*.44+edge*2,INK,.9,.14);line(p,edge*1.6,INK);for(const q of boughs) pen(q,w*.44,col,.9,.1);fill(p,col);
      inside(p,()=>{const n=Math.max(3,Math.round(w/(46*k+8)));for(let j=0;j<9;j++) for(let i=0;i<n;i++){if(rnd(i+j*7+seed)<.3) continue;const X=x+w*((i+.5+(j%2-.5)*.5)/n-.5)*.95+l*(1-j/6)*.6,Y=b*(j+.5*rnd(i+j+seed))/9,h=b*(.04+.05*rnd(i+j*3+seed));pen([X,Y,X+w*.05,Y+h*.3,X-w*.05,Y+h*.7,X+w*.03,Y+h],edge*.75,(i+j)%4?INK:mark,.12,.04);}
        if(w>90*k){const Y=b*(.42+.12*rnd(seed+2)),e=(q)=>{const o=new Path2D();o.ellipse(x+w*.05,Y,w*.13*q,w*.2*q,.1,0,7);return o;};line(e(1),edge*.8,INK);line(e(.5),edge*.7,INK);}});};
    for(let i=0;i<8;i++) tree(W*(i+.5+.5*(rnd(i+61)-.5))/8,(50+30*rnd(i+71))*k,ground*(.82+.04*rnd(i)),'#7fa585','#b9cf9c',i+830,3.4);
    clouds(K,{W,y:ground*.84,spread:ground*.04,count:Math.max(3,Math.round(W/330)),seed:850,t,cols:['#c3d4a4','#b4c998'],size:1.05,speed:.035,tall:.38});
    for(const [u,w,i] of [[.24,115,1],[.8,128,2],[.53,70,3]]) tree(W*u,w*k,ground*.95,'#5a7a5e','#93ac7c',i*17+860,5);
    for(const [u,w,i] of [[-.01,210,1],[1.02,230,2]]) tree(W*u,w*k,ground*1.03,'#4b4a3a','#7d7c58',i*23+880,6);
    // Lichen trailing like beards, then the leaves they hang from
    for(let i=0;i<22;i++){const x=W*(i+.5)/22,h=ground*(.09+.1*rnd(i+9)),s=9*Math.sin(t*1.4+i*.8);for(let j=0;j<2;j++){const q=[x+j*13,h*.4,x+j*13+s*.3,h*.9,x+j*13+s*.7,h*1.3,x+j*13+s,h*(1.4+.8*rnd(i*3+j))];pen(q,13*k+6,INK,.6,.1);pen(q,9*k+2,j?'#9db083':'#86a074',.6,.03);}}
    for(let r=2;r>=0;r--) for(let i=0;i<11;i++){const x=W*(i+.5*(r%2)+.3*rnd(i+r*9))/10,y=ground*(-.015+r*.045+.03*rnd(i+r*5)+(r?.05*Math.abs(x/W-.5):0))+4*Math.sin(t*1.2+i+r),R=(105+45*rnd(i+r*7))*(k*.7+.32);cloudLeaf(K,x,y,R,['#2f5a48','#3b6b50','#4c7d58'][r],i+r*20,t);}
    for(let i=0;i<24;i++){const u=wrap(rnd(i+5)+t*(.05+.04*rnd(i+15))),x=W*wrap(rnd(i+25)-u*.2)+26*Math.sin(t*1.6+i*2),y=ground*(.06+u),r=(11+9*rnd(i+35))*k+4,a=t*1.4+i,X=Math.cos(a)*r,Y=Math.sin(a)*r,p=`M${x-X} ${y-Y}Q${x-Y*.7} ${y+X*.7} ${x+X} ${y+Y}Q${x+Y*.7} ${y-X*.7} ${x-X} ${y-Y}Z`;line(p,3.4,INK);fill(p,i%3?'#e0b850':'#a9bf62');}
    const top=x=>ground*(.965+.018*Math.sin(x/W*9+1)+.01*Math.sin(x/W*23));let d=`M-20 ${H+20}`;for(let i=0;i<=60;i++) d+=`L${W*(i/60*1.04-.02)} ${top(W*i/60)}`;d+=`L${W+20} ${H+20}Z`;shape(K,d,'#3f5a42',6);
    inside(d,()=>{ripples(K,{W,y:ground*1.0,H,t:0,count:26,seed:8,cols:[INK,'#6d8a58']});tufts(K,{x:0,y:ground*1.02,w:W,h:H-ground,count:26,seed:30,t,light:'#86a06a'});});
    for(let i=0;i<15;i++){const x=W*(i+.5*rnd(i+3))/14,y=top(x)+10,s=5*Math.sin(t*1.7+i),q=[];for(let j=-2;j<=2;j++){const l=(56+44*rnd(i+j+9))*k+12;q.push([x,y,x+j*l*.2,y-l*.6,x+j*l*.42+s,y-l*.8,x+j*l*.6+s,y-l*(.72-.12*Math.abs(j))]);}for(const v of q) pen(v,15*k+6,INK,.8,.12);for(const v of q) pen(v,9*k+3,i%2?'#6d9058':'#86a86a',.8,.03);}
  },
  /** Inside Mount Doom, at the Cracks of Doom. */
  'mount doom'(K,{W,H,t,ground}){
    const {fill,line,pen,inside,c}=K,FIRE=['#cf4a2c','#ee8a3c','#f8dc78'];
    bands(K,W,H,ground,t,[[0,'#8a3028'],[.28,'#c2522f'],[.58,'#e58a42'],[.8,'#f3b860']]);
    clouds(K,{W,y:ground*.12,spread:ground*.3,count:Math.max(4,Math.round(W/300)),seed:760,t,cols:['#74302e','#8c3c34'],size:1.3,speed:.026});
    for(let i=0;i<13;i++){const j=(i*5)%13,x=W*(.14+.72*(j+.5)/13)+16*Math.sin(t*1.9+i),w=Math.min(W*1.35,1700)*(.055+.03*rnd(i+8)),h=Math.min(ground*(.2+.3*rnd(i+3)**1.5),w*5)*(1+.22*Math.sin(t*(2.8+rnd(i)*1.6)+i*2.1));flame(K,x,ground+20,w,h,w*.9*Math.sin(t*2.4+i),FIRE,5);}
    for(const [d,reach,col,mark] of [[0,.3,'#7a3c34','#c2683e'],[1,.19,'#54303a','#8a4c48']]) for(const s of [-1,1]){
      const edge=v=>W/2+s*W*(.5-reach*(.62+.5*Math.abs(v-.5)*2**1.2)+.05*(rnd(Math.round(v*13)+d*30+s*9)-.5)),pts=[];for(let i=0;i<=13;i++) pts.push(`${edge(i/13)} ${i/13*(H+40)-20}`);
      const p=`M${W/2+s*W*.6} -20L${pts.join('L')}L${W/2+s*W*.6} ${H+20}Z`;shape(K,p,col,7);
      inside(p,()=>{for(let i=0;i<13;i++) for(let j=0;j<2;j++){const v=(i+.5*rnd(i+j*9))/13,x=edge(v)+s*W*(.035+.075*j+.03*rnd(i+j)),y=v*H,l=H*(.03+.03*rnd(i+31+j));pen([x,y,x+s*8,y+l*.3,x-s*6,y+l*.7,x+s*8,y+l],4,(i+j*2)%4?INK:mark,.12,.04);if((i+j)%3===0) pen([edge(v),y,edge(v)+s*W*.02,y+8,edge(v)+s*W*.035,y+2,edge(v)+s*W*.06,y+12],4,INK,.4,.05);}
        // Cracks with fire in them
        if(d) for(let i=0;i<3;i++){const v=.2+.26*i,x=edge(v)+s*W*.05,y=v*H,l=H*.07,q=[x,y,x+s*W*.03,y+l*.3,x-s*W*.01,y+l*.6,x+s*W*.03,y+l];pen(q,17,INK,.1,.05);pen(q,9+2*Math.sin(t*3+i),'#ee8a3c',.05,.02);}});
    }
    for(let i=0;i<13;i++){const x=W*(i+.5)/13,w=W*(.035+.03*rnd(i+2)),h=ground*(.05+.15*rnd(i+14)*(.5+Math.abs(i-6)/8)),p=`M${x-w} -20L${x+w} -20L${x+w*.3} ${h*.6}L${x+(rnd(i)-.5)*w} ${h}L${x-w*.4} ${h*.55}Z`;shape(K,p,i%2?'#54303a':'#633842',5);inside(p,()=>pen([x+w*.1,-10,x+w*.02,h*.2,x+w*.08,h*.45,x,h*.75],3.4,INK,.3,.05));}
    drawEmbers(c,{W,H:ground*1.05,t,count:Math.round(W/22),seed:790,rate:.2});
    waste(K,W,H,ground*1.04,t,['#5f363c','#4a2c34'],'#b0603e',50);
  },
};

/** Same call as drawPrintBackdrop, for places redrawn in flat ink. */
export function drawInkPlace(ctx,name,{W,H,t=0,ground=H*.86,...own}) {
  if(!Object.hasOwn(INK_PLACES,name)) throw new RangeError(`No ink place called ${name}`);
  ctx.save();INK_PLACES[name](createPrintPen(ctx),{W,H,t,ground,...own});ctx.restore();
}
