/** Flat drawings in 3D space: the camera path, the colours, what stands in front of what, and the same picture every time. */
import assert from 'node:assert/strict';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
const server=await startStaticServer(),browser=await launchHeadlessBrowser();
try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(server.baseUrl+'/core/stories/cast-page.html');
  const r=await page.evaluate(async()=>{
    const {diorama,flight}=await import('/core/runtime/rough-depth.js');
    const box=(c,col,w,h)=>{c.fillStyle=col;c.fillRect(-w/2,-h,w,h);};
    // Added out of order on purpose: depth decides, not the order here
    const make=()=>diorama(add=>{
      add.card(200,300,0,(c,s)=>box(c,s.t<1?'#ff0000':'#00ff00',200,300),{live:true});
      add.card(120,900,300,c=>box(c,'rgba(255,212,122,.5)',120,900),{x:-150});
      add.floor(4000,c=>{c.fillStyle='#302010';c.fillRect(-2000,-2000,4000,4000);});
      add.card(9000,6000,-2100,c=>box(c,'#204060',9000,6000),{y:-3000});
    });
    const shot=(set,t,W=270,H=480,x=0)=>{const v=document.createElement('canvas');v.width=W;v.height=H;const c=v.getContext('2d');c.translate(9,9);c.globalAlpha=.5;set(c,{t,length:2,W,H},{eye:[x,300,1200],look:[x,300,0],state:t=>({t})});return c.getImageData(0,0,W,H);};
    const px=(d,x,y)=>[...d.data.slice((y*d.width+x)*4,(y*d.width+x)*4+4)];
    const a=make(),one=shot(a,0),later=shot(a,1.5),again=shot(a,0),other=shot(make(),0),wide=shot(a,0,480,270);
    // What a flat canvas gives for the same half see-through gold over the same blue
    const f=document.createElement('canvas').getContext('2d');f.fillStyle='#204060';f.fillRect(0,0,9,9);f.fillStyle='rgba(255,212,122,.5)';f.fillRect(0,0,9,9);
    const same=(p,q)=>p.data.every((v,i)=>v===q.data[i]),m=[[0,{eye:[0,0,900],look:[0,1,0]}],[.5,{eye:[50,0,500],look:[0,1,0],roll:.2}],[1,{eye:[0,0,100],look:[0,1,0]}]];
    return {near:px(one,60,120),flat:[...f.getImageData(4,4,1,1).data],him:px(one,135,280),him2:px(later,135,280),sky:px(one,220,60),floor:px(one,135,440),wide:px(wide,240,150),again:same(one,again),other:same(one,other),
      path:[0,.25,.5,.75,1].map(u=>flight(u,m)),jump:Math.abs(flight(.5-1e-6,m).eye[2]-flight(.5+1e-6,m).eye[2]),speed:flight(.501,m).eye[2]-flight(.499,m).eye[2]};
  });
  const close=(got,want,what)=>got.forEach((v,i)=>assert(Math.abs(v-want[i])<=2,`${what}: ${got} is not ${want}`));
  close(r.near,r.flat,'see-through paint must mix as on a flat canvas');close(r.him,[255,0,0,255],'the near card stands on the ground, in front of the sky');close(r.him2,[0,255,0,255],'live cards are repainted');
  close(r.sky,[32,64,96,255],'sky');close(r.floor,[48,32,16,255],'the ground lies in front of what stands far behind it');close(r.wide,[255,0,0,255],'16:9');
  assert(r.again&&r.other,'the same moment must always give the same picture');
  assert.deepEqual([r.path[0].eye,r.path[2].eye,r.path[4].eye],[[0,0,900],[50,0,500],[0,0,100]]);assert.equal(r.path[2].roll,.2);assert(r.path[1].eye[2]<900&&r.path[1].eye[2]>500);
  assert(r.jump<.01&&r.speed<-.5,'the camera must pass a mark without stopping');assert.deepEqual(errors,[]);
  console.log('rough-depth: colours, order, camera path and repeat pictures hold');
}finally{await browser.close();await server.close();}
