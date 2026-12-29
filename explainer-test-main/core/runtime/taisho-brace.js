import {createCueTrack, smoothstep} from './motion.js';

// A shield block in local actor coordinates. The wrist drives the shield, not
// the reverse. Forward weight peaks at impact; cloth settles after the body.
const beat = createCueTrack([
  {t:-1.2, weight:0,     reach:0,    roll:0},
  {t:-.64, weight:-.13,  reach:.08,  roll:-.06},
  {t:-.31, weight:-.46,  reach:.32,  roll:-.19},
  {t:0,    weight:.78,   reach:1,    roll:.07},
  {t:.14,  weight:-.63,  reach:.55,  roll:-.29},
  {t:.45,  weight:.26,   reach:.87,  roll:.09},
  {t:.82,  weight:.1,    reach:.73,  roll:-.04},
  {t:1.65, weight:0,     reach:0,    roll:0},
]);

/** Compile once; spread sample(t) into drawActor. x,y are the planted stance
 * centre and floor. The local right hand always holds the shield. */
export function createBrace({impact, x=0, y=0, scale=1, facing=1, tempo=1, wind=.45}) {
  if (![impact,x,y,scale,tempo,wind].every(Number.isFinite) || scale<=0 || tempo<=0 || ![1,-1].includes(facing)) {
    throw new RangeError('Expected finite brace settings, positive scale and tempo, facing ±1');
  }
  const time = t => (t-impact)*tempo;
  const dynamics = {wind, gusts:[impact], drive:t=>beat(time(t)).weight};
  const point = (dx,dy) => ({x:x+facing*scale*dx,y:y+scale*dy});
  return t => {
    const u=time(t), {weight,reach,roll}=beat(u);
    const lead=smoothstep(-1.6,-1.39,u)-smoothstep(.85,1.65,u);
    const head=smoothstep(-1.38,-.78,u)-smoothstep(1.04,1.9,u);
    const tight=smoothstep(-.67,-.08,u)-smoothstep(.38,1.35,u);
    const curl=[.81,.92,1,.94,.88].map((max,i)=>.34+(max-.34)*(
      smoothstep(-.67+.044*i,-.29+.044*i,u)-smoothstep(.69+.03*i,1.46+.03*i,u)));
    return {t,x,y,scale,facing,weight,dynamics,roll,turn:-.11+.4*head,
      torsoLean:.135*weight,headTilt:roll*.37-.064*head,gazeX:-.36+1.22*lead,gazeY:-.22*lead,
      acting:{blinks:[impact+.054/tempo],brow:.82*head,squint:.42*tight},
      grips:{left:.32+.45*tight,right:curl},
      targets:{leftFoot:point(-40,0),rightFoot:point(40,0),
        leftHand:point(-58-29*weight,-223-26*reach),rightHand:point(75+64*reach,-218-91*reach)}};
  };
}