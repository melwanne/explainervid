import {ExplainerStage} from '../runtime/stage.js';
import {createNazgulCast} from './nazgul.js';

export function showNazgul(close) {
  const st=new ExplainerStage({id:close?'nazgul-portraits':'nazgul-tpose',title:document.title,duration:4,fps:30,stableCanvas:true});
  const {ringwraith}=createNazgulCast();
  st.start(t=>{
    const {ctx:c,W,H,safe}=st;
    const x=safe.left+safe.w/2,y=safe.top+safe.h/2-22;
    const k=Math.min(safe.w/(close?245:652),(safe.h-90)/(close?234:748));
    const u=Math.sin(t*Math.PI/2);
    const g=c.createRadialGradient(x+u*W*.12,y,0,x,y,Math.max(W,H)*.54);
    g.addColorStop(0,'#99877e');g.addColorStop(.47,'#49454b');g.addColorStop(1,'#100f16');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    ringwraith.draw(c,{x,y:y+(close?593:350)*k,scale:k,tPose:!close,tilt:u*.1,wind:u*.04});
    st.drawText(close?'NAZGÛL   /   PORTRAIT':'NAZGÛL   /   T-POSE',x,safe.top+safe.h-18,{align:'center',size:26,color:'#ffe3bd'});
  });
}