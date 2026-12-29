import { clamp } from './motion.js';
import { frameSubject } from './cinema.js';

// Reuse scratch surfaces per stage; reset pixels and transforms on every sample.
// Planes are supplied back-to-front. Depth 1 is the subject, 0 is the horizon.
export function createTaishoCompositor(st) {
  // Keep filter rasterization on a stable backing store during repeated seeks.
  const buffer = () => document.createElement('canvas').getContext('2d', {willReadFrequently:true});
  const layer = st.economy ? null : buffer(), frame = st.economy ? null : buffer();
  function clear(c) {
    if (c.canvas.width !== st.W || c.canvas.height !== st.H) {
      c.canvas.width = st.W; c.canvas.height = st.H;
    }
    c.clearRect(0,0,st.W,st.H);
  }
  return (t, sceneAt, { samples = 1, shutter = 1/60, shotStart = 0 } = {}) => {
    // No intermediate surfaces, full-screen filters or temporal accumulation.
    if (st.economy) {
      const {subject, camera, planes} = sceneAt(t);
      for (const {depth, draw} of planes) {
        st.useCamera({...frameSubject(st,subject,camera,depth), t}, c => {
          c.beginPath(); draw(c,t);
        });
      }
      return;
    }
    const n = Math.round(clamp(samples,1,8));
    const out = st.ctx;
    out.save();
    try {
      for (let i=0; i<n; i++) {
        const time = Math.max(shotStart, t-shutter*i/Math.max(1,n-1));
        const { subject, camera, focus = 1, aperture = 0, planes } = sceneAt(time);
        clear(frame);
        for (const { depth, draw, bloom = 0 } of planes) {
          clear(layer);
          const cam = { ...frameSubject(st, subject, camera, depth), t:time };
          st.useCamera(cam,c => {
            c.beginPath(); draw(c,time);
          },layer);
          frame.save();
          try {
            const blur = clamp(Math.abs(depth-focus)*aperture,0,32);
            if (blur) frame.filter = `blur(${blur}px)`;
            frame.drawImage(layer.canvas,0,0);
            if (bloom > 0) {
              frame.globalCompositeOperation = 'screen';
              frame.globalAlpha = clamp(bloom);
              frame.filter = `blur(${blur+16}px)`;
              frame.drawImage(layer.canvas,0,0);
            }
          } finally { frame.restore(); }
        }
        // Average complete opaque scenes, not individual moving silhouettes.
        out.globalAlpha = 1/(i+1);
        out.drawImage(frame.canvas,0,0);
      }
    } finally { out.restore(); }
  };
}

/** Tapered shaft with a bright core and feathered edges. Draw behind occluders. */
export function drawLightShaft(ctx, {x,y,angle,length,width,color='#ffdfa1',strength=0.4}) {
  ctx.save();
  ctx.translate(x,y); ctx.rotate(angle);
  ctx.globalCompositeOperation = 'screen';
  const fade = ctx.createLinearGradient(0,0,length,0);
  fade.addColorStop(0,color); fade.addColorStop(1,'transparent');
  ctx.fillStyle = fade;
  for (let i=1;i<=12;i++) {
    ctx.globalAlpha = clamp(strength)/9;
    const w = width*i/24;
    ctx.beginPath(); ctx.moveTo(0,-w*0.08); ctx.lineTo(length,-w);
    ctx.lineTo(length,w); ctx.lineTo(0,w*0.08); ctx.fill();
  }
  ctx.restore();
}