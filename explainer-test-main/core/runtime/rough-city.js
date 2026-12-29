/* The white city, in the "rough brush" style: seven walls, one above the other, round a spur of rock, with the White Tower on top. */
import {INK,noise,closed,tools,rnd,mix} from './rough-brush.js';
import {glow} from './rough-sites.js';
/** A sheet of fire along a wall or roof, torn into streams of uneven height that lean with the wind. It runs from x0 to x1 with its foot
 * on foot(x); hide that foot behind something. grow(x) 0-1 sets how far it has caught there. */
export function blaze(T,x0,x1,foot,{t=0,h=200,seed=1,lean=.3,grow=()=>1,cols=['#a8321c','#e0651f','#f6b23a','#fde9a0']}={}) {
  const k=Math.floor(t*10+.01),v=[x0];for(let i=0;v.at(-1)<x1-h*.1;i++) v.push(Math.min(x1,v.at(-1)+h*(.26+.5*rnd(i+seed))));
  cols.forEach((col,l)=>{const p=[[v[0],foot(v[0])+20]],m=[1,.78,.54,.3][l];
    for(let i=0;i<v.length-1;i++){const r=n=>rnd(i*2.3+seed+n),W=v[i+1]-v[i],a=v[i]+(l?W*.3*r(l+11):0),b=v[i+1]-(l?W*.34*r(l+21):0),X=(a+b)/2,g=Math.max(0,Math.min(1,grow(X)))*Math.min(1,.35+2*Math.min(X-x0,x1-X)/h),tall=r(5)>.66,big=tall?1.15+.75*r(6):.24+.34*r(7),H=h*m*g*(l?.6+.55*r(l+31):1)*(big+.14*noise(k*.7+i*2,seed)),low=n=>foot(v[n])-h*.26*m*g*(n&&n<v.length-1?.3+1.1*rnd(n+seed+9):0),bend=(tall?.34:.1)+.3*noise(k*.4+i*1.7,seed+3),tx=X+H*(lean*.7+bend*.5),ty=foot(X)-H,sway=s=>-H*.13*bend*3*Math.sin(Math.PI*1.7*s);
      for(let j=0;j<=8;j++){const s=j/8;p.push([mix(a,tx,.3*s+.7*s*s)+sway(s),mix(low(i),ty,s)]);}for(let j=1;j<=8;j++){const s=1-j/8;p.push([mix(b,tx,.5*s+.5*s**1.5)+sway(s),mix(low(i+1),ty,s**1.1)]);}
      if(!l&&tall&&g>.5) for(const n of [0,1]){const z=h*(.07-.025*n),y=ty-h*(.1+.17*n+.08*rnd(k+i+n)),x=tx+h*(.06+.07*n);T.fill(closed([[x-z,y+z*1.4],[x-z*.5,y-z*.6],[x+z*1.3,y-z*2.6],[x+z*.8,y+z*.5],[x-z,y+z*1.4]]),cols[n]);}}
    p.push([x1,foot(x1)+20]);T.fill(closed(p),col);});
}
/** The city seen from the plain. x is its middle, y its foot; about 1500 wide and 1500 high before s. night 0-1 darkens it, fire 0-1 sets it
 * alight from the top right down, lit colours the edge that faces the fire. */
export function whiteCity(c,T,x,y,{s=1,t=0,fire=0,night=.5,seed=1,lit='#ffb45c'}={}) {
  const {fill,line,ink,inside}=T,tone=(a,b)=>{const p=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(mix(v,B[i],night)).toString(16).padStart(2,'0')).join('');},WALL=tone('#e9e4d6','#aab0ba'),SHADE=tone('#b9b2a4','#66707f'),JOINT=tone('#8f8a80','#4b5565'),ROOF=tone('#8a8f98','#3b4452');
  c.save();c.translate(x,y);c.scale(s,s);const tier=i=>({w:[770,652,600,470,404,276,196][i],y:[0,-186,-330,-516,-640,-806,-934][i],h:[142,104,140,88,122,90,98][i],dx:[0,46,-22,58,-8,52,18][i]+10*noise(i*1.7,seed)});
  // One mass of rock behind it all, so nothing shows through between the walls
  {const l=[],r=[];for(let i=0;i<7;i++){const {w,y:Y,h,dx}=tier(i);l.push([dx-w+18,Y+40],[dx-w+26,Y-h+34]);r.unshift([dx+w-24,Y-h+34],[dx+w-16,Y+40]);}const q=closed([...l,...r]);fill(q,tone('#8d877c','#3f4754'));inside(q,()=>T.stain(-900,-1200,1800,1300,1));}
  // The tower behind the top wall
  const top=tier(6),tx=top.dx+10,ty=top.y-top.h,spire=closed([[tx-46,ty+20],[tx-38,ty-190],[tx-54,ty-200],[tx-50,ty-236],[tx-30,ty-240],[tx-9,ty-392],[tx+9,ty-392],[tx+31,ty-240],[tx+52,ty-234],[tx+54,ty-200],[tx+38,ty-190],[tx+46,ty+20]]);line(spire,9,INK);fill(spire,WALL);inside(spire,()=>{T.stain(tx-200,ty-500,600,700,.6);fill(closed([[tx-60,ty-400],[tx-6,ty-400],[tx-10,ty+40],[tx-60,ty+40]]),SHADE);});for(const v of [-150,-90,-40]) {ink([[tx+8,ty+v],[tx+9,ty+v+13],[tx+8,ty+v+26]],8,INK,{dry:0});}
  ink([[tx,ty-392],[tx+1,ty-430],[tx,ty-462]],5,INK,{dry:0});{const f=7*Math.sin(t*6),z=closed([[tx+2,ty-460],[tx+44,ty-452+f],[tx+82,ty-440-f],[tx+44,ty-430+f],[tx+2,ty-428]]);line(z,4,INK);fill(z,tone('#dcd8ce','#8d95a2'));}
  for(let i=6;i>=0;i--){const {w,y:Y,h,dx}=tier(i),L=dx-w,R=dx+w*(.98+.04*rnd(i)),bow=26-2*i,n=Math.round(w/52),edge=u=>Y-h+bow*(1-(2*u-1)**2);
    // The fire stands behind this wall, and its houses, so its foot is hidden and it never reaches past the ends
    if(fire>0){const q=u=>Math.max(0,Math.min(1,fire*2.1-(6-i)*.13-(1-u)*.5)),lo=[.05,.12,.3,.5,.7].find(u=>q(u)>.04);if(lo!==undefined){const x0=mix(L,R,lo),x1=mix(L,R,.95),g=q(.8);glow(c,mix(x0,x1,.6),edge(.6)-90,Math.min(w*.75,250)*g,'#ff8a30',.75*g);blaze(T,x0,x1,X=>edge((X-L)/(R-L))+12,{t,h:(280-12*i)*(.35+.65*g),seed:seed+i*7,grow:X=>q((X-L)/(R-L))});}}
    // Houses and small towers behind this wall
    for(let j=0;j<n*1.3;j++){const u=.05+.9*rnd(j*3.1+i*11+seed),X=mix(L,R,u),b=20+22*rnd(j+i*7),H=24+52*rnd(j*2+i*5),B=edge(u)+14,z=closed([[X-b,B],[X-b,B-H],[X-b*.1,B-H-22-14*rnd(j)],[X+b,B-H+3],[X+b,B]]);line(z,6,INK);const hot=fire>0&&fire*2.1-(6-i)*.13-(1-u)*.5>.35;fill(z,hot?(j%3?'#5b4a4a':'#3f3338'):j%3?WALL:SHADE);fill(closed([[X-b-4,B-H+2],[X-b*.1,B-H-24-14*rnd(j)],[X+b+4,B-H+4]]),hot?'#2a2328':ROOF);if(j%2) ink([[X,B-H*.7],[X+1,B-H*.5],[X,B-H*.32]],6,fire>.3&&rnd(j+i)<fire?'#ffb347':INK,{dry:0});}
    const rim=[];for(let j=0;j<=n;j++){const u=j/n,X=mix(L,R,u),E=edge(u)+3*noise(j,i);rim.push([X,E+(j%2?0:13)]);if(j<n) rim.push([mix(L,R,(j+.92)/n),E+(j%2?1:14)]);}
    const wall=closed([...rim,[R+14,Y+44],[L-14,Y+44]]);line(wall,10,INK);fill(wall,WALL);
    inside(wall,()=>{T.stain(L-40,Y-h-60,2*w+100,h+140,.75);fill(closed([[L-20,Y-h-30],[mix(L,R,.3),Y-h-30],[mix(L,R,.22),Y+60],[L-20,Y+60]]),SHADE);for(let r=0;r<3;r++) ink([[L,Y-h+34+r*30],[dx,Y-h+34+bow+r*30],[R,Y-h+32+r*30]],3.4,JOINT,{dry:.75,k:r});for(let j=0;j<n*2;j++){const u=rnd(j+i*9+seed),X=mix(L,R,u),V=edge(u)+26+rnd(j+4)*(h-34);ink([[X,V],[X+1,V+9],[X,V+18]],3,JOINT,{dry:.3,k:j});}ink([[L,Y+20],[dx,Y+36],[R,Y+18]],22,SHADE,{dry:.4});});
    ink([[L+w*.7,edge(.36)+4],[dx+w*.4,edge(.7)+4],[R-8,edge(1)+4]],5,fire>.2?lit:'#fbf7ea',{dry:.4});
    // A gate in each wall, never two in line, as in the book
    const gx=i?mix(L,R,i%2?.7:.4):dx+20,gw=i?20:52,gh=i?50:112,G=closed([[gx-gw,Y+30],[gx-gw,Y+30-gh*.7],[gx-gw*.4,Y+30-gh],[gx+gw*.45,Y+29-gh],[gx+gw,Y+30-gh*.68],[gx+gw,Y+30]]);line(G,7,INK);fill(G,'#1f2028');
  }
  c.restore();
}
/** A dark tower from its foot at y up to its horns at top, about 420 wide at the cut and wide below. part 'low' or 'high' draws only what lies under or over a
 * torn break at height cut, so the high part can be turned and dropped. */
export function darkTower(c,T,x,y,top,{cut=0,part='all',lit='#c2542c',col='#2a252d',seed=1,s=1}={}) {
  const {fill,line,ink,inside}=T,H=y-top,X=(u,v)=>[x+u*s*(1+.5*Math.max(0,(v-.6)/.4)**2),top+H*v],jag=[...Array(13)].map((_,i)=>[x+(-420+i*70)*s,cut+(i%2?34:-30)*s*(.6+.8*rnd(i+seed))]);c.save();
  if(part!=='all') c.clip(new Path2D(closed(part==='low'?[...jag,[x+3000,y+3000],[x-3000,y+3000]]:[...jag,[x+3000,top-900],[x-3000,top-900]])));
  const d=closed([X(-190,1),X(-150,.8),X(-168,.78),X(-140,.6),X(-132,.4),X(-150,.385),X(-124,.24),X(-170,.215),X(-186,.12),X(-150,0),X(-138,.1),X(-104,.13),X(-92,.05),X(-70,-.03),X(-58,.08),X(-30,.115),X(-12,.02),X(8,-.055),X(24,.03),X(38,.11),X(66,.09),X(82,-.02),X(98,.06),X(110,.125),X(142,.09),X(160,.01),X(184,.13),X(168,.22),X(126,.25),X(150,.39),X(134,.405),X(142,.6),X(172,.77),X(154,.8),X(196,1)]);
  line(d,12*s,'#0d0b0e');fill(d,col);inside(d,()=>{T.stain(x-500*s,top-200,1000*s,H+300,1);fill(closed([X(40,-.1),X(400,-.1),X(400,1.1),X(70,1.1)]),'#17131bb0');for(let i=0;i<22;i++){const v=.14+.86*rnd(i+seed),u=-120+240*rnd(i+4);ink([X(u,v),X(u+14*noise(i,1),v+.05),X(u+6,v+.1)],(4+7*rnd(i))*s,i%3?'#0d0b0e':'#4b4350',{dry:.5,k:i});}for(const v of [.215,.39,.6,.785]) ink([X(-190,v),X(0,v+.012),X(190,v)],15*s,'#0d0b0e',{dry:.1});
    for(let i=0;i<13;i++){const v=[.17,.29,.33,.46,.51,.56,.66,.71,.75,.85,.9,.31,.48][i],u=-80+160*rnd(i*3+seed),w=closed([X(u-9,v+.02),X(u-10,v),X(u,v-.014),X(u+10,v),X(u+9,v+.02)]);line(w,7*s,'#0d0b0e');fill(w,i%4?lit:'#ffb04a');}});
  for(const q of [[X(-140,.6),X(-132,.4),X(-124,.24)],[X(-186,.12),X(-150,0)],[X(-92,.05),X(-70,-.03)],[X(-150,.8),X(-190,1)]].map(q=>q.length>2?q:[q[0],[(q[0][0]+q[1][0])/2+4,(q[0][1]+q[1][1])/2],q[1]])) ink(q,5*s,lit,{dry:.5});
  if(part!=='all') inside(d,()=>{ink(jag,16*s,'#0d0b0e',{dry:.1});ink(jag.map(([a,b])=>[a,b+(part==='low'?14:-14)*s]),7*s,'#6d6070',{dry:.3});});c.restore();
}
