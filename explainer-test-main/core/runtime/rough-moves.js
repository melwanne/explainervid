/* Moves worth keeping from finished shorts: a face-first crash, and an opening cut into quick shots. No drawing in here, only
 * where things are at each moment. */
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=v=>{v=clamp(v);return v*v*(3-2*v);};
/** A big body falling face first. u is the moment in the scene, 0-1, and L the scene's length in seconds. The head gathers speed
 * from `from` until it hits at `face`; the body swings over it and slams flat at `land`. tall is head to feet as drawn.
 * Draw with at(c,x,y,s,()=>figure with pose {lean,nod},{a,flip:-1}); put dust and a sound on hit and on fell. */
export function crash(u,L,{face=.3,land=.4,from=[450,250],to=[400,1124],tall=760}={}) {
  const hit=u>=face,fell=u>=land,f=clamp(u/face),m=Math.pow(clamp((u-face)/(land-face)),1.8),q=(u-land)*L,
    lean=mix(.3,-.08,m),a=mix(mix(-2,-2.3,ease(f)),-1.62,m)+(fell?.05*Math.exp(-q*7)*Math.sin(q*16):0),ae=a-lean*.55,
    hx=mix(from[0],to[0],f),hy=mix(from[1],to[1],Math.pow(f,1.9))+(hit?-20*Math.sin(Math.PI*clamp((u-face)*L/.16)):0)+(fell?-26*Math.sin(Math.PI*clamp(q/.22)):0);
  return {x:hx-tall*Math.sin(ae),y:hy+tall*Math.cos(ae),a,lean,nod:mix(.12,-.3,m),head:[hx,hy],hit,fell,over:m,
    settle:fell?ease(q/.45):0,shake:hit&&!fell?12*Math.exp(-(u-face)*30):u>land?24*Math.exp(-(u-land)*16):0};
}
/** One scene in quick shots: cuts(c,p,[[.34,grab],[.62,eyes],[1,lift]]). Each is drawn until its share of the scene is over, as
 * fn(c,p,k), k 0-1 through that shot. */
export function cuts(c,p,list) {
  const u=clamp(p.t/p.length);let start=0;
  for(const [i,[end,fn]] of list.entries()) {if(u<end||i===list.length-1) return fn(c,p,clamp((u-start)/(end-start)));start=end;}
}
