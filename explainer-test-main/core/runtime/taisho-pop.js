import {clamp,smoothstep,withAlpha} from './motion.js';

/** Wind-up, snap, overshoot and settle for one gesture. `hit` is the scene time of
 * contact. Returns t => {value, impact}: value rests at 0, dips to -pull, reaches 1
 * on the hit and settles there; impact is 1 on the hit and decays for camera kicks. */
export function createAccent({hit,anticipate=.22,travel=.13,pull=.14,overshoot=.16,
  frequency=3.4,settle=8,release=Infinity,releaseFor=.6}) {
  if(!Number.isFinite(hit)) throw new RangeError('Expected a finite hit time');
  if(!(anticipate>0 && travel>0 && settle>0 && releaseFor>0)) throw new RangeError('Accent durations and settle must be positive');
  if(release<hit) throw new RangeError('Release must follow the hit');
  const go=hit-travel, start=go-anticipate;
  return t=>{
    const dt=t-hit;
    let value;
    if(t<go) value=0-pull*smoothstep(start,go,t); // 0-x, not -x: rest is 0, never -0
    else if(dt<0) value=-pull+(1+pull)*((t-go)/travel)**2;
    else value=1+overshoot*Math.exp(-settle*dt)*Math.sin(2*Math.PI*frequency*dt);
    if(t>release) value*=1-smoothstep(release,release+releaseFor,t);
    return {value,impact:dt<0?0:Math.exp(-settle*dt)};
  };
}

/** Separate an actor from its background. Create once per stage, call every frame
 * after the backdrop. `draw(ctx)` must use the context it receives and paint only
 * the opaque actor or prop; glows would gain a rim of their own.
 * light.angle points toward the light, in radians from screen right.
 * Economy captures keep the wash and pool but skip the rim and its two buffers. */
export function createSubjectPop({economy=false}={}) {
  const buffer=()=>document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const layer=economy?null:buffer(), edge=economy?null:buffer();
  function clear(c,{width,height}) {
    if(c.canvas.width!==width || c.canvas.height!==height){c.canvas.width=width;c.canvas.height=height;}
    c.setTransform(1,0,0,1,0,0);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.clearRect(0,0,width,height);
  }
  return (ctx,draw,{separation=.4,shade='#0d0714',pool=null,light={},rim=1}={})=>{
    const {angle=-.7,color='#ffc369',width=6}=light;
    const {canvas}=ctx, m=ctx.getTransform();
    if(separation>0){
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle=withAlpha(shade,separation);ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.restore();
    }
    if(pool){
      const {x,y,r,color:tint='#e8743c',strength=.6}=pool;
      ctx.save();ctx.globalCompositeOperation='screen';
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,withAlpha(tint,strength));
      g.addColorStop(.45,withAlpha(tint,strength*.45));
      g.addColorStop(1,withAlpha(tint,0));
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore();
    }
    if(economy) return draw(ctx);
    clear(layer,canvas);
    layer.save();
    let result;
    try{layer.setTransform(m);result=draw(layer);}
    finally{layer.restore();}
    ctx.save();ctx.setTransform(1,0,0,1,0,0);
    ctx.drawImage(layer.canvas,0,0);
    const k=Math.hypot(m.a,m.b), strength=clamp(rim);
    // A broad soft band under a crisp edge; each is the silhouette minus itself, shifted off the light.
    if(strength>0) for(const [span,alpha] of [[width*3.2,.2],[width,.9]]){
      clear(edge,canvas);
      edge.drawImage(layer.canvas,0,0);
      edge.globalCompositeOperation='source-in';
      edge.fillStyle=color;edge.fillRect(0,0,canvas.width,canvas.height);
      edge.globalCompositeOperation='destination-out';
      edge.drawImage(layer.canvas,-Math.cos(angle)*span*k,-Math.sin(angle)*span*k);
      ctx.globalAlpha=alpha*strength;
      ctx.drawImage(edge.canvas,0,0);
    }
    ctx.restore();
    return result;
  };
}
