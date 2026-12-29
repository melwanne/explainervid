import {smoothstep} from './motion.js';

/* How people move in the retro print style: each part of the body has its own weight, something happens
 * late in every scene, and people change drawing every third frame while the camera stays smooth.
 * Everything depends only on t. Times are seconds from the start of the scene, at 30 frames a second. */
const FPS=30,frameOf=t=>Math.floor(t*FPS+.01);

/** Follows any g(t) like a weight on a spring: it lags, passes the mark and settles.
 * hz is how quick it is, calm (0-1) how soon it stops swinging. */
export function spring(hz,calm) {
  const w=6.283*hz,d=w*Math.sqrt(1-calm*calm),k=Array.from({length:66},(_,i)=>{const u=(i+.5)/60;return Math.exp(-calm*w*u)*Math.sin(d*u);}),sum=k.reduce((a,b)=>a+b);
  return (g,t)=>k.reduce((a,v,i)=>a+v*g(t-(i+.5)/60),0)/sum;
}
const HEAD=spring(3.1,.46),CHEST=spring(2.1,.42),ARM=spring(2.6,.62),CLOTH=spring(1.05,.3);
const bump=(a,b,c,t)=>smoothstep(a,b,t)*(1-smoothstep(b,c,t));

/** The late moment in each mood. rise is how far the move is undone, hold how much of the second blow
 * stays, strain the tremble. face(u,v) adds to the face while resisting (u) and giving way (v). */
const BEATS={
  pained:{rise:.75,hold:.65,strain:1,face:(u,v)=>({lid:.3*u-.5*v,open:.42*v,smile:-.3*v,worry:.2*v,brow:-.5*u})},
  serious:{rise:.12,hold:0,strain:0,face:u=>({lid:-.2*u,brow:-.35*u})},
  gentle:{rise:.15,hold:0,strain:0,face:u=>({smile:.25*u,brow:.2*u})},
  shocked:{rise:.2,hold:0,strain:.35,face:(u,v)=>({lid:.12*u,open:.12*v})},
};

/** The drawing on show at time t: a new one every third frame, every second one just before a blow, then a short freeze on it. */
export function holdDrawing(t,hit=null) {
  const f=frameOf(t);if(hit===null) return Math.max(0,f-f%3)/FPS;
  const h=Math.round(hit*FPS),n=h-f;
  if(n<=0) return (n>-5?h:h+5+Math.floor((f-h-5)/3)*3)/FPS;
  const step=n<=10?2:3;return Math.max(0,h-Math.ceil(n/step)*step)/FPS;
}

/** One person's movement in one scene. gesture(t) is the plain 0-1 move. busy is for hands that touch the
 * body or hold something, which mustn't drift apart from it. hit is the moment of an impact frame, or null. */
export function createActing({gesture,length,mood='serious',busy=false,hit=null,late=0}) {
  const beat=BEATS[mood],from=(hit??length*.5+.6)-.6+late,rise=busy?Math.min(.1,beat.rise):beat.rise;
  const push=t=>bump(from,from+.34,from+.62,t),slam=t=>smoothstep(from+.42,from+.62,t)*(1-(1-beat.hold)*smoothstep(from+.75,from+1.25,t));
  // Pull back a little, move, then resist and give way
  const plain=t=>{const v=gesture(Math.max(0,t)).value,next=gesture(Math.max(0,t+.17)).value;return v-.5*Math.max(0,next-v);};
  const whole=t=>plain(t)-rise*push(t)*gesture(Math.max(0,t)).value+(busy?0:.22*beat.strain*slam(t));
  const head=t=>HEAD(whole,t+.2),chest=t=>CHEST(whole,t+.14);
  return {hit,at(t) {
    const u=push(t),v=slam(t),h=head(t),b=chest(t),drag=CLOTH(whole,t+.04)-b,speed=(head(t+.03)-head(t-.03))/.06,{strain}=beat;
    const tremble=strain*(u*1.1+v*.9)*smoothstep(.2,.9,t)*(busy?.4:1);
    return {head:h,chest:b,arm:ARM(plain,t+.12),eyes:gesture(t+.14).value,resist:u,face:{lid:0,open:0,smile:0,worry:0,brow:0,...beat.face(u,v)},
      breath:Math.sin(t*(strain?5.9:3.4))*(strain?1:.5),gasp:strain,drag,
      tilt:tremble*(.011*Math.sin(t*47)+.007*Math.sin(t*61))+(busy?0:.055*(b-h)),x:tremble*3.4*Math.sin(t*53),
      shrug:(30*u-20*v)*(strain||.25)*(busy?.3:1),gust:Math.max(-1.2,Math.min(1.2,.34*speed+1.6*drag))};
  },jolt:t=>hit===null||t<hit?0:1.5*Math.exp(-7*(t-hit))};
}

/** The surge runs on one clock over two scenes: the blow at 1.76 s, eyes from 2.5, the rise from 3.43, the cut
 * at 3.6 and the sword at the top at 3.967. The first scene ends exactly on the cut, whatever its length: only the
 * way in and the strain give or take time. Returns {at(sceneTime), when(clockTime)}. */
export const SURGE={eyes:2.5,wake:2.78,coil:3.13,rise:3.43,cut:3.6,top:119/30};
export function surgeClock(length) {
  const extra=length-SURGE.cut,k=Math.max(.15,(1.95+extra)/1.95),keys=extra>=0
    ?[[0,0],[1.2,1.2],[1.45+.4*extra,1.45],[2+.4*extra,2],[2.5+extra,2.5],[length,SURGE.cut]]
    :[[0,0],[1.45*k,1.45],[1.45*k+.55,2],[1.95*k+.55,2.5],[1.95*k+1.65,SURGE.cut]];
  const fit=length/keys.at(-1)[0],run=(from,to)=>v=>{let i=keys.findLastIndex(q=>q[from]*(from?1:fit)<=v+1e-9);i=Math.max(0,Math.min(keys.length-2,i));const a=keys[i],b=keys[i+1],s=n=>n?1:fit;return a[to]*s(to)+(b[to]-a[to])*s(to)*(v-a[from]*s(from))/((b[from]-a[from])*s(from));};
  return {at:run(0,1),when:run(1,0)};
}

/** Which of the two impact frames shows at time t: 0, 1 or null. */
export const impactStep=(t,hit)=>{const n=hit===null?-1:frameOf(t)-Math.round(hit*FPS);return n===0||n===1?n:null;};
const rnd=n=>{const x=Math.sin(n)*43758.5453;return x-Math.floor(x);};
/** Turns the finished picture into pure ink: first black and cream reversed (n 0), then the right way round (n 1).
 * One short gets one of these, on its biggest blow. Repeated flashes can harm some viewers. */
export function drawImpactFrame({ctx:c},n) {
  const {width:W,height:H}=c.canvas,all=(mode,col)=>{c.globalCompositeOperation=mode;c.fillStyle=col;c.fillRect(0,0,W,H);};
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  all('saturation','#808080');c.globalCompositeOperation='overlay';for(let i=0;i<5;i++) c.drawImage(c.canvas,0,0);
  if(!n) all('difference','#ffffff');
  c.globalCompositeOperation='source-over';c.fillStyle=n?'#0d090e':'#ffffff';
  // Force lines from the edges, stopping short of the face
  const R=Math.hypot(W,H);
  for(let i=0;i<54;i++){
    const v=k=>rnd((i+1)*k+n*3),a=(i+v(12.9))/54*6.283,w=.008+.03*v(78.2),q=.3+.16*v(37.7),x=W*.5,y=H*.47;
    c.beginPath();c.moveTo(x+Math.cos(a)*Math.min(W*1.4,H)*q*(W>H?1.5:.78),y+Math.sin(a)*H*q);c.lineTo(x+Math.cos(a-w)*R,y+Math.sin(a-w)*R);c.lineTo(x+Math.cos(a+w)*R,y+Math.sin(a+w)*R);c.fill();
  }
  all('multiply','#f6ead0');c.restore();
}
