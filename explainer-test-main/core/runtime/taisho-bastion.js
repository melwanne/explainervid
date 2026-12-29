import {smoothstep} from './motion.js';

// Fixed indices keep each soldier's stance and response stable across camera moves.
export function drawBastion(c,{W,H,floor=.8*H,t=0,pan=0,impact=Infinity,seed=0}) {
  const unit=Math.min(W,H)/1080;
  const jitter=i=>Math.sin(37.3*i+seed)*Math.cos(9.8*i);
  c.save();
  const sky=c.createLinearGradient(0,0,0,floor);
  sky.addColorStop(0,'#160f20');sky.addColorStop(.45,'#81352c');sky.addColorStop(.79,'#ef9952');sky.addColorStop(1,'#28182a');
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  c.translate(W/2,floor);c.scale(unit,unit);
  const width=W/unit,height=floor/unit;
  const sun=c.createRadialGradient(222,-height*.57,14,222,-height*.57,440);
  sun.addColorStop(0,'#ffe797');sun.addColorStop(1,'#ff8c3200');
  c.fillStyle=sun;c.fillRect(-width/2,-height,width,height);
  for(let layer=0;layer<2;layer++) {
    const shift=pan/unit*(.17+.29*layer), pitch=215+layer*104;
    const wall=-height*(.48-layer*.19),ink=layer?'#2b1824':'#562531';
    c.fillStyle=ink;c.fillRect(-width/2,wall,width,-wall);
    for(let i=Math.floor((shift-width/2)/pitch)-1;i<=(shift+width/2)/pitch+1;i++) {
      const x=i*pitch-shift+52+32*jitter(i),y=wall-143-88*jitter(i+layer+8);
      c.fillStyle=ink;c.fillRect(x,y,103,-y);
      for(let k=0;k<5;k++) c.fillRect(x+k*22,y-19,15,21);
      c.fillStyle='#120c194f';c.fillRect(x,y,43,-y);
      c.fillStyle='#ffa14b7a';c.fillRect(x+101,y,2,wall-y);
      for(let k=0;k<3;k++) {
        c.fillStyle=jitter(i+k)>.12?'#ffb453':'#150f1e';
        c.fillRect(x+18+k*30,y+25,6,22);
      }
      c.fillStyle='#110d19';c.beginPath();c.arc(x+51,wall+40,28,Math.PI,2*Math.PI);
      c.lineTo(x+79,0);c.lineTo(x+23,0);c.fill();
    }
    const fog=c.createLinearGradient(0,wall-90,0,wall+135);
    fog.addColorStop(0,'#ff945000');fog.addColorStop(1,layer?'#bc533967':'#f4885180');
    c.fillStyle=fog;c.fillRect(-width/2,wall-90,width,135-wall);
  }
  const shift=.8*pan/unit;
  for(let i=Math.floor((shift-width/2)/67)-2;i<(shift+width/2)/67+2;i++) {
    const v=jitter(i+17),lag=.09+.24*(1+v),dt=t-impact-lag;
    const duck=smoothstep(0,.2,dt)-smoothstep(.34,1.2,dt);
    c.save();c.translate(i*67-shift+15*v,-111+v*27+duck*37+4*Math.sin(t*3+i));
    c.fillStyle='#1c1320';c.beginPath();c.arc(0,0,21+3*v,0,Math.PI*2);c.fill();
    c.fillRect(-25,0,50,5);
    c.beginPath();c.moveTo(-11,12);c.lineTo(-11,19);
    c.quadraticCurveTo(-36,23,-38,52);c.lineTo(-43,190);c.lineTo(43,190);
    c.lineTo(35,51);c.quadraticCurveTo(32,23,11,19);c.lineTo(11,12);c.fill();
    c.fillStyle='#bf6743';c.fillRect(7,-5,12+3*v,2);
    c.fillStyle='#1c1320';
    c.rotate(v*.19+.04*Math.sin(i+t*2)+duck*.31);
    c.fillRect(29,-127,5,210);c.fillStyle='#f7ae70';c.fillRect(29,-132,2,38);c.restore();
  }
  c.fillStyle='#130f19';c.fillRect(-width/2,0,width,H/unit);
  for(let i=0;i<65;i++) {
    const p=(i*.618+t*(.065+.03*jitter(i)))%1;
    c.fillStyle=`rgba(255,174,84,${.7*Math.sin(p*Math.PI)})`;
    c.fillRect(width*.52*jitter(i+51)+36*Math.sin(i+5*p),-p*height,2+i%3,4+i%6);
  }
  c.restore();
}