import {clamp,lerp} from './motion.js';

/** Warm, shaped shadow for a filled face, painted before the features.
 * `face` is the head silhouette in head coordinates; side 1 shades the +x half.
 * depth 0 is a clean daylight look, 1 a dark ink-panel look. strokes 0-1 sets the
 * pen strokes in the cheek hollow. */
export function drawFaceShade(ctx,face,{jw=49,chin=42,turn=0,side=-1}={},{depth=.5,strokes=1,seed=1}={}) {
  const k=clamp(depth), o=turn*9*side-lerp(0,5,k);
  const mix=(a,b,alpha)=>`rgba(${a.map((v,i)=>Math.round(lerp(v,b[i],k))).join()},${alpha})`;
  ctx.save();ctx.clip(face);ctx.scale(side,1); // drawn for a shadow on +x
  const glow=ctx.createRadialGradient(-26,-22,2,-26,-22,58), warm=lerp(.42,.26,k);
  glow.addColorStop(0,`rgba(255,214,150,${warm})`);glow.addColorStop(1,'rgba(255,214,150,0)');
  ctx.fillStyle=glow;ctx.fillRect(-70,-100,140,160);
  const blush=ctx.createRadialGradient(-27,2,0,-27,2,17);
  blush.addColorStop(0,`rgba(206,96,66,${lerp(.2,.08,k)})`);blush.addColorStop(1,'rgba(206,96,66,0)');
  ctx.fillStyle=blush;ctx.fillRect(-46,-17,38,38);

  // Temple, eye socket, cheekbone, cheek hollow, jaw.
  const plane=shift=>{
    const p=new Path2D(), x=v=>v+o+shift;
    p.moveTo(x(12),-104);
    p.bezierCurveTo(x(19),-80,x(26),-62,x(33),-47);
    p.bezierCurveTo(x(39),-36,x(38),-24,x(33),-14);
    p.bezierCurveTo(x(27),-5,x(17),0,x(16),10);
    p.bezierCurveTo(x(15),20,x(9),28,x(-3),chin+6);
    p.lineTo(90,chin+14);p.lineTo(90,-104);p.closePath();
    return p;
  };
  ctx.globalCompositeOperation='multiply';
  if(k>0){ // the whole face drops a little, away from the light
    const fall=ctx.createLinearGradient(-jw,-40,jw,10);
    fall.addColorStop(0,'rgba(150,104,96,0)');fall.addColorStop(1,`rgba(150,104,96,${.6*k})`);
    ctx.fillStyle=fall;ctx.fill(face);
  }
  ctx.fillStyle=mix([190,140,122],[160,108,98],lerp(.26,.36,k));
  ctx.fill(plane(-6));ctx.fill(plane(-3));
  ctx.fillStyle=mix([146,100,96],[96,58,62],lerp(.62,.8,k));ctx.fill(plane(0));
  const core=ctx.createLinearGradient(lerp(24,14,k),0,jw+2,0);
  core.addColorStop(0,mix([92,58,72],[48,26,38],0));core.addColorStop(1,mix([92,58,72],[48,26,38],lerp(.6,.85,k)));
  ctx.fillStyle=core;ctx.fill(plane(0));
  for(const x of [-20,20]){
    const cx=x*.82+turn*9*side, socket=ctx.createRadialGradient(cx,-37,0,cx,-37,15);
    socket.addColorStop(0,`rgba(150,94,82,${lerp(.42,.75,k)})`);socket.addColorStop(1,'rgba(150,94,82,0)');
    ctx.fillStyle=socket;ctx.fillRect(cx-16,-52,32,24);
  }
  ctx.fillStyle=`rgba(180,120,100,${lerp(.38,.55,k)})`;
  ctx.beginPath();ctx.ellipse(turn*10*side,26.5,8,2.1,0,0,Math.PI*2);ctx.fill();

  // Parallel tapered strokes, longest in the cheek hollow. Fixed per seed, so they never crawl.
  ctx.globalCompositeOperation='source-over';
  const cuts=new Path2D(), count=Math.round(lerp(7,10,k)*clamp(strokes));
  for(let i=0;i<count;i++){
    const j=Math.sin(i*41.7+seed)*.5, x=19+o+i*3.3+j, y=7-i*2.2, len=lerp(17,21,k)-Math.abs(i-2.5)*2;
    const w=lerp(.5,.7,k);
    cuts.moveTo(x,y);cuts.quadraticCurveTo(x+.6+w,y+len*.5,x-5,y+len);cuts.quadraticCurveTo(x+.6-w,y+len*.5,x,y);
  }
  ctx.fillStyle=mix([66,34,38],[26,12,18],lerp(.5,.72,k));ctx.fill(cuts);
  ctx.restore();
}
