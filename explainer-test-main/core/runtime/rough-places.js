/* The places of the "rough brush" style, drawn from scratch by hand. A place is painted in the space of a 1080 by 1920
 * sheet with the ground people stand on at y 1290. V is the part being looked at, {x0,x1,y0,y1}: 0-1080 by 0-1920 for a
 * tall picture, wider and shorter for a wide one. go is how far the walker has come, so near things pass faster than far ones. */
import {INK,noise,slip,closed,tools,wiped,branch,bough,supple,rnd,mix,clamp} from './rough-brush.js';
export const GROUND=1290;
export const soft=q=>supple(supple(q)),wrap=(v,x0,x1)=>{const n=x1-x0;return x0+((v-x0)%n+n)%n;};
export const oval=(x,y,rx,ry,k,n=9,rag=1)=>{const q=[];for(let i=0;i<n;i++){const e=i/n*6.283;q.push([x+Math.cos(e)*rx*(1+.12*rag*noise(i*1.3,k)),y+Math.sin(e)*ry*(1+.14*rag*noise(i*1.3,k+3))]);}return closed(soft([...q,q[0]]));};

/** One line of land across the whole view, filled down to the bottom. Returns {d, at(x)}. */
export function land(T,V,{y,k,amp,freq=.004,dx=0,col,edge=0,dry=.7,tilt=0,stain=.8}) {
  const at=x=>y+tilt*(x-540)+amp*noise((x+dx)*freq+40,k)+amp*.3*noise((x+dx)*freq*4.2+40,k+1),q=[];for(let x=V.x0-80;x<=V.x1+80;x+=70) q.push([x,at(x)]);
  const p=soft(q),d=closed([...p,[V.x1+90,V.y1+80],[V.x0-90,V.y1+80]]);T.fill(d,col);if(stain) T.inside(d,()=>T.stain(V.x0-90,y-amp*1.4,V.x1-V.x0+180,V.y1-y+200,stain));if(edge) T.ink(q,edge,INK,{dry});
  return {d,at};
}
/** Loose strokes and stones over ground that is passing by. */
export function litter(T,V,G,{go,n,dark,pale,stones=0,stone='#7b7263',tilt=0,k=0}) {
  const {fill,ink,inside}=T,a=V.x0-140,b=V.x1+140,m=Math.round(n*(b-a)/1360);
  inside(G.d,()=>{
    for(let i=0;i<m;i++){const x=wrap(rnd(i+k)*(b-a)-go,a,b),v=rnd(i+k+50)**1.3,y=G.at(x)+16+560*v,l=(24+80*rnd(i+3))*(1+v);ink([[x,y],[x+l*.5,y+tilt*l*.5-4*rnd(i)],[x+l,y+tilt*l+5*noise(i,1)]],(1.8+2.6*rnd(i+7))*(1+v),i%3?dark:pale,{dry:.9});}
    for(let i=0;i<stones;i++){const x=wrap(rnd(i+90+k)*(b-a)-go,a,b),v=rnd(i+60+k),y=G.at(x)+24+460*v,r=(6+15*rnd(i+2))*(1+v),q=[];for(let j=0;j<6;j++) q.push([x+Math.cos(j*1.05+.4)*r*(1+.4*noise(j,i)),y+Math.sin(j*1.05+.4)*r*.66*(1+.4*noise(j,i+2))]);fill(closed(q),stone);ink([...q.slice(3),q[0],q[1]],2.6);}
  });
}
/** Grass or reeds along the bottom edge, in clumps and blown flat. */
export function verge(T,V,{t,go,n,high,dark,pale,lean=1,stiff=0,k=0}) {
  const a=V.x0-160,b=V.x1+160,m=Math.round(n*(b-a)/1400);if(V.x1-V.x0>V.y1-V.y0) high*=.5; // a wide picture has less room under their feet
  for(let i=0;i<m;i++){const clump=Math.floor(i/11),x=wrap(rnd(clump+20+k)*(b-a)+140*(rnd(i+k)-.5)*(1+rnd(clump))-go,a,b),y=V.y1+30,l=high*(.35+.65*rnd(i+5))*(.55+.65*rnd(clump+3)),w=l*(.3+.45*rnd(i+8))*lean+(12-9*stiff)*Math.sin(t*4.2+x*.012),snap=stiff&&rnd(i+9)>.72;
    T.ink(snap?[[x,y],[x+w*.2,y-l*.72],[x+w*.8,y-l*.68],[x+w*1.3,y-l*.45]]:[[x,y],[x+w*.2,y-l*.6],[x+w*.62,y-l*.92],[x+w,y-l*(stiff?1.05:.98)+w*.14]],2.6+3.2*rnd(i+1),i%4?dark:pale,{dry:.2});}
}
/** Clouds dragged across with an almost dry brush. */
export function clouds(T,V,{t,n,y0,y1,cols,k=0,size=1}) {
  const a=V.x0-700,b=V.x1+700;for(let i=0;i<n;i++){const x=wrap(rnd(i+k)*(b-a)+t*(7+6*rnd(i+2)),a,b),y=mix(y0,y1,rnd(i+k+9)),l=(260+420*rnd(i+4))*size;for(let j=0;j<5;j++){const s=l*(.35+.65*rnd(i*5+j)),X=x+l*.5*(rnd(i*7+j)-.5),Y=y+(j-2)*13*size+6*noise(j,i),h=18*noise(i+j*.7,k);T.ink([[X-s*.5,Y+h],[X-s*.2,Y-h*.4],[X+s*.16,Y-h*.7],[X+s*.5,Y+h*.3]],(7+13*rnd(i*3+j))*size,cols[(i+j)%cols.length],{dry:.55,k:j});}}
}

export const ROUGH_PLACES={
  /** Hobbiton as the light goes: the Hill with its round windows, an old tree over the road. */
  village:{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line,stain}=T;
      wiped(c,'dusk',[[0,'#21273e'],[.15,'#343e56'],[.33,'#808886'],[.5,'#cec4a8'],[.62,'#d8be96'],[.74,'#be6848'],[.84,'#96463a'],[1,'#785040']],{x:V.x0,y:V.y0,W:V.x1-V.x0,H:V.y1-V.y0},(x,y)=>y/1400-.05*(x/540-1));
      clouds(T,V,{t,n:7,y0:330,y1:760,cols:['#4a546ab0','#6f7a80a0','#e3d2ac90'],k:3});
      land(T,V,{y:1012,k:2,amp:46,dx:go*.03,col:'#8f6a62',stain:.5});land(T,V,{y:1078,k:6,amp:32,dx:go*.06,col:'#6d5a5c',edge:2.4,stain:.5});
      const x=300-go*.1,hill=[[260,1300],[400,1190],[520,1040],[640,968],[760,990],[900,930],[1060,960],[1240,1070],[1420,1200],[1500,1320]].map(([a,b])=>[a+x,b]),d=closed([...soft(hill),[1500+x,1500],[260+x,1500]]);fill(d,'#4d5348');
      inside(d,()=>{stain(200+x,880,1400,700,.9);for(let i=0;i<80;i++){const a=300+x+1200*rnd(i),b=980+320*rnd(i+9);ink([[a,b],[a+4,b-10],[a+10+5*rnd(i),b-14]],2.2,'#22281f');}});ink(hill,4.6);
      const lamp=.85+.15*noise(t*2,4);
      for(const [a,b,r] of [[586,1118,24],[812,1112,23],[904,1100,18],[1096,1140,17]]){const p=oval(a+x,b,r,r,a);line(p,6,INK);fill(p,'#e8b54a');c.save();c.globalAlpha=.3*lamp;fill(oval(a+x,b,r*1.7,r*1.7,a+1),'#f3c766');c.restore();for(const v of [[[-.1,-1],[0,0],[.05,1]],[[-1,.1],[0,0],[1,-.06]]]) ink(v.map(([m,n])=>[a+x+m*r,b+n*r]),1.8,'#5a3a1c',{dry:0});}
      {const p=oval(700+x,1124,38,40,3);line(p,8,INK);fill(p,'#4f7a45');for(const o of [-14,2,17]) ink([[700+x+o,1092],[702+x+o,1124],[700+x+o,1156]],1.8,'#24391f',{dry:0});fill(oval(712+x,1124,4,4,2),'#e8b54a');}
      ink([[640+x,962],[650+x,930],[640+x,905],[664+x,880]],4,'#6b6a6c',{dry:.2});{const q=closed([[626,972],[628,928],[654,930],[654,968]].map(([a,b])=>slip(a+x,b,1,3)));line(q,5,INK);fill(q,'#7d5140');}
      for(let i=0;i<30;i++){const a=560+i*21+x+3*noise(i,4),b=1206-i*.5+5*noise(i,7);ink([[a,b],[a+3*noise(i,2),b-16],[a+4*noise(i,3),b-30]],3.4,INK,{dry:0});}ink([[554+x,1190],[760+x,1184],[960+x,1172],[1170+x,1176]],2.8);
      land(T,V,{y:1226,k:9,amp:20,dx:go*.4,col:'#3f463c',edge:3.4});
      // The old tree leans in, all to one side
      c.save();c.translate(wrap(-go*.55-60,-420,1700),-270);{const q=soft([[-70,1720,92],[-40,1420,66],[-54,1180,60],[14,960,56],[-6,790,47],[70,640,40],[120,560,30]]),b=bough(q.map(([X,Y,w],i)=>[X+9*noise(i*.35,1),Y,w*(1+.16*noise(i*.45,2))]));branch(T,96,600,-.75,420,27,3.7,4,t);branch(T,60,660,-1.35,330,17,5.1,3,t);line(b,9,INK);fill(b,'#332c2a');inside(b,()=>{stain(-200,500,500,1250);for(let i=0;i<30;i++){const y=600+1050*rnd(i),X=mix(20,-60,(y-600)/1000)+90*(rnd(i+5)-.5);ink([[X,y],[X+14*noise(i,2),y+38],[X-10+22*noise(i,3),y+70+60*rnd(i+8)]],3.6,'#1f1b1c',{dry:1});}});branch(T,10,830,-.35,230,15,8.2,3,t);}c.restore();
      const road=land(T,V,{y:GROUND-26,k:12,amp:9,dx:go,col:'#a08a6a',edge:3,dry:1});litter(T,V,road,{go,n:90,dark:'#5f4f3b',pale:'#c3ad88',stones:16});
    },
    front(c,t,V,go) {const T=tools(c),{ink,fill}=T;verge(T,V,{t,go:go*1.5,n:230,high:230,dark:'#23291f',pale:'#59613f'});
      for(let i=0;i<14;i++){const v=170+190*rnd(i),a=V.x0-160,b=V.x1+160,x=wrap(rnd(i+30)*(b-a)+t*v-go*.6,a,b),y=mix(V.y0+200,V.y1-420,rnd(i+12))+60*Math.sin(t*(1.3+rnd(i))+i),e=t*(2+3*rnd(i+3))+i,s=11+15*rnd(i+6),f=.35+.65*Math.abs(Math.sin(e*.8)),P=(u,w)=>[x+(u*Math.cos(e)-w*f*Math.sin(e))*s,y+(u*Math.sin(e)+w*f*Math.cos(e))*s];fill(closed(supple([P(-1,0),P(-.2,-.62),P(.5,-.4),P(1.2,.1),P(.3,.5),P(-.4,.44),P(-1,0)])),['#a4452f','#c08a3c','#5c3b2a'][i%3]);ink([P(-1.5,-.1),P(0,.05),P(1.1,.1)],1.8);}},
  },
  /** The wild, west of the mountains: bare hills, a ruined watchtower and standing stones in the wind. */
  'rocky hills':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line,stain}=T;
      wiped(c,'wild',[[0,'#3d4a56'],[.2,'#5f6f78'],[.42,'#93a09c'],[.62,'#cfccb4'],[.8,'#d9c39a'],[1,'#a9906e']],{x:V.x0,y:V.y0,W:V.x1-V.x0,H:V.y1-V.y0},(x,y)=>y/1300+.04*(x/540-1),1.3);
      clouds(T,V,{t:t*2.4,n:12,y0:120,y1:700,cols:['#46535ec0','#6b7a80a8','#dcd8c098','#525f69b0'],k:11,size:1.35});
      // Far mountains, only their shoulders showing
      {const q=[],k=go*.02;for(let i=-6;i<=18;i++) q.push([i*110-k,1010-150*Math.abs(noise(i*.77+30,5))-(i%2?70:0)*rnd(i+9)]);fill(closed([...supple(q),[1980,1400],[-660,1400]]),'#7d8a8c');for(let i=1;i<q.length-1;i++) if(q[i][1]<q[i-1][1]) ink([q[i],[q[i][0]+18+20*rnd(i),q[i][1]+60],[q[i][0]+10+50*rnd(i),q[i][1]+130]],3,'#4d5a60',{dry:.9});}
      // The hill apart from the others, and what is left of its tower
      {const x=250-go*.07,q=[[-40,1220],[130,1130],[260,960],[360,842],[430,800],[590,790],[660,824],[760,960],[900,1100],[1100,1210]].map(([a,b])=>[a+x,b]),d=closed([...soft(q),[1100+x,1400],[-40+x,1400]]);
        for(const [a,h,w] of [[424,64,26],[478,30,30],[528,92,24],[584,44,34],[634,18,26]]){const p=closed([[a-w*.8,840],[a-w*.72,800-h*.6],[a-w*.66,800-h*.9],[a-w*.2,800-h],[a+w*.2,800-h*.93],[a+w*.36,800-h*.72],[a+w*.8,800-h*.64],[a+w*.9,840]].map(([m,n])=>[m+x,n]));line(p,5,INK);fill(p,'#8c8a7e');}
        fill(d,'#6b705f');inside(d,()=>{stain(-60+x,780,1300,700);for(let i=0;i<70;i++){const u=rnd(i),v=rnd(i+5),a=mix(510,-20+1100*v,u)+x,b=mix(820,1230,u),e=(v-.46)*1.6;ink([[a,b],[a+e*26,b+30],[a+e*50+10*noise(i,1),b+58+40*rnd(i+2)]],2+3.4*rnd(i+4),i%4?'#363a31':'#98987c',{dry:.8});}});ink(q,5,INK,{dry:.4});}
      land(T,V,{y:1176,k:15,amp:44,dx:go*.25,col:'#5d6350',edge:4});
      // Standing stones, none of them straight
      for(let i=0;i<5;i++){const a=V.x0-260,b=V.x1+260,x=wrap([130,820,1010,-240,1330][i]-go*.5,a,b),h=[210,130,270,180,230][i],l=[-.16,.1,.07,-.05,.2][i],w=h*.26,q=[[-w,70],[-w*1.05,-h*.5],[-w*.7,-h*.92],[-w*.1,-h*1.02],[w*.6,-h*.86],[w*.92,-h*.4],[w*1.1,70]].map(([m,n],j)=>[x+m+l*-n+7*noise(j,i),1246+n]),d=closed([...supple(q.slice(0,1)),...soft(q)]);line(d,7,INK);fill(d,'#827f74');inside(d,()=>{stain(x-400,900,800,500);for(let j=0;j<9;j++){const X=x+w*1.5*(rnd(j+i*7)-.5)+l*h*.5,Y=1246-h*rnd(j+3);ink([[X,Y],[X+8*noise(j,i),Y+24],[X-6+14*noise(j,3),Y+50]],3,j%3?'#3b3935':'#aaa694',{dry:.8});}});}
      const G=land(T,V,{y:GROUND-24,k:21,amp:15,dx:go,col:'#7c775a',edge:4.4,dry:.6});litter(T,V,G,{go,n:120,dark:'#474632',pale:'#a9a27a',stones:30,stone:'#8a857a',k:7});
    },
    front(c,t,V,go) {const T=tools(c);verge(T,V,{t,go:go*1.5,n:170,high:190,dark:'#33342a',pale:'#8b8456',lean:1.7,k:5});},
  },
  /** The Dead Marshes: pools, dead reeds, and lights that should be left alone. */
  'dead marshes':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,stain}=T;
      wiped(c,'marsh',[[0,'#343a32'],[.24,'#5c6048'],[.55,'#989468'],[.76,'#a7a272'],[.9,'#7e8664'],[1,'#42584c']],{x:V.x0,y:V.y0,W:V.x1-V.x0,H:V.y1-V.y0},(x,y)=>y/1050+.05*noise(x*.004+90,3),1.5);
      clouds(T,V,{t,n:8,y0:200,y1:780,cols:['#3e4438a0','#6b6d5090','#b3ad7c70'],k:21,size:1.5});
      land(T,V,{y:930,k:3,amp:26,dx:go*.03,col:'#6f7758',edge:2.6,dry:1,stain:.5});land(T,V,{y:980,k:5,amp:16,dx:go*.07,col:'#4b5846',edge:2.6,dry:1,stain:.5});
      const reeds=(y,n,s,p,k)=>{const a=V.x0-60,b=V.x1+60;for(let i=0;i<n*(b-a)/1100;i++){const x=wrap((Math.floor(i/6)*173.3+150*rnd(i+k))-go*p,a,b),Y=y+16*rnd(i+4),h=s*(40+130*rnd(i+8)*rnd(i+2)),e=(rnd(i+6)-.35)*46*s+5*Math.sin(t*1.5+i);ink([[x,Y],[x+e*.2,Y-h*.6],[x+e,Y-h]],2.6*s,i%3?'#2b332a':'#5d6245',{dry:.3});}};
      reeds(1016,70,1,.1,1);
      const water=closed([[V.x0-20,1008],[V.x1+20,1004],[V.x1+20,1330],[V.x0-20,1330]]);fill(water,'#33524c');for(let x=V.x0-60;x<V.x1+60;x+=150) ink([[x,1007+4*noise(x,2)],[x+70,1003+5*noise(x,3)],[x+170,1008+4*noise(x+150,2)]],7,'#2f3a2e',{dry:.6});inside(water,()=>{stain(V.x0-20,1000,V.x1-V.x0+60,330);const a=V.x0-300,b=V.x1+40;for(let i=0;i<40;i++){const v=rnd(i),x=wrap(rnd(i+3)*(b-a)-go*mix(.12,.6,v)+14*Math.sin(t*.8+i),a,b),y=1016+260*v,l=(40+190*rnd(i+5))*mix(.5,1.2,v);ink([[x,y],[x+l*.3,y-3],[x+l*.7,y+3*noise(i,2)],[x+l,y+2]],1.6+1.6*v,i%3?'#8fa58b':'#13211f',{dry:1});}});
      for(let i=0;i<9;i++){const v=rnd(i+2),a=V.x0-120,b=V.x1+120;candle(T,t,wrap(rnd(i+31)*(b-a)-go*mix(.12,.6,v),a,b)+8*Math.sin(t*.9+i),1050+180*v+5*Math.sin(t*1.3+i),mix(22,52,v),i);}
      reeds(1236,60,1.5,.65,40);
      const G=land(T,V,{y:GROUND-28,k:23,amp:17,freq:.007,dx:go,col:'#3a4232',edge:5,dry:.4});litter(T,V,G,{go,n:80,dark:'#1e241b',pale:'#6c6e4a',stones:4,stone:'#4c5244',k:3});
      inside(G.d,()=>{const a=V.x0-360,b=V.x1+360;for(let i=0;i<5;i++){const x=wrap([90,620,1160,-300,1480][i]-go,a,b),y=[1500,1660,1470,1700,1600][i],w=[170,230,150,200,190][i],p=oval(x,y,w,w*.2,i+4,15,3.4);T.line(p,9,'#2a3126');fill(p,'#2b4742');for(let j=0;j<4;j++) ink([[x-w*.6+30*j,y-w*.12+j*w*.07],[x+20*j-w*.1,y-w*.13+j*w*.07],[x+w*.3+14*j,y-w*.1+j*w*.07]],1.8,'#8fa58b',{dry:1});for(let j=0;j<16;j++){const e=3.4+2.9*rnd(j+i*17)+(j%3?0:2.6),X=x+Math.cos(e)*w*.98,Y=y+Math.sin(e)*w*.2,l=26+66*rnd(j+i*5),b=(rnd(j+3)-.4)*40+4*Math.sin(t*1.6+j);ink([[X,Y+6],[X+b*.2,Y-l*.6],[X+b,Y-l]],3,j%3?'#1c2219':'#6f7048',{dry:.2});}}});
    },
    front(c,t,V,go) {verge(tools(c),V,{t,go:go*1.5,n:70,high:300,dark:'#0f1715',pale:'#4e5a3c',lean:.7,stiff:1,k:9});},
  },
  /** The plain below Mount Doom, with ash coming down. */
  'mount doom':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,stain}=T,glow=.75+.18*Math.sin(t*2.3)+.12*noise(t*3,2),X=790-go*.03;
      wiped(c,'doom',[[0,'#c44a28'],[.12,'#9e3626'],[.28,'#682c28'],[.5,'#462a2c'],[.72,'#6a5044'],[.88,'#543e3a'],[1,'#241c20']],{x:V.x0,y:V.y0,W:V.x1-V.x0,H:V.y1-V.y0},(x,y)=>clamp(Math.hypot((x-790)*.85,(y-560)*.9)/1350+.05*noise(x*.004+y*.003+90,2)),1.4);
      for(let k=0;k<3;k++) for(let i=0;i<14;i++){const u=i/14,x=X-u*(1180+k*160)+30*noise(i+t*.5,k),y=470-k*78+80*noise(i*.8+t*.35,k+3)-70*u,r=(70+95*u)*(1+.3*noise(i*1.4,k+6)),q=[];for(let j=0;j<11;j++){const e=j/11*6.283;q.push([x+Math.cos(e)*r*(1.25+.2*noise(j*1.1+t*.5,i+k)),y+Math.sin(e)*r*(.72+.2*noise(j*1.3+t*.5,i+k+4))]);}fill(closed(soft([...q,q[0]])),['#3b2a30','#2c2228','#231c22'][k]);if(i%2) ink(q.slice(6,11),3.4,k?'#6d3a34':'#a44a34',{dry:.8,k});}
      {const x=-go*.02+10,q=[[118,1130],[126,1020],[112,1004],[130,940],[126,860],[138,820],[134,760],[146,710],[150,770],[160,810],[156,860],[172,944],[164,1000],[182,1020],[186,1130]].map(([a,b])=>slip(a+x,b,1,3));fill(closed(q),'#2a2026');for(let i=0;i<20;i++) ink([[124+x+50*rnd(i),840+270*rnd(i+3)],[126+x+50*rnd(i),860+270*rnd(i+3)],[125+x+50*rnd(i),876+270*rnd(i+3)]],2,'#5a3a38');const e=oval(147+x,775,5,9*glow,2);c.save();c.shadowColor='#ff7a30';c.shadowBlur=26;fill(e,'#ffb04a');c.restore();}
      const cone=[[-560,1290],[-330,1200],[-200,1080],[-90,900],[-20,760],[4,690],[40,700],[86,684],[130,770],[220,900],[330,1080],[470,1200],[700,1290]].map(([a,b],i)=>[a+X-20,b+8*noise(i,3)]),d=closed([...soft(cone),[700+X,1500],[-580+X,1500]]);fill(d,'#3a3034');
      inside(d,()=>{stain(X-620,660,1360,800);for(let i=0;i<150;i++){const u=rnd(i)**.7,v=rnd(i+7),x=mix(X+20,X-560+1220*v,u),y=mix(700,1290,u),e=Math.atan2(590,(v-.46)*1220),l=24+80*rnd(i+4);ink([[x,y],[x+Math.cos(e)*l*.5+7*noise(i,1),y+Math.sin(e)*l*.5],[x+Math.cos(e)*l+12*noise(i,2),y+Math.sin(e)*l]],2+4*rnd(i+9),i%4?'#1a161a':'#6d5752',{dry:.8});}
        for(const [q,w] of [[[[24,694],[10,770],[42,830],[22,910],[70,980],[56,1070]],11],[[[22,910],[-24,960],[-14,1030],[-54,1090]],7],[[[-8,700],[-24,760],[-14,800]],6],[[[70,980],[112,1040],[104,1100],[142,1170]],6]]){const p=q.map(([a,b])=>[a+X,b]);c.save();c.shadowColor='#ff5a20';c.shadowBlur=30*glow;ink(p,w*1.5,'#a8321c',{dry:0});c.restore();ink(p,w*(.7+.3*glow),'#f08a32',{dry:.1});ink(p,w*.4,'#ffd777',{dry:.5});}});
      ink(cone,6,INK,{dry:.4});{const g=c.createRadialGradient(X+24,690,0,X+24,690,300);g.addColorStop(0,`rgba(255,150,60,${.55*glow})`);g.addColorStop(1,'rgba(255,110,40,0)');c.fillStyle=g;c.fillRect(X-290,380,630,620);}
      land(T,V,{y:1188,k:31,amp:40,freq:.006,dx:go*.3,col:'#4a3536',edge:4});
      const G=land(T,V,{y:GROUND-26,k:27,amp:16,freq:.006,dx:go,col:'#574644',edge:6,dry:.4});litter(T,V,G,{go,n:130,dark:'#241c1f',pale:'#8d6f62',stones:26,stone:'#3b3134',k:13});
    },
    front(c,t,V,go) {
      const T=tools(c),{fill,ink}=T,a=V.x0-120,b=V.x1+120;
      for(let i=0;i<9;i++){const x=wrap(rnd(i+70)*(b-a+400)-go*1.5,a-200,b+200),h=22+80*rnd(i+3)**1.6,l=h*(1.6+2*rnd(i+8)),q=[[x-l,V.y1+30],[x-l*.7,V.y1-h*.5],[x-l*(.1+.3*rnd(i)),V.y1-h],[x+l*.2,V.y1-h*.8],[x+l*.44,V.y1-h*(.3+.3*rnd(i+5))],[x+l,V.y1+30]];fill(closed(supple(q)),'#1d171b');ink(q,4,'#5a4440',{dry:1});}
      for(let i=0;i<110*(b-a)/1300;i++){const x=wrap(rnd(i)*(b-a)-t*(60+110*rnd(i+2))-go,a,b),y=wrap(V.y0+rnd(i+5)*2000+t*(50+90*rnd(i+3)),V.y0-40,V.y1+40)+20*Math.sin(t*1.7+i),r=2+5*rnd(i+8)**2,q=[];for(let j=0;j<5;j++) q.push([x+Math.cos(j*1.26+i)*r*(1+.5*noise(j,i)),y+Math.sin(j*1.26+i)*r*.7]);fill(closed(q),i%11===0?'#f2933c':i%3?'#b7a69a':'#6e605b');}
    },
  },
};
/** A corpse-light: a small cold flame with nothing under it. */
function candle({c,fill,line},t,x,y,s,i) {
  const f=t*6+i*2.1,h=s*(1+.22*Math.sin(f)+.14*noise(t*5+i,3)),l=s*.28*Math.sin(f*.7),q=closed(supple([[x,y+s*.1],[x-s*.27,y-h*.22],[x-s*.12+l*.4,y-h*.62],[x+l,y-h*1.12],[x+s*.2+l*.3,y-h*.5],[x+s*.25,y-h*.16],[x,y+s*.1]])),g=c.createRadialGradient(x,y-s*.4,0,x,y-s*.4,s*2.6);
  g.addColorStop(0,'rgba(226,236,190,.42)');g.addColorStop(1,'rgba(200,220,170,0)');c.fillStyle=g;c.fillRect(x-s*3,y-s*3.2,s*6,s*6);line(q,3,'#3c4c33');fill(q,'#eef0c4');fill(closed(supple([[x,y],[x-s*.12,y-h*.2],[x+l*.4,y-h*.62],[x+s*.11,y-h*.16],[x,y]])),'#a9c98a');
}
