/* The other places of the "rough brush" style, drawn from scratch like the first four in rough-places.js and in the same space:
 * a 1080 by 1920 sheet with the ground at y 1290. The fortress is Minas Tirith, the harbor the Grey Havens, the dark tower
 * Barad-dur, the black gate the Morannon, the haunted mountain the Dwimorberg and the dark forest Fangorn. */
import {INK,noise,slip,closed,tools,wiped,branch,bough,supple,rnd,mix,clamp} from './rough-brush.js';
import {ROUGH_PLACES,GROUND,soft,wrap,oval,land,litter,verge,clouds} from './rough-places.js';
const box=V=>({x:V.x0,y:V.y0,W:V.x1-V.x0,H:V.y1-V.y0});
/** A rock or wall: filled, scratched downwards, then outlined. q runs along the top from left to right. */
function mass(T,q,foot,{col,dark=INK,lit,n=60,w=5,seed=1,round=true,stain=.9,dry=.4}) {
  const p=round?soft(q):supple(q),x0=q[0][0],x1=q.at(-1)[0],top=Math.min(...q.map(a=>a[1])),d=closed([...p,[x1,foot],[x0,foot]]);T.fill(d,col);
  T.inside(d,()=>{T.stain(x0-40,top-40,x1-x0+80,foot-top+80,stain);for(let i=0;i<n;i++){const x=mix(x0,x1,rnd(i+seed)),y=mix(top,foot,rnd(i+seed+4)),l=(foot-top)*(.05+.16*rnd(i+6));T.ink([[x,y],[x+9*noise(i,1),y+l*.5],[x+18*noise(i,2),y+l]],2+4*rnd(i+1),i%4?dark:lit,{dry:.8,k:i});}});T.ink(q,w,INK,{dry});return d;
}
/** Stars pricked in with the corner of a brush. */
function stars(T,V,t,n,y1,col='#e6e2c8') {for(let i=0;i<n;i++){const x=mix(V.x0,V.x1,rnd(i+3)),y=mix(V.y0,y1,rnd(i+50)**1.3),r=1.6+2.6*rnd(i+8)**3+(Math.sin(t*2.4+i*2)>.8?1:0);T.fill(oval(x,y,r,r*1.1,i,6),col);}}
/** Mist lying in long dry strokes. */
function mist(T,V,t,{y0,y1,n,cols,k=0}) {const a=V.x0-400,b=V.x1+400;for(let i=0;i<n;i++){const x=wrap(rnd(i+k)*(b-a)+t*(10+16*rnd(i+2)),a,b),y=mix(y0,y1,rnd(i+k+7)),l=280+520*rnd(i+4);T.ink([[x-l*.5,y+8],[x-l*.1,y-9*noise(i,2)],[x+l*.5,y+6]],7+20*rnd(i+5),cols[i%cols.length],{dry:.8,k:i});}}
/** A stiff banner with one device, streaming from the top of a pole. */
function banner(T,x,y,h,w,t,col,device) {const {ink,fill,line,inside}=T,z=u=>16*Math.sin(t*3.4-u*4)*u;ink([[x,y+h],[x+3,y+h*.4],[x,y-20]],7,INK,{dry:0});const q=[];for(let i=0;i<=6;i++){const u=i/6;q.push([x+w*u,y+z(u)+10*u]);}const r=[];for(let i=6;i>=0;i--){const u=i/6;r.push([x+w*u*(i===6?.86:1),y+w*.62+z(u)-6*u+(i%2?6:0)]);}const d=closed([...supple(q),...supple(r)]);line(d,7,INK);fill(d,col);inside(d,()=>{T.stain(x,y-60,w+60,w+100,.8);device?.(x+w*.45,y+w*.34+z(.45));});}

export const ROUGH_LANDS={...ROUGH_PLACES,
  /** The white city in the morning, seven walls climbing the hill below the mountain. */
  fortress:{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line}=T;
      wiped(c,'city',[[0,'#4f6a80'],[.24,'#7d94a0'],[.5,'#bcc4b8'],[.7,'#ead9ae'],[.86,'#e3b27c'],[1,'#b9906c']],box(V),(x,y)=>y/1300-.06*(x/540-1),1.2);clouds(T,V,{t,n:8,y0:150,y1:640,cols:['#6e8794a0','#f1e6c8a8','#8fa1a6a0'],k:41,size:1.2});
      const x=-go*.05,at=q=>q.map(([a,b])=>[a+x,b]);
      mass(T,at([[-900,900],[-640,700],[-420,760],[-150,520],[60,420],[220,300],[380,350],[520,520],[700,470],[960,620],[1200,560],[1500,780],[2000,860]]),1400,{col:'#76858c',dark:'#48565e',lit:'#d7ddd4',n:120,seed:5});
      for(const [a,b] of [[220,300],[60,420],[700,470],[1200,560]]) fill(closed(soft(at([[a-70,b+66],[a-20,b+8],[a+4,b+2],[a+44,b+30],[a+80,b+74],[a+30,b+54],[a,b+88],[a-30,b+50],[a-70,b+66]]))),'#e6e8dd');
      // The Tower of Ecthelion, with its banner
      {const p=closed(at([[738,800],[744,640],[740,560],[756,548],[758,470],[770,400],[782,470],[784,548],[800,562],[796,640],[804,800]]).map(([m,n])=>slip(m,n,3,3)));line(p,6,INK);fill(p,'#efe8d2');inside(p,()=>{T.stain(700+x,380,200,440,.8);for(const [a,b] of [[766,600],[774,660],[764,720]]) ink(at([[a,b],[a+1,b+12],[a,b+22]]),5,'#4a4c4c',{dry:0});});ink(at([[784,560],[790,660],[794,780]]),5,'#a7a08c');c.save();c.translate(1540+2*x,0);c.scale(-1,1);banner(T,770+x,370,40,74,t,'#22262c');c.restore();}
      // Seven circles, each narrower and set back, split by the great prow of rock
      for(let i=6;i>=0;i--){const y=1230-i*66,w=640-i*78,cx=770+i*2,l=[[cx-w,y+20],[cx-w*.92,y-34],[cx-w*.3,y-46],[cx+w*.34,y-44],[cx+w*.93,y-30],[cx+w,y+22]];
        for(let j=0;j<7-Math.floor(i/2);j++){const a=cx+w*1.7*(rnd(i*9+j)-.5),h=26+38*rnd(i+j*3),k=15+13*rnd(j+i);const p=closed(at([[a-k,y-30],[a-k,y-44-h],[a,y-64-h-16*rnd(j)],[a+k,y-46-h],[a+k,y-30]]).map(([m,n])=>slip(m,n,2,3)));line(p,4,INK);fill(p,j%3?'#d6d0ba':'#b9b7a8');ink(at([[a-3,y-52-h*.5],[a-2,y-46-h*.5],[a-3,y-38-h*.5]]),3.4,'#4a4c4c',{dry:0});}
        mass(T,at(l),y+76,{col:['#b9b39e','#d6cfb8','#c3bca6','#e0d9c3','#cdc6b0','#e8e1cc','#d9d2bc'][i],dark:'#8c897b',lit:'#f4eed9',n:16,seed:i*7,round:false,w:6.5,dry:.1});for(let j=0;j<w/28;j++){const a=cx-w*.9+j*50+6*noise(j,i);{ink(at([[a,y-40],[a+2,y-50],[a+1,y-58]]),9,'#4c4a44',{dry:0});if(j%3===0) ink(at([[a+20,y-14],[a+21,y-4],[a+20,y+8]]),6,'#5a574d',{dry:0});}}}
      {const p=closed(soft(at([[720,1300],[738,1100],[760,900],[772,782],[790,880],[806,1080],[846,1300]])));line(p,6,INK);fill(p,'#8f938c');inside(p,()=>{T.stain(600+x,760,400,560,1);for(let i=0;i<26;i++){const a=740+90*rnd(i)+x,b=830+440*rnd(i+3);ink([[a,b],[a+6,b+30],[a+2,b+70]],3.4,i%3?'#53575a':'#c9ccc0');}});}
      land(T,V,{y:1200,k:44,amp:18,dx:go*.3,col:'#9aa07a',edge:3.6});
      // The parapet we stand behind
      const G=land(T,V,{y:GROUND-24,k:46,amp:4,dx:go,col:'#c2b999',edge:5,dry:.5});inside(G.d,()=>{const a=V.x0-200,b=V.x1+200;for(let r=0;r<7;r++){const y=GROUND+8+r*r*11+r*30,h=34+r*20;ink([[a,y+4],[mix(a,b,.5),y-5],[b,y+4]],3.4,'#6f6752',{dry:.7,k:r});for(let j=0;j<16;j++){const X=wrap(a+j*(b-a)/16+(r%2)*70+20*noise(j,r)-go,a,b);ink([[X,y+4],[X-8,y+h*.5],[X-14,y+h]],3,'#6f6752',{dry:.5});}}});litter(T,V,G,{go,n:50,dark:'#7d745c',pale:'#e4dcc0',k:4});
    },
    front(c,t,V,go) {const T=tools(c),a=V.x0-300,b=V.x1+300;for(const [u,k] of [[90,1],[1130,2]]){const x=wrap(u-go*1.4,a,b),h=V.x1-V.x0>V.y1-V.y0?330:640;banner(T,x,V.y1-h,h+40,190,t+k,k%2?'#1f242b':'#3a4a5c',(X,Y)=>{T.ink([[X,Y+42],[X+2,Y+6],[X-1,Y-18]],7,'#ece6d2',{dry:0});for(let i=0;i<7;i++){const e=-1.57+(i-3)*.42,l=34+8*rnd(i),y0=Y+12-Math.abs(3-i)*-3-14;T.ink([[X,y0+6],[X+Math.cos(e)*l*.5,y0+Math.sin(e)*l*.42],[X+Math.cos(e)*l,y0+Math.sin(e)*l*.8]],3.2,'#ece6d2',{dry:0});for(let j=0;j<4;j++) T.fill(oval(X+Math.cos(e)*l*(.55+.17*j)+5*noise(j,i),y0+Math.sin(e)*l*(.48+.12*j)+6*noise(j,i+3),4.6,3.4,i+j,6),'#ece6d2');}T.ink([[X-16,Y+45],[X,Y+38],[X+17,Y+46]],4,'#ece6d2',{dry:0});});}},
  },
  /** The Grey Havens at evening: still water, a quay, a white ship waiting. */
  harbor:{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line}=T;
      wiped(c,'haven',[[0,'#53607a'],[.26,'#8a8a9a'],[.48,'#c9b3a6'],[.64,'#eed2a4'],[.76,'#f2dfb2'],[.9,'#c9a690'],[1,'#8d8088']],box(V),(x,y)=>y/1240+.05*(1-x/540),1.2);clouds(T,V,{t,n:9,y0:180,y1:760,cols:['#6f7388a0','#f6e0bca8','#a08f98a0'],k:51,size:1.3});
      const x=-go*.04,at=q=>q.map(([a,b])=>[a+x,b]),sun=oval(410+x,900,58,56,3,14,.5);c.save();c.globalAlpha=.4;fill(oval(410+x,900,96,92,5,14,.8),'#fff0c2');c.restore();fill(sun,'#fff3cf');
      mass(T,at([[-900,1040],[-560,900],[-260,820],[-60,860],[80,960],[190,1024]]),1080,{col:'#7a7888',dark:'#565668',lit:'#b9aeb0',n:40,seed:4});mass(T,at([[900,1030],[1010,930],[1180,850],[1420,800],[2000,860]]),1080,{col:'#6b6c7e',dark:'#474a5c',lit:'#b9aeb0',n:40,seed:8});
      const sea=closed([[V.x0-30,1024],[V.x1+30,1022],[V.x1+30,1420],[V.x0-30,1420]]);fill(sea,'#7f94a0');inside(sea,()=>{T.stain(V.x0-30,1010,V.x1-V.x0+60,420,1);for(let i=0;i<90;i++){const v=rnd(i+3)**1.2,X=mix(V.x0-60,V.x1+60,rnd(i))+16*Math.sin(t*.9+i),y=1032+260*v,l=(40+150*rnd(i+5))*mix(.5,1.5,v);ink([[X,y],[X+l*.5,y-4],[X+l,y+3*noise(i,2)]],1.8+3*v,i%3?'#4f6678':'#d9dccb',{dry:.8});}for(let i=0;i<26;i++){const y=1032+i*10,w=60+i*5;ink([[410+x-w*rnd(i)-10,y],[410+x+6*Math.sin(t*2+i),y-2],[410+x+w*rnd(i+4)+10,y+1]],4,'#fbe9b8',{dry:.6});}});
      // The ship: grey-white, her prow carved like a swan
      c.save();c.translate(800+x*3,1150+5*Math.sin(t*1.1));c.rotate(.012*Math.sin(t*.9));
      ink([[20,30],[16,-220],[22,-440]],9,INK,{dry:0});ink([[20,30],[16,-220],[22,-440]],5,'#8a7358',{dry:0});
      {const b=10*Math.sin(t*1.3),s=closed(soft([[28,-420],[110+b,-330],[150+b*1.5,-190],[128+b,-60],[34,-50],[52,-220],[28,-420]]));line(s,7,INK);fill(s,'#efe9d8');inside(s,()=>{T.stain(-100,-460,400,460,.8);for(const u of [.3,.55,.8]) ink([[30+30*u,-400+60*u],[60+80*u+b,-220],[40+90*u,-60]],3,'#a7a294',{dry:.6});});const r=closed(soft([[10,-400],[-70,-250],[-150,-60],[4,-52],[10,-400]]));line(r,6,INK);fill(r,'#ddd6c6');ink([[4,-300],[-50,-180],[-96,-66]],3,'#a7a294');}
      {const h=[[-210,-10],[-236,-80],[-222,-150],[-190,-176],[-160,-160],[-178,-140],[-196,-128],[-190,-80],[-160,-28],[0,-20],[170,-36],[236,-92],[220,-10],[160,50],[0,66],[-150,50],[-210,-10]],d=closed(soft(h));line(d,8,INK);fill(d,'#e9e4d6');inside(d,()=>{T.stain(-300,-200,600,300,.8);for(const y of [0,20,40]) ink([[-200,y-4],[0,y+4],[210,y-14]],3,'#918c80',{dry:.6});});ink([[-172,-150],[-150,-146],[-136,-154]],5,'#c98b3c',{dry:0});fill(oval(-196,-156,3.4,3.4,1,6),INK);for(let i=0;i<5;i++) ink([[-120+i*66,30],[-140+i*66,64],[-150+i*66,96]],3.4,'#6b5c4a',{dry:0});}
      c.restore();
      // A lamp tower on the far mole
      {const p=closed(at([[196,1060],[204,900],[196,880],[214,850],[232,882],[226,902],[238,1060]]).map(([m,n])=>slip(m,n,2,3)));line(p,5,INK);fill(p,'#a9a59e');const l=oval(214+x,884,10,12,2,8);c.save();c.shadowColor='#ffe08a';c.shadowBlur=30;fill(l,'#ffe9a8');c.restore();}
      const G=land(T,V,{y:GROUND-28,k:57,amp:3,dx:go,col:'#a39d92',edge:6,dry:.4});inside(G.d,()=>{const a=V.x0-200,b=V.x1+200;ink([[a,GROUND+14],[mix(a,b,.5),GROUND+20],[b,GROUND+13]],6,'#4c4a4a',{dry:.4});for(let r=0;r<5;r++){const y=GROUND+20+r*(54+r*18),h=60+r*26;ink([[a,y],[mix(a,b,.4),y+5],[b,y-2]],3.6,'#5d5955',{dry:.6,k:r});for(let j=0;j<12;j++){const X=wrap(a+j*(b-a)/12+(r%2)*90+24*noise(j,r)-go,a,b);ink([[X,y+2],[X-10,y+h*.5],[X-18,y+h]],3.4,'#5d5955',{dry:.4});}}});litter(T,V,G,{go,n:60,dark:'#6b6660',pale:'#d3ccbc',k:14});
      for(const u of [60,560,1040]){const X=wrap(u-go,V.x0-200,V.x1+200),p=closed(soft([[X-22,GROUND+16],[X-20,GROUND-50],[X-28,GROUND-66],[X,GROUND-80],[X+27,GROUND-64],[X+19,GROUND-50],[X+24,GROUND+16],[X-22,GROUND+16]]));line(p,6,INK);fill(p,'#6b6865');ink([[X-20,GROUND-34],[X,GROUND-26],[X+20,GROUND-36]],6,'#a98f62',{dry:.2});}
    },
    front(c,t,V) {const T=tools(c);for(let i=0;i<7;i++){const u=t*(60+30*rnd(i))+rnd(i+4)*2000,x=wrap(u,V.x0-100,V.x1+100),y=mix(V.y0+120,900,rnd(i+9))+26*Math.sin(t+i),s=18+20*rnd(i+3),f=Math.sin(t*6+i*2)*.7;T.ink([[x-s*1.6,y-s*f],[x-s*.7,y-s*.5*f-5],[x,y]],4,'#ece7da',{dry:0});T.ink([[x,y],[x+s*.7,y-s*.5*f-6],[x+s*1.6,y-s*f+3]],4,'#4a4a56',{dry:0});}},
  },
  /** Barad-dur over the plain of Gorgoroth, with the window of the Eye. */
  'dark tower':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line}=T,X=770-go*.03,glow=.8+.2*Math.sin(t*2.1)+.1*noise(t*4,3);
      wiped(c,'barad',[[0,'#b5452a'],[.14,'#7e2c26'],[.34,'#4a2328'],[.6,'#2b1d25'],[.85,'#1c161d'],[1,'#151118']],box(V),(x,y)=>clamp(Math.hypot((x-770)*.95,(y-520)*.62)/1050+.05*noise(x*.004+90,5)),1.6);clouds(T,V,{t:t*1.6,n:14,y0:80,y1:820,cols:['#1f171ec0','#5a2a2890','#2c1f27b0'],k:61,size:1.6});
      mass(T,[[-900,1100],[-600,1000],[-380,1060],[-160,940],[40,1040],[260,980],[480,1090],[700,1030],[960,1090],[1200,960],[1500,1050],[2000,980]].map(([a,b])=>[a-go*.02,b]),1300,{col:'#33262c',lit:'#6d4038',n:70,seed:3});
      // Tower on tower, buttress on buttress; no two sides alike
      const tier=(q,col,seed)=>{const p=closed(q.map(([a,b])=>slip(a+X,b,seed,5)));line(p,8,INK);fill(p,col);inside(p,()=>{T.stain(X-400,200,800,1100,1);for(let i=0;i<60;i++){const a=X-280+560*rnd(i+seed),b=260+980*rnd(i+seed+3);ink([[a,b],[a+5*noise(i,1),b+34],[a+9*noise(i,2),b+80]],3+3*rnd(i),i%5?'#0f0c10':'#6b4038',{dry:.7});}for(let i=0;i<12;i++){const a=X-200+400*rnd(i+seed+8),b=640+520*rnd(i+seed+2);ink([[a,b],[a+1,b+8],[a,b+17]],4.4,i%3?'#d8702c':'#f2b14a',{dry:0});}});};
      tier([[-330,1240],[-300,1060],[-312,1000],[-280,930],[-262,1000],[-240,960],[-214,1080],[-190,1240]],'#2a2128',1);tier([[190,1240],[206,1000],[196,900],[226,800],[250,910],[274,860],[290,1010],[330,1100],[350,1240]],'#2a2128',2);
      tier([[-240,1240],[-212,980],[-230,900],[-190,820],[-176,900],[-150,760],[-160,690],[-128,620],[-110,700],[-60,660],[60,640],[100,690],[122,560],[146,700],[138,790],[176,880],[196,780],[214,900],[206,1000],[250,1240]],'#251d24',4);
      tier([[-120,900],[-104,640],[-122,560],[-96,470],[-74,560],[-56,420],[-70,340],[-46,250],[-24,330],[-12,300],[12,296],[26,340],[50,190],[70,350],[56,430],[72,540],[100,440],[116,560],[100,640],[130,900]],'#1f181f',6);
      // The window
      {const x=X+2,y=500,g=c.createRadialGradient(x,y,0,x,y,330);g.addColorStop(0,`rgba(255,120,40,${.62*glow})`);g.addColorStop(1,'rgba(255,70,20,0)');c.fillStyle=g;c.fillRect(x-340,y-340,680,680);const e=closed(soft([[x-58,y+2],[x-24,y-27],[x+20,y-29],[x+60,y-3],[x+22,y+25],[x-24,y+26],[x-58,y+2]]));line(e,9,INK);fill(e,'#e2561e');inside(e,()=>{fill(oval(x,y-1,36,24,3),'#f8b133');fill(oval(x,y-1,16,20,5),'#ffe58c');fill(closed(soft([[x,y-26],[x-6,y-1],[x+1,y+25],[x+7,y-1],[x,y-26]])),'#120806');});for(let i=0;i<16;i++){const a=i/16*6.283+.1*Math.sin(t*2+i),r=62+34*rnd(i)*glow;ink([[x+Math.cos(a)*48,y+Math.sin(a)*24],[x+Math.cos(a)*r,y+Math.sin(a)*r*.62],[x+Math.cos(a+.2)*r*1.3,y+Math.sin(a+.2)*r*.8]],4.4,i%2?'#ff9a3c':'#c93a18',{dry:.2});}}
      land(T,V,{y:1200,k:64,amp:26,freq:.007,dx:go*.25,col:'#2f242a',edge:5});for(let i=0;i<7;i++){const a=V.x0-100,b=V.x1+100,x=wrap(rnd(i+5)*(b-a)-go*.25,a,b),y=1216+40*rnd(i);ink([[x,y],[x+60,y+8*noise(i,1)],[x+110+90*rnd(i),y+6]],6,'#c9461c',{dry:.2});ink([[x+8,y],[x+60,y+7*noise(i,1)],[x+100+80*rnd(i),y+5]],2.4,'#ffbe55',{dry:.4});}
      const G=land(T,V,{y:GROUND-26,k:66,amp:18,freq:.008,dx:go,col:'#40333a',edge:6,dry:.4});litter(T,V,G,{go,n:130,dark:'#171217',pale:'#8c5648',stones:30,stone:'#2b2228',k:23});
    },
    front(c,t,V,go) {ROUGH_PLACES['mount doom'].front(c,t,V,go);},
  },
  /** The Morannon: iron between two black hills, and the Towers of the Teeth. */
  'black gate':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line}=T,x=-go*.05,at=q=>q.map(([a,b])=>[a+x,b]);
      wiped(c,'morannon',[[0,'#38352f'],[.22,'#5d5442'],[.46,'#94805a'],[.64,'#c2a064'],[.78,'#a87848'],[1,'#5e4838']],box(V),(x0,y)=>y/1240+.05*noise(x0*.003+90,2),1.7);clouds(T,V,{t:t*1.4,n:13,y0:90,y1:760,cols:['#3d3830b8','#6b5e46a0','#cbb07a80'],k:71,size:1.5});
      mass(T,at([[-900,860],[-600,760],[-300,820],[0,700],[300,800],[640,760],[900,820],[1240,700],[1600,800],[2000,760]]),1200,{col:'#6f6250',dark:'#4a4238',lit:'#a8946c',n:70,seed:2});
      const wall=closed(at([[190,1270],[194,860],[1016,856],[1020,1270]]).map(([a,b])=>slip(a,b,1,5)));fill(wall,'#38332f');
      // The gate itself: iron leaves, bolted and barred
      inside(wall,()=>{T.stain(180+x,840,860,460,1);for(let i=0;i<9;i++){const a=226+i*94+5*noise(i,3)+x;ink([[a,880],[a+4,1060],[a-3,1270]],8,INK,{dry:.2});ink([[a+10,884],[a+13,1060],[a+8,1270]],2.6,'#8a7a5c',{dry:.8});}for(const y of [930,1040,1160]){ink([[190+x,y],[600+x,y+9*noise(y,1)],[1020+x,y-3]],17,'#1d191a',{dry:.1});ink([[190+x,y-9],[600+x,y-6+9*noise(y,1)],[1020+x,y-12]],3,'#a08a62',{dry:.8});for(let i=0;i<18;i++) fill(oval(212+i*46+x,y+3,6,6,i,6),'#7a6b50');}ink([[606+x,860],[602+x,1060],[607+x,1280]],13,INK,{dry:0});});
      for(let i=0;i<17;i++){const a=196+i*51+x,h=34+26*rnd(i);ink([[a,866],[a+3,866-h*.6],[a+1,866-h]],11,INK,{dry:0});}ink([[186+x,862],[600+x,856],[1024+x,864]],10,INK,{dry:.2});
      mass(T,at([[-900,560],[-560,420],[-320,470],[-120,520],[10,640],[90,800],[150,1010],[204,1270]]),1400,{col:'#2e2a2a',dark:'#121012',lit:'#7a6a50',n:90,seed:12});mass(T,at([[1000,1270],[1040,1000],[1080,800],[1190,640],[1360,520],[1700,440],[2000,520]]),1400,{col:'#2e2a2a',dark:'#121012',lit:'#7a6a50',n:80,seed:19});
      for(const [a,s,k] of [[136,1,1],[1050,.94,2]]){const q=[[-80,1200],[-66,900],[-86,780],[-60,770],[-70,640],[-42,560],[-30,440],[-14,540],[4,470],[20,560],[48,620],[56,760],[88,776],[70,900],[84,1200]].map(([m,n])=>slip(a+m*s+x,n,k,5)),p=closed(q);line(p,8,INK);fill(p,'#262224');inside(p,()=>{T.stain(a-200+x,420,400,800,1);for(let i=0;i<34;i++){const m=a-70+140*rnd(i)+x,n=540+640*rnd(i+3);ink([[m,n],[m+4,n+30],[m-2,n+66]],3.4,i%4?'#0f0d0f':'#80694a',{dry:.6});}for(const [m,n] of [[-14,660],[18,690],[-20,830],[14,870]]) ink([[a+m+x,n],[a+m+1+x,n+10],[a+m+x,n+22]],7,(Math.sin(t*3+m)>-.8)?'#e88a34':'#a8501f',{dry:0});});}
      land(T,V,{y:1230,k:74,amp:28,freq:.009,dx:go*.35,col:'#5c5040',edge:5});
      for(let i=0;i<6;i++){const a=V.x0-260,b=V.x1+260,X=wrap(rnd(i+3)*(b-a)-go*.6,a,b),w=80+110*rnd(i+5),h=40+60*rnd(i+8);mass(T,[[X-w,1286],[X-w*.5,1270-h*.7],[X-w*.05,1274-h],[X+w*.5,1268-h*.5],[X+w,1288]],1300,{col:'#4a4138',lit:'#a8946c',n:12,seed:i*5,w:4});}
      const G=land(T,V,{y:GROUND-24,k:77,amp:14,dx:go,col:'#776650',edge:5,dry:.5});litter(T,V,G,{go,n:130,dark:'#3b332b',pale:'#b89c6c',stones:34,stone:'#4c443c',k:33});
    },
    front(c,t,V,go) {const T=tools(c),a=V.x0-260,b=V.x1+260;for(let i=0;i<8;i++){const x=wrap(rnd(i+11)*(b-a)-go*1.5,a,b),h=70+130*rnd(i+3),l=(rnd(i+6)-.5)*70;T.ink([[x,V.y1+30],[x+l*.4,V.y1-h*.6],[x+l,V.y1-h]],11,INK,{dry:0});T.ink([[x+l*.5-26,V.y1-h*.66],[x+l*.5,V.y1-h*.7],[x+l*.5+24,V.y1-h*.62]],5,INK,{dry:0});T.ink([[x+l*.4+4,V.y1-h*.5],[x+l*.8+4,V.y1-h*.8],[x+l+2,V.y1-h]],2.4,'#8a7a5c');}mist(T,V,t*3,{y0:V.y1-240,y1:V.y1+20,n:9,cols:['#b89c6c50','#5c504060'],k:2});},
  },
  /** The black Stone of Erech on its hill at midnight, as round as a globe and half buried. */
  'stone of erech':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line}=T;
      wiped(c,'erech',[[0,'#0f1826'],[.3,'#1c2c40'],[.58,'#35506a'],[.8,'#5f8088'],[1,'#8fa79c']],box(V),(x,y)=>y/1300+.05*noise(x*.003+90,1),1.3);stars(T,V,t,110,860);clouds(T,V,{t,n:7,y0:260,y1:800,cols:['#24364ab0','#48657890'],k:81,size:1.4});
      mass(T,[[-900,1000],[-500,860],[-260,900],[0,780],[240,870],[470,960],[760,900],[1100,1000],[1500,880],[2000,960]].map(([a,b])=>[a-go*.02,b]),1300,{col:'#263a48',dark:'#172430',lit:'#5d7c86',n:70,seed:6});
      // The Dead, far off: a grey crowd of spears that is not quite there
      for(let i=0;i<70;i++){const a=V.x0-60,b=V.x1+60,x=wrap(rnd(i)*(b-a)-go*.12,a,b),y=1096+50*rnd(i+4),h=54+26*rnd(i+7),z=4*Math.sin(t*.9+i),col=i%3?'#8fb0a870':'#c4dccc78';ink([[x+z,y+30],[x+z,y],[x+z+2,y-h*.4]],9,col,{dry:.4,k:i});ink([[x+z+9,y+20],[x+z+10,y-h*.5],[x+z+12,y-h*1.3]],2.4,col,{dry:.1});fill(oval(x+z+1,y-h*.56,6.4,7.6,i,7),col);}
      mist(T,V,t,{y0:1080,y1:1190,n:22,cols:['#9fbcb060','#6d8c9060'],k:6});
      const x=800-go*.45;mass(T,[[-1100,1290],[-600,1262],[-300,1240],[-40,1204],[160,1220],[400,1250],[900,1284],[1400,1300]].map(([a,b])=>[a+x-40,b]),1500,{col:'#3f5248',dark:'#1f2b28',lit:'#7f9a84',n:110,seed:9});
      {const q=[];for(let i=0;i<=16;i++){const e=Math.PI*(1.06+.02-i/16*1.16);q.push([x+Math.cos(e)*186*(1+.02*noise(i,2)),1190-Math.sin(e)*192*(1+.02*noise(i,4))]);}const d=closed([...soft(q),[x+176,1250],[x-176,1250]]);line(d,10,INK);fill(d,'#17171f');inside(d,()=>{T.stain(x-220,980,440,300,1);for(let i=0;i<46;i++){const e=2.6+1.4*rnd(i),r=186*(.35+.62*rnd(i+3));ink([[x+Math.cos(e)*r,1190+Math.sin(e)*r],[x+Math.cos(e+.13)*r,1190+Math.sin(e+.13)*r],[x+Math.cos(e+.3)*r,1190+Math.sin(e+.3)*r]],3+3*rnd(i+5),i%3?'#2f3644':'#8fa9b4',{dry:.8});}});ink([[x-170,1120],[x-120,1048],[x-40,1006]],8,'#b9d0d0',{dry:.5});}
      const G=land(T,V,{y:GROUND-24,k:86,amp:14,dx:go,col:'#4c6052',edge:5,dry:.5});litter(T,V,G,{go,n:110,dark:'#222e29',pale:'#8ea68c',stones:14,stone:'#5b6a66',k:43});
    },
    front(c,t,V,go) {const T=tools(c);verge(T,V,{t,go:go*1.5,n:190,high:200,dark:'#17211f',pale:'#5f7a68',lean:1.2,k:15});mist(T,V,t*2,{y0:V.y1-300,y1:V.y1,n:10,cols:['#a9c4b850'],k:3});},
  },
  /** The Dwimorberg: black firs, a road of old stones, and the Door that should be left shut. */
  'haunted mountain':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line}=T,x=-go*.06,at=q=>q.map(([a,b])=>[a+x,b]);
      wiped(c,'dwimor',[[0,'#1d2832'],[.28,'#364a54'],[.52,'#6b8286'],[.7,'#a9b6a8'],[.84,'#c9c8ae'],[1,'#7d8a84']],box(V),(x0,y)=>y/1200-.07*(x0/540-1),1.4);{const m=oval(196+x,360,64,62,4,14,.5);c.save();c.globalAlpha=.25;fill(oval(196+x,360,118,114,6,14,.8),'#e9efd8');c.restore();fill(m,'#eef0da');}clouds(T,V,{t:t*1.3,n:9,y0:200,y1:760,cols:['#2c3c46b0','#7d9294a0'],k:91,size:1.4});
      mass(T,at([[-900,980],[-600,820],[-420,860],[-160,700],[40,760],[180,900],[330,980]]),1300,{col:'#5d7278',dark:'#3a4c54',lit:'#b8c6bc',n:50,seed:3});
      const peak=[[180,1290],[250,1120],[330,1010],[380,860],[470,760],[520,600],[610,470],[660,330],[730,240],[800,300],[840,420],[930,480],[990,640],[1110,720],[1220,900],[1420,980],[1700,1180],[2000,1290]];mass(T,at(peak),1400,{col:'#2f3a42',dark:'#141a20',lit:'#8fa3a4',n:190,seed:11,w:6});
      for(const q of [[[730,250],[690,420],[720,560],[650,760]],[[800,310],[830,520],[800,700],[860,900]],[[520,610],[560,760],[500,900]],[[990,650],[960,800],[1010,960]]]) ink(at(q),9,'#151b21',{dry:.5});for(const q of [[[718,262],[680,380],[640,470]],[[604,486],[540,600],[500,720]]]) ink(at(q),10,'#dfe6da',{dry:.7});
      // The Door
      {const d=closed(soft(at([[676,1296],[684,1130],[712,1040],[772,996],[832,1036],[862,1130],[868,1296]])));line(d,24,INK);line(d,15,'#65757a');fill(d,'#07080b');for(let i=0;i<13;i++){const e=Math.PI*(1-i/12),a=770+Math.cos(e)*112+x,b=1140-Math.sin(e)*134;ink([[a-7,b-3],[a,b+3],[a+7,b-2]],4,'#9fb0ae',{dry:0});}mist(T,{x0:560+x,x1:980+x,y0:0,y1:0},t,{y0:1200,y1:1290,n:9,cols:['#b9d0c466'],k:8});for(let i=0;i<2;i++) fill(oval(752+i*34+x,1120+3*Math.sin(t+i),4,3,i,6),Math.sin(t*1.7)>-.6?'#cfe8d0':'#5f7a70');}
      // Firs, ragged and leaning
      for(let i=0;i<13;i++){const a=V.x0-200,b=V.x1+200,X=wrap([40,150,260,370,520,960,1050,1150,-90,-220,1290,1420,-350][i]-go*.3,a,b),h=250+190*rnd(i+3),y=1284+10*rnd(i),l=(rnd(i+6)-.4)*30+3*Math.sin(t*1.3+i);if(Math.abs(X-770-x)<190) continue;ink([[X,y],[X+l*.4,y-h*.5],[X+l,y-h]],9,'#0e1214',{dry:0});for(let j=0;j<9;j++){const u=j/9,k=(1-u)*(74+20*rnd(i+j)),Y=y-h*(.12+.86*u),m=X+l*u;for(const e of [-1,1]) ink([[m,Y-14],[m+e*k*.5,Y+2],[m+e*k,Y+24+8*noise(j,i)]],8*(1-u*.5),e>0?'#151d1f':'#1f2b2c',{dry:.3,k:j});}}
      land(T,V,{y:1256,k:94,amp:10,dx:go*.5,col:'#4b5a56',edge:4});
      for(let i=0;i<6;i++){const u=[60,330,560,890,1130,-190][i],h=[190,120,84,110,170,150][i],X=wrap(u-go*.8,V.x0-160,V.x1+160),w=h*.24,l=(rnd(i+2)-.5)*.3,q=[[-w,40],[-w*.9,-h*.6],[-w*.3,-h],[w*.5,-h*.92],[w*.9,-h*.5],[w,40]].map(([m,n],j)=>[X+m-l*n+5*noise(j,i),1280+n]),d=closed([...soft(q)]);line(d,6,INK);fill(d,'#707c78');inside(d,()=>{T.stain(X-100,1080,200,240,1);for(let j=0;j<7;j++){const m=X+w*1.6*(rnd(j+i)-.5),n=1280-h*rnd(j+3);ink([[m,n],[m+4,n+18],[m-3,n+38]],3,j%3?'#343d3c':'#b4c0b4',{dry:.6});}});}
      const G=land(T,V,{y:GROUND-20,k:97,amp:11,dx:go,col:'#66726a',edge:5,dry:.5});litter(T,V,G,{go,n:110,dark:'#2c3533',pale:'#a9b5a4',stones:24,stone:'#56615e',k:53});
    },
    front(c,t,V,go) {const T=tools(c);verge(T,V,{t,go:go*1.5,n:90,high:150,dark:'#161d1d',pale:'#66756a',lean:1.3,k:25});mist(T,V,t*2.4,{y0:V.y1-330,y1:V.y1+10,n:14,cols:['#c4d2c648','#8fa39c50'],k:12});},
  },
  /** Fangorn: old trees shoulder to shoulder, and a little green light getting in. */
  'dark forest':{
    back(c,t,V,go) {
      const T=tools(c),{fill,ink,inside,line}=T;
      wiped(c,'fangorn',[[0,'#d9dc9c'],[.14,'#aab878'],[.34,'#6f8557'],[.6,'#41573f'],[.82,'#27382e'],[1,'#1a2621']],box(V),(x,y)=>clamp(Math.hypot((x-560)*1.05,(y-820)*.6)/900+.07*noise(x*.006+90,4)),1.6);
      for(let i=0;i<9;i++){const x=180+i*110+40*noise(i,1),l=30*Math.sin(t*.5+i);T.ink([[x+260,V.y0-20],[x+110+l*.3,700],[x-40+l,1290]],20+26*rnd(i),'#e6eab41c',{dry:.4,k:i});}
      /** One old tree: trunk, roots, arms and beard of moss. */
      const tree=(x,y,w,top,col,seed,k)=>{const l=(rnd(seed)-.5)*w*2.2,q=[[x-w*.2,y+50,w*1.5],[x,y-60,w],[x+l*.3,mix(y,top,.35),w*.8],[x+l*.1,mix(y,top,.62),w*.86],[x+l,top,w*.7]],b=bough(soft(q).map(([a,n,r],i)=>[a+w*.16*noise(i*.5,seed),n,r*(1+.16*noise(i*.6,seed+2))]));
        for(let i=0;i<4;i++){const e=i%2?-1:1,n=mix(y,top,.4+.15*i),L=w*(2.6+2.4*rnd(seed+i));branch(T,x+l*.4,n,e>0?-.6:-2.5,L,w*.3,seed*3+i,k,t);}
        for(const e of [-1,1]) for(let i=0;i<2;i++) ink([[x+e*w*.7,y-40],[x+e*w*(1.5+i*.6),y+16+i*8],[x+e*w*(2.2+i*.9),y+34+i*10]],w*.3,INK,{dry:0});line(b,9,INK);fill(b,col);inside(b,()=>{T.stain(x-w*3,top,w*6,y-top+100,1);for(let i=0;i<34;i++){const a=x+w*2*(rnd(i+seed)-.5),n=mix(top,y,rnd(i+seed+3));ink([[a,n],[a+w*.2*noise(i,1),n+60],[a+w*.3*noise(i,2),n+130]],3+w*.05,i%4?'#171d18':'#7d8a62',{dry:.7});}});
        for(let i=0;i<7;i++){const a=x+w*2.2*(rnd(i+seed+7)-.5),n=mix(y,top,.35+.5*rnd(i+seed)),L=60+120*rnd(i+4),z=8*Math.sin(t*1.2+i+seed);for(let j=0;j<3;j++) ink([[a+j*8,n],[a+j*8+z*.4,n+L*.5],[a+j*7+z,n+L*(.8+.3*rnd(j))]],4,j%2?'#8a9a62':'#5e6e48',{dry:.5,k:j});}};
      const a=V.x0-300,b=V.x1+300,row=(list,p,y,col,k)=>list.forEach(([x,w,s])=>tree(wrap(x-go*p,a,b),y,w,V.y0-60,col,s,k));
      for(let i=0;i<16;i++){const x=wrap(rnd(i+2)*(b-a)-go*.1,a,b);ink([[x,1200],[x+14*noise(i,1),760],[x+30*noise(i,2),V.y0-20]],14+16*rnd(i+4),'#4b6147',{dry:.15,k:i});}
      row([[-420,54,3],[150,46,5],[980,50,8],[1420,60,12]],.2,1210,'#3c4c38',2);land(T,V,{y:1190,k:104,amp:22,dx:go*.25,col:'#3f5238',edge:4});
      row([[-160,96,7],[250,84,11],[1130,104,15],[1660,90,19]],.5,1270,'#4a4a38',2);
      for(let i=0;i<46;i++){const x=wrap(rnd(i+6)*(b-a)+18*Math.sin(t+i),a,b),y=mix(V.y0,560,rnd(i+9)**1.5),r=60+90*rnd(i+2),q=[];for(let j=0;j<9;j++){const e=j/9*6.283;q.push([x+Math.cos(e)*r*(1+.36*noise(j*1.2,i)),y+Math.sin(e)*r*.6*(1+.4*noise(j*1.3,i+3))]);}fill(closed(soft([...q,q[0]])),['#22332a','#2f4533','#3d5638'][i%3]);if(i%2) ink(q.slice(1,6),4,INK,{dry:.7,k:i});}
      const G=land(T,V,{y:GROUND-26,k:107,amp:18,freq:.006,dx:go,col:'#4c5a3a',edge:6,dry:.4});litter(T,V,G,{go,n:140,dark:'#1f2a1e',pale:'#93a05e',stones:16,stone:'#5b6450',k:63});inside(G.d,()=>{for(let i=0;i<16;i++){const x=wrap(rnd(i+30)*(b-a)-go,a,b),y=GROUND+30+420*rnd(i+8),l=120+240*rnd(i+3);ink([[x,y],[x+l*.3,y-26],[x+l*.6,y-8],[x+l,y+20]],10+9*rnd(i),'#2c2a20',{dry:.1});ink([[x+6,y-5],[x+l*.3,y-31],[x+l*.6,y-13]],3,'#8a8a5c',{dry:.6});}});
    },
    front(c,t,V,go) {
      const T=tools(c),{ink,fill}=T,a=V.x0-200,b=V.x1+200,wide=V.x1-V.x0>V.y1-V.y0;
      for(let i=0;i<13;i++){const x=wrap(rnd(i+3)*(b-a)-go*1.5,a,b),s=(wide?.5:1)*(100+130*rnd(i+5));for(let j=0;j<5;j++){const e=-1.57+(j-2)*.42+.05*Math.sin(t*1.6+i),P=u=>[x+Math.cos(e)*s*u+(j-2)*s*.14*u*u,V.y1+24+Math.sin(e)*s*u+s*.26*u*u];ink([P(0),P(.5),P(1)],5,INK,{dry:0});for(let k=2;k<9;k++){const [X,Y]=P(k/9),l=s*.22*(1-k/11);for(const z of [-1,1]) ink([[X,Y],[X+z*l*.6,Y+4],[X+z*l,Y+l*.5]],4,j%2?'#1d2a20':'#3f5536',{dry:.1});}}}
      for(let i=0;i<16;i++){const x=wrap(rnd(i+40)*(b-a)-t*(20+30*rnd(i))+30*Math.sin(t*1.4+i),a,b),y=wrap(V.y0+rnd(i+7)*1900+t*(46+40*rnd(i+2)),V.y0,V.y1),r=7+6*rnd(i),e=t*2+i;fill(closed(supple([[x-r*Math.cos(e),y-r*Math.sin(e)],[x+4,y-4],[x+r*Math.cos(e),y+r*Math.sin(e)],[x-4,y+4],[x-r*Math.cos(e),y-r*Math.sin(e)]])),i%3?'#a5ae5c':'#c98f3c');}
    },
  },
};
