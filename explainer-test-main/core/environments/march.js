// Draw behind actors, in stage units. Origin at skyline centre on the ground.
// Tower spans ±210 by 1000; houses repeat across ±2100. Pan is horizontal.
export function drawMarchSkyline(c,{x,y,scale=1,pan=0,village=false,t=0}){
 c.save();c.translate(x+pan,y);c.scale(scale,scale);
 function shape(d,col,l='#1c1420',w=4){const p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}
 if(village){for(let i=-5;i<=5;i++){
  c.save();c.translate(i*382,Math.cos(i*3)*38);c.scale(1+.17*Math.cos(i),1);
  shape('M-157 32V-162L-20 -288 143 -167V32Z','#ac7042');
  for(let k=-3;k<=3;k++)shape(`M${k*44} -178v201`,null,'#5f3130',9);
  shape('M-212 -122Q-78 -223 -54 -340L-9 -319 202 -115 30 -149 -54 -246 -108 -155Z','#524033');
  for(let k=0;k<15;k++)shape(`M${-41+k*6} ${-314+k*7}l${95+k*3} ${155-k*6}`,null,'#e7a654',3);
  shape('M-65 28V-93Q-8 -154 40 -93V28Z','#361e27');
  shape('M80 -82h33v43H80Z','#ffdb78');shape('M-46 -325v-128',null,'#432233',8);
  shape(`M-45 -449q63 ${24*Math.sin(t*3+i)} 139 -7l-39 35 43 27 -143 5Z`,'#205047');c.restore();
 }}else{
  for(const side of [-1,1]){c.save();c.scale(side,1);
   shape('M-2 0V-768L64 -819 94 -975 132 -826 107 -614 134 -222 209 0Z','#211824');
   shape('M65 -806L93 -903 76 -746 101 -168 76 -132Z','#593341');
   for(let i=1;i<=8;i++)shape(`M${11*i} -732L${i*16} -22`,null,i%2?'#774034':'#120b1a',4);
   for(let i=0;i<8;i++)shape(`M32 ${-680+i*77}l6 -19 6 19v29H32Z`,'#ef813c');c.restore()}
 }
 c.restore();
}
// Anchor at block centre; local width 490, height 242. Draw ropes separately.
export function drawAshlar(c,{x,y,scale=1}){
 c.save();c.translate(x,y);c.scale(scale,scale);
 const g=c.createLinearGradient(0,-118,0,120);g.addColorStop(0,'#bb8056');g.addColorStop(.19,'#6e4543');g.addColorStop(1,'#2d2030');
 c.fillStyle=g;c.strokeStyle='#1d1422';c.lineWidth=8;c.beginPath();c.rect(-240,-115,480,230);c.fill();c.stroke();
 c.fillStyle='#f6b875';c.fillRect(-231,-111,462,7);
 for(let i=0;i<84;i++){c.fillStyle=i%2?'#23142257':'#d38f5640';c.fillRect(Math.sin(231*i)*208,Math.cos(i*34)*101,8+i%25,2+i%5)}
 c.restore();
}