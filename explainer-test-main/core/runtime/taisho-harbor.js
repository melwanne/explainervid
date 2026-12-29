// Small repeatable material tiles, never a cached scene or frame sequence.
const materials = new WeakMap();
function stock(ctx) {
  if (materials.has(ctx)) return materials.get(ctx);
  function tile(wood) {
    const el=document.createElement('canvas'); el.width=el.height=128;
    const c=el.getContext('2d');
    c.fillStyle=wood?'#54302a':'#233645'; c.fillRect(0,0,128,128);
    c.strokeStyle='#111625'; c.lineWidth=3;
    for(let row=0;row<4;row++) {
      const y=row*32;
      if (wood) c.strokeRect(-4,y,136,32);
      else for(let x=-32*(row%2);x<128;x+=64)c.strokeRect(x,y,64,32);
      c.lineWidth=1; c.strokeStyle=wood?'#b07548':'#506671';
      for(let i=0;i<8;i++) {
        const x=i*16, v=y+6+17*Math.abs(Math.sin(i+row));
        c.beginPath(); c.moveTo(x,v);
        if (wood) c.quadraticCurveTo(x+20,v-6,x+43,v-1);
        else c.lineTo(x+6,v-5);
        c.stroke();
      }
      c.strokeStyle='#111625'; c.lineWidth=3;
    }
    return ctx.createPattern(el,'repeat');
  }
  const pair={wood:tile(true),stone:tile(false)};
  materials.set(ctx,pair); return pair;
}

export function drawHarbor(c,st,t,{backgroundOnly=false}={}) {
  const {W,H}=st, quay=st.safe.bottom-st.safe.h*0.12, sea=quay-H*0.21;
  const {stone}=stock(c);
  c.save();
  const sky=c.createLinearGradient(0,0,0,sea);
  sky.addColorStop(0,'#12172e');sky.addColorStop(0.65,'#97504c');sky.addColorStop(1,'#ffb664');
  c.fillStyle=sky;c.fillRect(-W,-H,3*W,H+sea);
  c.fillStyle='#ffe1a2';c.beginPath();c.arc(W*0.62,sea*0.62,Math.min(W,H)*0.18,0,Math.PI*2);c.fill();
  for(let row=0;row<2;row++) {
    c.fillStyle=row?'#222239':'#633342';
    for(let i=-4;i<=32;i++) {
      const x=i*W/28+row*21, y=sea-65-92*Math.sin(i*29+row)**2+row*52;
      c.beginPath();c.moveTo(x,sea);c.lineTo(x,y);c.lineTo(x+W/50,y-56);c.lineTo(x+W/25,y);c.lineTo(x+W/25,sea);c.fill();
    }
  }
  c.fillStyle='#153343';c.fillRect(-W,sea,3*W,H);
  for(let i=0;i<120;i++) {
    c.fillStyle=i%5?'#628288':'#ffc47e';
    c.fillRect(W*(0.5+0.56*Math.sin(i*22))+18*Math.cos(t*2+i),sea+(quay-sea)*i/120,20+i%64,3);
  }
  if (!backgroundOnly) drawQuay(c,st);
  for(const x of [0,W-92]) {
    c.fillStyle=stone; c.fillRect(x,sea-H*0.28,92,quay-sea+H*0.28);
    c.fillStyle='#151526';c.fillRect(x-12,sea-H*0.28,116,16);
  }
  c.restore();
}

export function drawQuay(c,st) {
  const {W,H,safe}=st, y=safe.bottom-safe.h*0.12;
  const {wood,stone}=stock(c);
  c.save();
  c.fillStyle=stone;c.fillRect(-W,y,3*W,H);
  c.fillStyle=wood;c.fillRect(-W,y-3,3*W,40);
  c.restore();
}