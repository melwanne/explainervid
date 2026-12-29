// The plain-code checks of a short: a good pose passes, and the same pose broken on purpose is caught, each fault by its own check.
import test,{after,before} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {startStaticServer,REPO_ROOT} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
import {judge,lines,moved,stumps} from '../scripts/story-checks.mjs';
import {moments} from '../scripts/story-motion.mjs';
import {readStory} from '../runtime/story-file.js';

let srv,browser,page;
before(async()=>{srv=await startStaticServer();browser=await launchHeadlessBrowser();page=await browser.newPage({viewport:{width:400,height:400}});await page.goto(`${srv.baseUrl}/core/stories/cast-page.html`);
  await page.evaluate(async()=>{
    const R=await import('/core/runtime/rough-scene.js'),{watch}=await import('/core/runtime/figure-log.js');
    const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;const c=canvas.getContext('2d',{willReadFrequently:true}),T=R.tools(c);
    // Gandalf with both fists on the sword. o breaks one thing at a time
    const paint=(t,o={})=>{c.setTransform(1,0,0,1,0,0);c.fillStyle='#33415a';c.fillRect(0,0,540,960);c.scale(.5,.5);
      if(o.fire) for(let i=0;i<40;i++) T.ink([[R.rnd(i)*1080,(R.rnd(i+3)*1900+t*400)%1900],[R.rnd(i)*1080+20,(R.rnd(i+3)*1900+t*400)%1900+30],[R.rnd(i)*1080+50,(R.rnd(i+3)*1900+t*400)%1900+50]],9,'#ffffff',{dry:0});
      const go=o.still?0:150*Math.sin(t*4);R.battling(c,540+(o.dx??0),1500,1,{hip:[0,-505],chest:[40,-800],feet:[[-150,0,0],[150,0,0]],near:{x:200+(o.far??0),y:-620+go*.5,a:-.6}},o.sa??-.4,{t:o.still?0:t,shine:0});
      if(o.over){T.ink([[150,430],[480,480],[900,560]],90,'#4a3b34',{dry:0});}};
    window.film=o=>{const frames=[];for(let i=0;i<18;i++){const t=i/6;frames.push({scene:0,t,...watch(canvas,()=>paint(t,o))});}return frames;};
    window.same=()=>{const px=()=>c.getImageData(0,0,540,960).data.join();paint(.5);const plain=px();watch(canvas,()=>paint(.5));return plain===px();};
  });});
after(async()=>{await browser?.close();await srv?.close();});
const found=async(o={},scene={})=>judge({plan:{scenes:[{start:0,length:3,drawing:'a.js',...scene}]},frames:await page.evaluate(o=>window.film(o),o)});
const kinds=async(...a)=>(await found(...a)).map(f=>f.kind);

test('noting joints does not change a single pixel',async()=>assert.equal(await page.evaluate(()=>window.same()),true));
test('a sound pose in motion raises nothing',async()=>assert.deepEqual(await found(),[]));
test('fists further away than the arm reaches are caught, in plain words',async()=>{
  const f=await found({far:240});assert.deepEqual(f.map(x=>x.kind),['loose hand']);
  assert.match(lines(f)[0],/^Scene 1: Gandalf's hand is not joined to the arm \(0\.0 s to 3\.0 s/);
});
test('an arm whose hand was never drawn is caught, even in one drawing',()=>{
  const arm={who:'Sam',from:[100,100],want:[180,100],end:[180,100],r:9,bare:true},f=(o,fists=[])=>({scene:0,t:0,W:540,H:960,limbs:[],faces:[],arms:[{...arm,...o}],fists}),near={at:[190,96],r:20};
  assert.deepEqual(stumps(f({})),['Sam']);assert.deepEqual(stumps(f({},[near])),[]);assert.deepEqual(stumps(f({bare:false})),[]);
  assert.deepEqual(stumps(f({end:[700,100]})),[],'outside the picture');assert.deepEqual(stumps(f({},[{at:[480,700],r:20}])),['Sam'],'somebody else\'s fist');
  const out=judge({plan:{scenes:[{start:0,length:3,drawing:'a.js'}]},frames:[{...f({}),opening:true}]});
  assert.deepEqual(out.map(x=>x.kind),['loose hand']);assert.match(out[0].text,/ends without a hand \(at 0\.0 s\)/);
});
test('the shared close grip puts both fists on the end of the arm, facing either way',async()=>{
  const seen=await page.evaluate(async()=>{
    const {closeGrip,swordReach,hobbitAbove}=await import('/core/characters/rough-grip.js'),{ROUGH_CAST}=await import('/core/characters/rough-cast.js'),{watch}=await import('/core/runtime/figure-log.js');
    const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;const c=canvas.getContext('2d',{willReadFrequently:true}),film=(flip,grip)=>watch(canvas,()=>{
      const pose={drop:88,lean:-.1,near:{x:142,y:-476,a:-1.05,hand:'none',blade:-1.53,both:true}};c.setTransform(1,0,0,1,0,0);c.save();c.translate(270,900);c.scale(flip,1);ROUGH_CAST.Sam.draw(c,{t:.5,action:'kneels',pack:false,sting:true,pose});c.restore();if(grip) closeGrip(c,pose,270,900,1,{flip});});
    c.setTransform(1,0,0,1,0,0);hobbitAbove(c,270,400,1);
    return {right:film(1,true),left:film(-1,true),none:film(1,false),tip:swordReach({near:{x:900,y:-476,a:0,blade:0}},0,0,1).tip};
  });
  for(const f of [seen.right,seen.left]){assert.deepEqual(stumps(f),[]);assert.equal(f.fists.length,2);for(const a of f.arms) assert.ok(Math.min(...f.fists.map(h=>Math.hypot(h.at[0]-a.end[0],h.at[1]-a.end[1])))<45,'a fist at the end of each arm');}
  assert.deepEqual(stumps(seen.none),['Sam','Sam']);assert.ok(seen.tip[0]<400,'an arm never reaches further than it is long');
});
test('something over the face is caught, and so is a face at the edge',async()=>{
  assert.deepEqual(await kinds({over:true}),['face covered']);assert.deepEqual(await kinds({dx:-450}),['face cut']);
});
test('a held pose is caught behind falling snow, but a written pause is not',async()=>{
  assert.deepEqual(await kinds({still:true,fire:true}),['held pose']);assert.deepEqual(await kinds({still:true,fire:true},{pause:2}),[]);
  assert.deepEqual(await kinds({still:true,fire:true},{drawing:null}),[]);
});
test('a scene can say what it wants',async()=>{
  assert.deepEqual(await kinds({over:true},{meant:['face covered']}),[]);assert.deepEqual(await kinds({over:true},{meant:['held pose']}),['face covered']);
  const story=m=>readStory(`Title: T\nStyle: rough brush\n\nScene 1\n  Drawing: a.js\n  Sound: none\n  Meant: ${m}\n  Words: He fell.\n`);
  assert.deepEqual(story('Face covered, held pose').story.scenes[0].meant,['face covered','held pose']);assert.match(story('art').problems[0].message,/Try: loose hand/);
});
test('a camera that moves is no movement, and a new figure is',()=>{
  const limb=(x,k=1)=>({limbs:[{k,q:[[0,0],[x,0]]}]});assert.equal(moved(limb(5),limb(5,1.2)),0);assert.equal(moved(limb(5),limb(25)),20);assert.equal(moved(limb(5),{limbs:[]}),Infinity);
});
test('the critic\'s frames never fall on an even beat, and always start and end the scene',()=>{
  const m=moments(4,2.12),gaps=m.slice(1).map((v,i)=>v-m[i]);assert.equal(m.length,10);assert.ok(Math.abs(m[0]-4.05)<1e-9&&Math.abs(m[9]-6.05)<1e-9);
  assert.ok(Math.min(...gaps)>.05,'in order, and none twice');assert.ok(Math.max(...gaps)>1.6*Math.min(...gaps));assert.deepEqual(m,moments(4,2.12));
  // A stride of any length from a third of a second to a second and a half is seen at different moments
  for(let stride=.3;stride<1.5;stride+=.01){const at=m.map(t=>t/stride%1*2*Math.PI),r=Math.hypot(at.reduce((a,v)=>a+Math.cos(v),0),at.reduce((a,v)=>a+Math.sin(v),0))/10;assert.ok(r<.8,`stride ${stride.toFixed(2)}: ${r}`);}
});
test('a blow on a softly spoken word is caught, and a clear moment close by is found',()=>{
  const out=execFileSync('python',['-c',`
import json, sys
sys.path.insert(0, 'core/audio')
import numpy as np
from cue_check import check
from scene_sounds import SR
t = np.arange(int(4 * SR)) / SR
# Speech at full level, one word softly said from 1.9 to 2.15 s, and then a silence
level = np.where((t > 1.9) & (t < 2.15), .035, np.where((t > 2.25) & (t < 2.7), 0, .2))
voice = np.repeat((level * np.sin(2 * np.pi * 180 * t))[:, None], 2, 1)
hit = lambda at, **o: check({'cues': [{'name': 'deep hit', 't': at, **o}]}, voice)
print(json.dumps([hit(1.95), hit(2.35), hit(1.0), hit(1.95, soft=True)]))
`],{cwd:path.resolve(REPO_ROOT),encoding:'utf8',windowsHide:true}),[bad,...good]=JSON.parse(out);
  assert.equal(bad.length,1);assert.ok(bad[0].better>1.95);assert.deepEqual(good,[[],[],[]]);
});
