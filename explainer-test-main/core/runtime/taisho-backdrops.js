import {drawBastion} from './taisho-bastion.js';
import {drawHarbor} from './taisho-harbor.js';
import {drawMarchSkyline} from '../environments/march.js';
import {drawIronGate} from '../environments/iron-gate.js';

/** Sky, low sun and ground for skylines that bring none of their own. */
function dusk(c,W,H,ground,{top,mid,low,sun,earth}) {
  const sky=c.createLinearGradient(0,0,0,ground);
  sky.addColorStop(0,top);sky.addColorStop(.62,mid);sky.addColorStop(1,low);
  c.fillStyle=sky;c.fillRect(0,0,W,ground);
  const x=W*.62,y=ground*.55,r=Math.min(W,H)*.62,g=c.createRadialGradient(x,y,8,x,y,r);
  g.addColorStop(0,sun);g.addColorStop(1,sun.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(0,0,W,ground);
  const floor=c.createLinearGradient(0,ground,0,H);
  floor.addColorStop(0,earth);floor.addColorStop(1,'#120d18');
  c.fillStyle=floor;c.fillRect(0,ground-2,W,H-ground+2);
}
const near=(W,H)=>Math.min(W,H)/1080;

/** Named backgrounds that share one call: (c,{W,H,t,ground}). They fill W by H from
 * the origin with the light on the right; mirror the context for light on the left. */
export const BACKDROPS={
  fortress:(c,{W,H,t,ground})=>drawBastion(c,{W,H,floor:ground,t,pan:22*t,seed:19}),
  // drawHarbor puts the quay 12% of the safe height above its bottom edge.
  harbor:(c,{W,H,t,ground})=>drawHarbor(c,{W,H,safe:{x:0,y:0,w:W,h:H*.9,top:0,bottom:ground+H*.108,left:0,right:W}},t),
  village:(c,{W,H,t,ground})=>{
    dusk(c,W,H,ground,{top:'#1d1a35',mid:'#8c4a45',low:'#f0a45c',sun:'#ffe0a0d0',earth:'#3a2a2c'});
    drawMarchSkyline(c,{x:W/2,y:ground,scale:near(W,H)*1.05,pan:-9*t*near(W,H),village:true,t});
  },
  'dark tower':(c,{W,H,t,ground})=>{
    dusk(c,W,H,ground,{top:'#120c1c',mid:'#5b1f2a',low:'#d0592f',sun:'#ff9a4ac0',earth:'#23161f'});
    drawMarchSkyline(c,{x:W*.29,y:ground,scale:near(W,H)*1.35,pan:-6*t*near(W,H),t});
  },
  'black gate':(c,{W,H,t,ground})=>{
    dusk(c,W,H,ground,{top:'#10131f',mid:'#3f3a44',low:'#b5754a',sun:'#f2c58a90',earth:'#241d24'});
    drawIronGate(c,{x:W/2,y:ground,scale:near(W,H)*1.2});
  },
};

/** Draw one background by name; see BACKDROPS for the names and options. */
export function drawBackdrop(c,name,options) {
  if(!Object.hasOwn(BACKDROPS,name)) throw new RangeError(`Unknown background: ${name}`);
  BACKDROPS[name](c,options);
}
