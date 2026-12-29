import {ExplainerStage} from '../runtime/stage.js';
import {createMarchCast,drawMarch} from './march.js';
export function sheet(close){
 const st=new ExplainerStage({id:close?'march-portraits':'march-tpose',title:'Border March',duration:5,fps:30,stableCanvas:true}),cast=createMarchCast();
 st.start(t=>{const {W,H,ctx:c,isPortrait:v}=st;
 c.fillStyle='#311e2c';c.fillRect(0,0,W,H);
 Object.values(cast).forEach((id,i)=>{const x=v?W/2:W*(i+.5)/3,y=v?H*(i+.5)/3:H*.5;
 c.save();c.translate(x,y);c.scale(.66,.66);c.translate(-x,-y);
 c.save();c.beginPath();c.rect(x-480,y-480,960,960);c.clip();
 const g=c.createRadialGradient(x,y,0,x,y,455);g.addColorStop(0,'#ee9954');g.addColorStop(1,'#301d2b');c.fillStyle=g;c.fillRect(x-480,y-480,960,960);
 drawMarch(c,id,{x,y:close?y-60:y+368,scale:close?3.2:1.74,t,shot:close?'portrait':'body',turn:.32*Math.sin(t*2),gazeX:Math.sin(t*3),acting:{blinks:[1,3]},targets:{leftHand:{x:x-335,y:y-183},rightHand:{x:x+335,y:y-183}}});c.restore();c.restore()})});
}