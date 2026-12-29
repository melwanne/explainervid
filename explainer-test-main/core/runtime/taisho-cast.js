import {clamp, lerp, smoothstep} from './motion.js';

export function createCast(entries) {
  return Object.freeze(Object.fromEntries(Object.entries(entries).map(([id,spec]) => {
    if (!spec.role?.trim() || !spec.purpose?.trim()) throw new TypeError(`Missing role or purpose: ${id}`);
    const tunic = spec.tunic ?? spec.outfitCol ?? '#384859';
    return [id,Object.freeze({...spec,id,tunic,outfitCol:spec.outfitCol ?? tunic,
      skin:spec.skin ?? '#e6bd95', hair:spec.hair ?? '#342221', hairStyle:spec.hairStyle ?? 'parted',
      anatomy:Object.freeze({browDepth:0.4, ...spec.anatomy})})];
  })));
}

// Both wrists meet before ownership changes. The object follows the actual
// reachable joint, not the desired target. Keep contact within both reaches.
export function handoff(p, from, contact, to) {
  const travel = (a,b,u) => ({x:lerp(a.x,b.x,u), y:lerp(a.y,b.y,u)});
  const approach = smoothstep(0,0.4,p), retreat = smoothstep(0.6,1,p);
  const close = smoothstep(0.4,0.5,p), release = smoothstep(0.5,0.6,p);
  return {
    giver:travel(from,contact,approach-retreat), receiver:travel(to,contact,approach-retreat),
    giverGrip:1-release, receiverGrip:close, owner:p<0.5?'giver':'receiver',
    anchor:(a,b) => travel(a,b,smoothstep(0.45,0.55,p)),
  };
}

// Wrist plus four points per digit. Curl can be a scalar or thumb-to-little array.
export function handJoints(curl = 0, spread = 1) {
  const digits = [0,1,2,3,4].map(i => {
    const k = clamp(Array.isArray(curl) ? curl[i] ?? 0 : curl);
    const points = [i ? [12-Math.abs(i-2)*0.8,(i-2.5)*4.35] : [4,-5]];
    const length = [11,13,15,13.6,10][i];
    for (let j=0;j<3;j++) {
      const a = i ? (i-2.5)*0.135*spread : -1.05+j*0.37+0.65*k;
      const d = length*[0.44,0.33,0.23][j]*Math.cos(k*(j+0.38)*1.18);
      const [x,y]=points[j];
      points.push([x+d*Math.cos(a),y+d*Math.sin(a)+(i?0:2*k)]);
    }
    return points;
  });
  return {wrist:[0,0],digits};
}

export function drawJointedHand(c,x,y,angle,side,curl,skin,ink) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(1,side);
  const {digits}=handJoints(curl);
  const palm=new Path2D('M-3 -5 Q4 -10 13 -8 L14 8 Q6 11 -3 5Z');
  c.fillStyle=skin; c.strokeStyle=ink; c.lineWidth=1.2; c.fill(palm); c.stroke(palm);
  c.lineJoin='round'; c.lineCap='round';
  for(const i of [4,3,2,1,0]) {
    const pts=digits[i];
    for(const outline of [true,false]) {
      c.strokeStyle=outline?ink:skin;
      for(let j=1;j<=3;j++) {
        c.lineWidth=(i===0?5:4.2)-j*0.45+(outline?1:0);
        c.beginPath(); c.moveTo(...pts[j-1]); c.lineTo(...pts[j]); c.stroke();
      }
    }
    c.strokeStyle='rgba(22,15,22,.55)'; c.lineWidth=0.5;
    for(const [u,v] of pts.slice(1,3)) {
      c.beginPath();c.moveTo(u,v-1);c.quadraticCurveTo(u-0.7,v,u,v+1);c.stroke();
    }
  }
  c.restore();
}