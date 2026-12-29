// The "woodblock print" style: its inks, its rules, its held pose, and that it never leaks into the other styles.
import assert from 'node:assert/strict';
import {readStory} from '../runtime/story-file.js';
import {agePrint,keepColours,heldPose,heldTime,BLOCK,isWoodblock} from '../runtime/taisho-woodblock.js';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';

// Inks
for(const col of Object.values(BLOCK)) assert.equal(agePrint(col),col);
assert.equal(agePrint('#0a070c'),'#0a070c');assert.equal(agePrint('rgba(1,2,3,.5)'),'rgba(1,2,3,.5)');
assert.match(agePrint('#2c756680'),/^#[0-9a-f]{6}80$/);assert.notEqual(agePrint('#2c7566'),'#2c7566');
assert.equal(agePrint('#a86a54'),'#a86a54','skin lines stay');
const grey=agePrint('#8b8f99'),[r,g,b]=[1,3,5].map(i=>parseInt(grey.slice(i,i+2),16));assert.ok(Math.max(r,g,b)-Math.min(r,g,b)<30,`Gandalf stays grey: ${grey}`);
keepColours({eye:['#4a94c8']});assert.equal(agePrint('#4a94c8'),'#4a94c8');

// The held pose: a fast move, then nothing moves
assert.ok(heldPose(.5,1).go<.01&&heldPose(1,1).go===1);assert.equal(heldPose(2,1).still,heldPose(3,1).still);assert.equal(heldPose(2,1).hold,1);
assert.ok(heldTime(.79,1,1)<.15);assert.equal(heldTime(1,1,1),1);assert.equal(heldTime(2.5,1,1),1);
for(let t=0;t<2;t+=.01) assert.ok(heldTime(t+.01,1,1)>=heldTime(t,1,1)-1e-9);

// Story rules
const scene=(x='',action='points')=>`Scene\nShot: close-up\nCharacter: Aragorn\nBackground: mount doom\nAction: ${action}\nLength: 3\n${x}\n`;
const read=(s,style='woodblock print')=>readStory(`Style: ${style}\n${s}`),wrong=(r,re)=>assert.match(r.problems.map(p=>p.message).join(' '),re);
assert.deepEqual(read(scene('Held pose: 45%')).problems,[]);assert.equal(read(scene('Held pose: yes')).story.scenes[0].held,.4);
wrong(read(scene('Held pose: yes'),'retro print'),/only works in the style "woodblock print"/);wrong(read(scene('Held pose: yes').repeat(2)),/Only one scene/);
wrong(read(scene('Held pose: 90%')),/20% to 70%/);wrong(read(scene('Held pose: yes','stays still')),/no move to hold/);wrong(read(scene('Held pose: yes\nImpact: yes')),/can't share a scene/);
assert.deepEqual(read(scene('Impact: yes')+scene().replace('close-up','medium')).problems,[]);
assert.equal(isWoodblock(),false);

const srv=await startStaticServer(),browser=await launchHeadlessBrowser();
try{
  const text='Title: t\nStyle: woodblock print\n'+scene('Held pose: 40%\nLayout: full page')+scene('Layout: full page','holds sword').replace('close-up','wide')+scene('Layout: full page','stays still').replace('Aragorn','King of the Dead').replace('mount doom','fortress');
  await Promise.all(['9:16','16:9'].map(async aspect=>{
    const p=await browser.newPage({viewport:{width:960,height:960}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.route(u=>u.pathname==='/block.txt',q=>q.fulfill({contentType:'text/plain',body:text}));
    await p.route(u=>u.pathname==='/block.html',q=>q.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><body><script type="module">import {openStory} from '/core/runtime/story-page.js';await openStory('./block.txt');</script>`}));
    await p.goto(`${srv.baseUrl}/block.html?capture=1&aspect=${aspect}`);await p.waitForFunction(()=>window.READY,null,{timeout:30000});
    const out=await p.evaluate(async()=>{
      const W=await import('/core/runtime/taisho-woodblock.js'),c=window.STAGE.canvas,x=c.getContext('2d'),shot=t=>{window.seekTo(t);return x.getImageData(0,0,c.width,c.height).data;},same=(a,b)=>a.every((v,i)=>v===b[i]);
      const a=shot(1.6),again=(shot(4),shot(1.6)),f=document.createElement('canvas').getContext('2d');f.fillStyle='#2c7566';let threw=false;try{W.inWoodblock(()=>{throw 1;});}catch{threw=true;}f.strokeStyle='#2c7566';
      return {replay:same(a,again),ghost:shot(7.5).length>0,after:[f.fillStyle,f.strokeStyle],threw,on:W.isWoodblock()};
    });
    assert.deepEqual(errors,[]);assert.deepEqual(out,{replay:true,ghost:true,after:['#2c7566','#2c7566'],threw:true,on:false});await p.close();
  }));
}finally{await browser.close();await srv.close();}
console.log('Woodblock inks, held pose, story rules, replay and no leak into other styles passed');
