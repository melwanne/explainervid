import {inkTools} from '../runtime/taisho-ink-tools.js';
import {clamp} from '../runtime/motion.js';

// Midpoint between hinges, 780 local units wide. Progress is supplied by the shot.
export function drawIronGate(c,{x,y,scale=1,breach=0}) {
  const {at,p,glow}=inkTools(c),{sin,cos}=Math,ink='#110b14',u=clamp(breach);
  at(x,y,scale,0,()=>{
    c.translate(0,-180);
    glow(0,0,120+280*u,'#8affc9');
      for(const side of [-1,1])at(0,0,1,0,()=>{
       c.scale(side,1);p('M197 230V-218L219 -270 245 -216 280 -305 320 -235 346 -265 390 -211V230Z','#231824',ink,7);
       at(207,180,1,u*1.12,()=>{
        p('M-211 12V-373H4V12Z','#2c2029',ink,8);
        for(let i=0;i<6;i++)at(-197+35*i,0,1,0,()=>{
         p('M-13 0V-379L0 -429 15 -376V0Z','#161119','#573635',3);p('M-8 -374L0 -424 6 -377',null,'#d58049',2);
        });
        for(let j=0;j<3;j++)p(`M-210 ${-320+j*120}h211v17h-211Z`,'#4e3634',ink,4);
       });
      });
      for(let i=0;i<62&&u;i++)at(sin(i*37)*345*u,-90+245*u*u+202*u*cos(i),.25+(i%7)/6,i+u*7,()=>p('M-8 -22L12 -7 3 18 -13 10Z',ink,'#99583c',1));
  });
}
