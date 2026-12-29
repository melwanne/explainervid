import {clamp} from './motion.js';
import {drawEngraving} from './taisho-engraving.js';

/** B+ surface marks follow the actor. Only the specular band follows light.
 * Call after the base colour and before outlining the shape or adding features. */
export function drawInkMaterial(ctx,path,bounds,kind,{
  seed=0,strength=.65,detail=1,angle=-.35,rim='#ffc369',
}={}) {
  const {x,y,w,h}=bounds;
  if (!(strength>0 && w>0 && h>0)) return;
  if (!['hair','cloth','steel'].includes(kind)) throw new RangeError('Unknown ink material: '+kind);
  const hair=kind==='hair',steel=kind==='steel';
  const density=clamp(detail,0,1),alpha=clamp(strength,0,1);
  drawEngraving(ctx,path,bounds,{seed,strength:alpha*.67,angle,detail:hair?0:density,rim});
  ctx.save();
  try {
    ctx.clip(path);
    ctx.translate(x,y); ctx.scale(w,h); ctx.globalAlpha*=alpha;
    if (steel) {
      const mid=.5+.26*Math.sin(angle),shine=ctx.createLinearGradient(0,0,.85,.38);
      for (const [offset,color] of [[-.19,'#11112600'],[-.04,'#101a3099'],[0,'#fffce4ef'],[.064,'#a1d0ff6a'],[.2,'#ffe1b500']]) {
        shine.addColorStop(mid+offset,color);
      }
      ctx.fillStyle=shine; ctx.fillRect(0,0,1,1);
    }
    const count=Math.round(density*(hair?48:steel?17:24));
    const shade=new Path2D(),light=new Path2D();
    for(let i=0;i<count;i++) {
      const u=(i+.5)/count, jitter=Math.sin(seed+i*31.79);
      const mark=i%4===0?light:shade;
      if(hair){
        const side=u<.5?-1:1, spread=Math.abs(u-.5)*2;
        const root=.44+.16*(u-.5),end=.46+side*(.16+.43*spread);
        mark.moveTo(root,.04+jitter*.042);
        mark.quadraticCurveTo(end,.07+.18*spread,end+jitter*.04,.66+.36*spread);
        mark.quadraticCurveTo(end-side*.022,.09+.18*spread,root,.04+jitter*.042);
      } else if(steel){
        const v=.48+.42*jitter;
        mark.moveTo(u,v);mark.lineTo(u+.095,v-.056);mark.lineTo(u+.012,v+.005);
      } else {
        const start=.5+(u-.5)*.65, v=.04+.18*Math.abs(jitter);
        mark.moveTo(start,v);mark.quadraticCurveTo(u,.28,u+.06*jitter,.79);
        mark.quadraticCurveTo(u+.032,.29,start,v);
      }
      mark.closePath();
    }
    ctx.fillStyle=hair?'#09030dbf':'#0a051066';ctx.fill(shade);
    ctx.fillStyle=steel?'#ffffffa6':'#ffcf8970';ctx.fill(light);
  } finally {ctx.restore()}
}