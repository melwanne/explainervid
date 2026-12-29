// Anchor at the top of the handle. Draw after the carrier; glow spans
// x=-95..95, y=-60..130 in local units before scaling.
export function drawLantern(c,{x,y},k=1) {
  c.save(); c.translate(x,y); c.scale(k,k);
  const glow=c.createRadialGradient(0,36,6,0,36,88);
  glow.addColorStop(0,'#ffd56ad9');glow.addColorStop(1,'#ff9c3200');
  c.fillStyle=glow;c.fillRect(-95,-60,190,190);
  c.strokeStyle='#201529';c.lineWidth=3;c.beginPath();c.arc(0,11,11,Math.PI,2*Math.PI);c.stroke();
  c.fillStyle='#ffde79';c.fillRect(-15,13,30,44);c.strokeRect(-15,13,30,44);
  c.fillStyle='#fff8c4';c.fillRect(-7,20,14,31);
  c.fillStyle='#201529';for(const v of [10,56])c.fillRect(-20,v,40,5);
  c.restore();
}