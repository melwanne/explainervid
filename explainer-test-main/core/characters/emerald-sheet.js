import {ExplainerStage} from '../runtime/stage.js';
import {createEmeraldCast} from './emerald.js';

export function showSheet(close) {
  const st=new ExplainerStage({id:close?'emerald-portraits':'emerald-tpose',title:document.title,duration:5,fps:30,stableCanvas:true});
  const cast=createEmeraldCast();
  // Local width, height, centre X/Y for the reference crop, not a pose override.
  const bounds=close?[[174,188,0,-360],[257,260,0,-444],[195,180,-23,-303],[204,175,-43,-57]]:
    [[480,456,0,-212],[580,625,0,-286],[430,580,0,-180],[740,570,0,-66]];
  st.start(t=>{
    const {ctx:c,W,H,safe}=st;
    c.fillStyle='#100f18';c.fillRect(0,0,W,H);
    const w=safe.w/2,h=safe.h/2;
    Object.values(cast).forEach((a,i)=>{
      const x=safe.left+(i%2)*w,y=safe.top+Math.floor(i/2)*h;
      const [bw,bh,cx,cy]=bounds[i],k=Math.min((w-24)/bw,(h-54)/bh);
      const u=Math.sin(t*2+i);
      c.save();c.translate(x+w/2,y+h/2-16);
      const box=new Path2D();box.rect(-w/2+6,-h/2+22,w-12,h-52);c.clip(box);
      const g=c.createRadialGradient(28*u,0,0,0,0,h*.72);
      g.addColorStop(0,i<2?'#46574b':'#8f4b3a');g.addColorStop(1,'#170e19');c.fillStyle=g;c.fill(box);
      a.draw(c,{x:-cx*k,y:-cy*k,scale:k,royal:a.royal,tPose:!close,turn:u*.69,wind:u*.08,flap:u*.48,strike:.55+.3*u,angle:i===3?.06*u:0});
      c.restore();
      st.drawText(a.id,x+w/2,y+h-26,{align:'center',size:22,color:'#ffdeac'});
    });
  });
}