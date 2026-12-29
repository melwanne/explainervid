// Canvas-local drawing primitives for isolated asset modules. No stage or clock.
export function inkTools(c) {
  function at(x,y,k,r,draw) {
    c.save();
    try { c.translate(x,y); c.rotate(r); c.scale(k,k); draw(); }
    finally { c.restore(); }
  }
  function p(d,fill,line='#110914',w=2) {
    const shape=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(shape)}
  }
  function glow(x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  return {at,p,glow};
}