import {clamp,lerp} from './motion.js';

/** Hand-placed folds and a warm side shadow for one garment piece.
 * Call after its base fill and before its outline, in the garment's own coordinates.
 * folds: [x0,y0,cx,cy,x1,y1,width] curves. Each becomes a tapered shadow with a pen
 * line on its crease and a light sliver on the lit side. bounds {x,w} spans the side
 * shadow; angle points toward the light, in radians from local right. */
export function drawClothFolds(ctx,path,{x,w},folds,{depth=.6,angle=-.7,line=1,side=1}={}) {
  const k=clamp(depth);
  if(!k) return;
  const lit=Math.cos(angle)<0?-1:1;
  ctx.save();ctx.clip(path);
  ctx.globalCompositeOperation='multiply';
  const from=lit>0?x:x+w, fall=ctx.createLinearGradient(from,0,from+lit*w,0);
  const dark=a=>`rgba(58,38,48,${a*side})`;
  fall.addColorStop(0,dark(.75*k));fall.addColorStop(.42,dark(.22*k));fall.addColorStop(.72,dark(0));
  ctx.fillStyle=fall;ctx.fill(path);

  const crescents=(near,far)=>{
    const p=new Path2D();
    for(const [x0,y0,cx,cy,x1,y1,size] of folds){
      // Bulge the middle only, so both ends taper to a point.
      const l=Math.hypot(x1-x0,y1-y0)||1, nx=(y1-y0)/l, ny=-(x1-x0)/l, away=nx*lit>0?-1:1;
      const at=v=>[cx+nx*away*v*size*2,cy+ny*away*v*size*2];
      p.moveTo(x0,y0);p.quadraticCurveTo(...at(far),x1,y1);p.quadraticCurveTo(...at(near),x0,y0);p.closePath();
    }
    return p;
  };
  ctx.fillStyle=`rgba(70,46,54,${.3*k})`;ctx.fill(crescents(0,1.7));
  ctx.fillStyle=`rgba(60,38,48,${.62*k})`;ctx.fill(crescents(0,1));
  ctx.globalCompositeOperation='screen';
  ctx.fillStyle=`rgba(214,160,92,${.2*k})`;ctx.fill(crescents(-.75,0));
  ctx.globalCompositeOperation='source-over';
  const ink=new Path2D();
  for(const [x0,y0,cx,cy,x1,y1,size] of folds){
    const v=line*clamp(size/4,.35,1);
    ink.moveTo(x0,y0);ink.quadraticCurveTo(cx+v,cy,x1,y1);ink.quadraticCurveTo(cx-v,cy,x0,y0);
  }
  ctx.fillStyle=`rgba(16,10,14,${lerp(.5,.9,k)})`;ctx.fill(ink);
  ctx.restore();
}

/** Shadow of an upper layer on the pieces below it. Call before painting that layer. */
export function drawLayerShadow(ctx,below,layer,{dx=-3,dy=4,depth=.6}={}) {
  ctx.save();ctx.clip(below);ctx.translate(dx,dy);
  ctx.globalCompositeOperation='multiply';
  ctx.fillStyle=`rgba(52,32,42,${.7*clamp(depth)})`;ctx.fill(layer);
  ctx.restore();
}
