import {clamp,lerp,smoothstep,withAlpha} from './motion.js';
import {drawGPenStroke} from './taisho-rig.js';

const INK='#120e10';

/** Smooth tapered outline around a centre line. Returns the closed path and both edges. */
export function tube(points,radii,{capStart=false}={}) {
  const n=points.length-1, steps=n*10, mid=[];
  for(let i=0;i<=steps;i++){
    const f=Math.min(i/10,n-1e-9), j=Math.floor(f), u=f-j;
    const p=k=>points[clamp(k,0,n)], a=p(j-1),b=p(j),c=p(j+1),d=p(j+2);
    // Catmull-Rom keeps joints round instead of kinked.
    const at=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u**3);
    mid.push([at(0),at(1),lerp(radii[j],radii[j+1],smoothstep(0,1,u))]);
  }
  const left=[],right=[];
  mid.forEach(([x,y,r],i)=>{
    const a=mid[Math.max(0,i-1)],b=mid[Math.min(steps,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;
    left.push([x+nx*r,y+ny*r]);right.push([x-nx*r,y-ny*r]);
  });
  const path=new Path2D(), cap=([x,y,r],from)=>{
    const a=Math.atan2(from[1]-y,from[0]-x);
    for(let i=1;i<24;i++) path.lineTo(x+r*Math.cos(a-Math.PI*i/24),y+r*Math.sin(a-Math.PI*i/24));
  };
  path.moveTo(...left[0]);left.slice(1).forEach(p=>path.lineTo(...p));
  cap(mid[steps],left[steps]);
  [...right].reverse().forEach(p=>path.lineTo(...p));
  if(capStart) cap(mid[0],right[0]);
  path.closePath();
  return {path,left,right};
}

const DIGITS=[ // base x, base y, angle, segment lengths, radii
  [2.6,-3.2,-.86,[6.4,3.9,2.9],[2.7,2.1,1.75,1.25]],
  [9.6,-5.9,-.13,[7.2,4.1,3],[2.05,1.85,1.6,1.2]],
  [10,-2,-.03,[8.2,4.6,3.3],[2.1,1.9,1.65,1.25]],
  [9.8,1.9,.07,[7.5,4.2,3.1],[2.05,1.8,1.55,1.18]],
  [9,5.4,.19,[6.2,3.2,2.4],[1.8,1.55,1.35,1.02]],
];

/** Open palm toward the viewer, joined to its fingers without base outlines.
 * Origin is the wrist, fingers run along `angle`. side 1 puts the thumb
 * anticlockwise of the fingers, -1 mirrors it. curl is 0-1 or five values, thumb first. */
export function drawPalm(ctx,{x,y,scale=12,angle=-Math.PI/2,side=1,curl=0,skin='#d9a77f',ink=INK}) {
  const palm=new Path2D('M-5 -4.3 C-1 -5.6 5 -8.6 11.4 -7.9 Q13.4 -1 11 7.2 C7 8.6 0 6.6 -5 4.3Z');
  const digits=DIGITS.map(([bx,by,ang,lens,radii],i)=>{
    const k=clamp(Array.isArray(curl)?curl[i]??0:curl), points=[[bx,by]];
    lens.forEach((len,j)=>{
      // Folding toward the viewer shortens a finger more than it bends it sideways.
      const a=ang+k*(i?.1:.34)*(j+.5), d=len*Math.cos(k*(.35+.45*j)*1.15), [px,py]=points[j];
      points.push([px+d*Math.cos(a),py+d*Math.sin(a)]);
    });
    return {points,radii,path:tube(points,radii).path};
  });
  ctx.save();
  ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale*side);
  ctx.lineJoin='round';ctx.lineCap='round';
  const tone=ctx.createLinearGradient(2,-9,9,10);
  tone.addColorStop(0,'rgba(120,58,34,0)');tone.addColorStop(.5,'rgba(120,58,34,.06)');tone.addColorStop(1,'rgba(96,42,30,.42)');
  const flesh=path=>{ctx.fillStyle=skin;ctx.fill(path);ctx.fillStyle=tone;ctx.fill(path);};
  ctx.strokeStyle=ink;ctx.lineWidth=.95;ctx.stroke(palm);
  for(const i of [4,3,2,1,0]){ctx.strokeStyle=ink;ctx.lineWidth=.95;ctx.stroke(digits[i].path);flesh(digits[i].path);}
  flesh(palm); // covers the outline where each digit enters the palm

  ctx.strokeStyle='rgba(74,34,24,.5)';ctx.lineWidth=.26;
  const crease=(a,b,r,u)=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*r,ny=(b[0]-a[0])/l*r;
    const cx=lerp(a[0],b[0],u),cy=lerp(a[1],b[1],u);
    ctx.beginPath();ctx.moveTo(cx+nx,cy+ny);ctx.quadraticCurveTo(cx+(b[0]-a[0])/l*.5,cy+(b[1]-a[1])/l*.5,cx-nx,cy-ny);ctx.stroke();
  };
  digits.forEach(({points,radii},i)=>{
    if(i) crease(points[0],points[1],radii[0]*.62,.56);
    crease(points[1],points[2],radii[1]*.6,0);
    crease(points[2],points[3],radii[2]*.55,0);
  });
  ctx.lineWidth=.34;
  for(const d of ['M9.6 -5.4 C4.6 -4.6 2.4 -1.6 -.6 1.4','M9.2 -4.6 C6.4 -2.4 5.4 1 5.2 4.6','M10 5.4 C8.2 1.8 9 -1 10.4 -2.8']) ctx.stroke(new Path2D(d));
  ctx.restore();
}

function layout({shoulder,elbow,wrist,width=80}) {
  for(const p of [shoulder,elbow,wrist]) if(!Number.isFinite(p?.x) || !Number.isFinite(p?.y)) throw new RangeError('Arm joints need finite x and y');
  if(!(width>0)) throw new RangeError('Arm width must be positive');
  const S=[shoulder.x,shoulder.y],E=[elbow.x,elbow.y],W=[wrist.x,wrist.y];
  const along=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
  return {S,E,W,along,w:width,
    upper:tube([S,along(S,E,.5),E],[width,width*.96,width*.66],{capStart:true}),
    // Fullest above the elbow, then tapering to it, so the bend reads as a joint.
    fore:tube([along(W,E,.05),along(W,E,.45),along(W,E,.8),E],[width*.66,width*.84,width*.92,width*.92])};
}

/** Contact shadow and upper sleeve. Paint straight onto the body, outside any rim
 * pass: the shoulder has no outline, so it reads as one garment with the coat.
 * blend fades the shoulder in over a shaded coat; it needs a hex sleeve colour. */
export function drawCoatArmBack(ctx,{sleeve='#3b4b34',ink=INK,line=8,shadow=.34,blend=false,...arm}) {
  const {S,E,upper,fore,w}=layout(arm);
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  const both=new Path2D();both.addPath(upper.path);both.addPath(fore.path);
  const cast=ctx.createLinearGradient(...S,...E);
  cast.addColorStop(.25,'rgba(12,8,14,0)');cast.addColorStop(.7,`rgba(12,8,14,${clamp(shadow)})`);
  ctx.save();ctx.translate(-w*.2,w*.24);ctx.fillStyle=cast;ctx.fill(both);ctx.restore();

  const base=ctx.createLinearGradient(...S,...E);
  if(blend){base.addColorStop(0,withAlpha(sleeve,0));base.addColorStop(.4,sleeve);}
  ctx.fillStyle=blend?base:sleeve;ctx.fill(upper.path);
  const fall=ctx.createLinearGradient(...S,...E);
  fall.addColorStop(.2,'rgba(10,8,14,0)');fall.addColorStop(1,'rgba(10,8,14,.45)');
  ctx.fillStyle=fall;ctx.fill(upper.path);
  // Outlines grow from nothing below the shoulder, like a pressed pen line.
  for(const side of [upper.left,upper.right]) {
    const from=Math.round(side.length*.3);
    for(let i=from;i<side.length-1;i++) {
      ctx.beginPath();ctx.moveTo(...side[i]);ctx.lineTo(...side[i+1]);
      ctx.strokeStyle=ink;ctx.lineWidth=line*clamp((i-from+1)/7);ctx.stroke();
    }
  }
  ctx.restore();
}

/** Hand, forearm and cuff. Opaque, so it can go through a rim-light pass.
 * `light` is the angle toward the light in radians from screen right. */
export function drawCoatArmFront(ctx,{sleeve='#3b4b34',cuff='#c0a57c',ink=INK,line=8,light=-.7,hand={},...arm}) {
  const {E,W,along,fore,w}=layout(arm);
  const axis=Math.atan2(W[1]-E[1],W[0]-E[0]), size=hand.scale??w*.15;
  const ux=Math.cos(axis),uy=Math.sin(axis),nx=-uy,ny=ux;
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  // The hand sits inside the cuff, so it goes down before the forearm.
  drawPalm(ctx,{angle:axis,ink,...hand,scale:size,x:W[0]+ux*size*2,y:W[1]+uy*size*2});

  ctx.strokeStyle=ink;ctx.lineWidth=line*2;ctx.stroke(fore.path);
  ctx.fillStyle=sleeve;ctx.fill(fore.path);
  // Shade across the sleeve, lit from whichever side faces the light.
  const m=along(W,E,.5),lit=Math.cos(light)*nx+Math.sin(light)*ny<0?-1:1;
  const round=ctx.createLinearGradient(m[0]+nx*w*lit,m[1]+ny*w*lit,m[0]-nx*w*lit,m[1]-ny*w*lit);
  round.addColorStop(0,'rgba(236,206,140,.2)');round.addColorStop(.4,'rgba(236,206,140,.02)');round.addColorStop(1,'rgba(10,8,14,.5)');
  ctx.fillStyle=round;ctx.fill(fore.path);

  ctx.save();ctx.clip(fore.path);
  // Cloth gathers where the elbow bends, then relaxes toward the cuff.
  const at=(u,v)=>{const p=along(E,W,u);return [p[0]+nx*v*w,p[1]+ny*v*w];};
  for(const [a,b,c,size] of [
    [[.1,-1],[.13,-.3],[.05,.3],.07],[[.24,-1],[.27,-.3],[.17,.12],.06],[[.38,-1],[.4,-.5],[.33,-.2],.04],
    [[.2,1],[.24,.6],[.36,.4],.055],[[.5,.95],[.55,.6],[.68,.45],.035],
  ]) {
    const points=[];
    for(let i=0;i<=14;i++){const u=i/14,v=1-u;points.push(at(v*v*a[0]+2*v*u*b[0]+u*u*c[0],v*v*a[1]+2*v*u*b[1]+u*u*c[1]));}
    drawGPenStroke(ctx,points,Math.max(1.5,w*size),'rgba(14,10,14,.7)',true);
  }
  ctx.restore();

  // Turned-back cuff: a short curved band just wider than the sleeve end.
  const band=new Path2D(), r=w*.76, d=w*.42, bow=w*.16;
  const q=(u,v)=>[W[0]+ux*u+nx*v,W[1]+uy*u+ny*v];
  band.moveTo(...q(w*.1,-r));band.quadraticCurveTo(...q(w*.1-bow,0),...q(w*.1,r));
  band.lineTo(...q(-d,r*1.06));band.quadraticCurveTo(...q(-d-bow,0),...q(-d,-r*1.06));band.closePath();
  ctx.fillStyle=cuff;ctx.fill(band);ctx.fillStyle=round;ctx.fill(band);
  ctx.strokeStyle=ink;ctx.lineWidth=line;ctx.stroke(band);
  ctx.restore();
}

/** Coat sleeve from shoulder to cuff with an attached open hand. Joints are {x,y}
 * in the caller's space; `width` is the sleeve's half thickness. Match `sleeve` to
 * the coat. With a rim pass, call drawCoatArmBack and drawCoatArmFront separately. */
export function drawCoatArm(ctx,options) {
  drawCoatArmBack(ctx,options);
  drawCoatArmFront(ctx,options);
}
