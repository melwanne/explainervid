import assert from 'node:assert/strict';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
import {readStory,planStory,dealPages,impactAt,BODY_CAST} from '../runtime/story-file.js';
import {holdDrawing,impactStep,createActing,surgeClock,SURGE} from '../runtime/taisho-acting.js';
import {planSounds} from '../audio/story-sounds.mjs';

// People hold each drawing for three frames, two just before a blow, then freeze on it.
const shown=hit=>Array.from({length:84},(_,f)=>Math.round(holdDrawing(f/30,hit)*30));
assert.deepEqual(shown(null).slice(0,7),[0,0,0,3,3,3,6]);
const blow=shown(2);
assert.deepEqual(blow.slice(50,68),[50,50,52,52,54,54,56,56,58,58,60,60,60,60,60,65,65,65]);
assert.ok(blow.every((f,i)=>f>=0&&(!i||f>=blow[i-1])),'never goes back');
assert.deepEqual([59,60,61,62].map(f=>impactStep(f/30,2)),[null,0,1,null],'two frames of ink');
assert.equal(impactStep(2,null),null);

// Impact: once per short, print style only, on a whole frame, with its own sound.
const scene=(x='',action='bows head')=>`Scene\nShot: close-up\nCharacter: Aragorn\nBackground: fortress\nAction: ${action}\nMood: pained\nLength: 2.8\n${x}\n`;
const read=(...s)=>readStory('Style: retro print\n'+s.join(''));
const at=(x,action)=>impactAt(read(scene(x,action)).story.scenes[0]);
assert.equal(at(''),null);assert.equal(at('Impact: yes'),2);assert.equal(at('Impact: 50%'),1.4);
assert.ok(at('Impact: yes','steps back')<1);assert.ok(at('Impact: 90%')<=2.5);
const wrong=(r,re)=>{assert.equal(r.story,null);assert.ok(r.problems.some(p=>re.test(p.message)&&p.line),JSON.stringify(r.problems));};
wrong(read(scene('Impact: yes'),scene('Impact: 40%')),/Only one scene/);
wrong(read(scene('Impact: loud')),/can't use the impact/);wrong(read(scene('Impact: 99%')),/5% to 90%/);
wrong(readStory('Style: dark ink\n'+scene('Impact: yes')),/doesn't work in the style "dark ink"/);
const heard=x=>planSounds(planStory(read(scene(),scene(x)).story)).cues.filter(c=>c.name==='deep hit').map(c=>c.t);
assert.deepEqual(heard('Impact: yes'),[4.8]);assert.deepEqual(heard(''),[]);
// Whole bodies: only for people who have one, with actions that show, and an eye panel in the first wide shot, not in the next.
const shot=(name,action,x='',who='Aragorn')=>`Scene\nShot: ${name}\nCharacter: ${who}\nBackground: harbor\nAction: ${action}\n${x}\n`;
for(const [n,a] of [['wide','kneels'],['wide','walks'],['medium','holds sword'],['low angle','points']]) assert.deepEqual(read(shot(n,a)).problems,[]);
wrong(read(shot('medium','kneels')),/can't do "kneels"/);wrong(read(shot('close-up','holds sword')),/can't do "holds sword"/);
wrong(read(shot('low angle','points','','Galadriel')),/Whole bodies so far/);wrong(read(shot('medium','points','With: Sam')),/"With" only works/);
wrong(readStory('Style: dark ink\n'+shot('medium','bows head')),/"dark ink" doesn't have the shot "medium"/);
assert.deepEqual(read(shot('wide','kneels','With: Sauron')).problems,[]);
assert.deepEqual(dealPages(read(shot('wide','kneels'),shot('wide','walks')).story),['middle strip','full page']);
// Camera moves and moves that run on over a cut.
assert.deepEqual(read(shot('medium','thinks','Camera: pans'),shot('low angle','thinks','Cut: on the move')).problems,[]);
wrong(read(scene('Camera: pans')),/"Camera" only works in "retro print", in the shots/);wrong(read(shot('medium','thinks','Camera: spins')),/don't know the camera/);
wrong(read(shot('medium','thinks','Cut: on the move')),/same Character and Action/);wrong(read(shot('medium','thinks'),shot('low angle','points','Cut: on the move')),/same Character and Action/);
wrong(read(shot('medium','thinks'),shot('medium','thinks','Cut: on the move')),/different Shot/);wrong(read(shot('medium','stays still'),shot('low angle','stays still','Cut: on the move')),/can't be cut on the move/);
wrong(read(shot('medium','thinks'),shot('low angle','thinks','Cut: on the move'),shot('wide','thinks','Cut: on the move')),/Only two scenes/);
// The surge needs both halves, brings its own camera and page, and meets at the cut whatever its length.
const surge=(x='',y='Impact: yes')=>read(shot('wide','surges up',x),shot('low angle','raises sword',y));
assert.deepEqual(surge('With: Sauron').problems,[]);assert.deepEqual(dealPages(surge().story),['full page','full page']);
wrong(read(shot('wide','surges up')),/must finish it/);wrong(read(shot('wide','surges up'),shot('low angle','points')),/must finish it/);wrong(read(shot('wide','surges up','','Gandalf'),shot('low angle','raises sword','','Gandalf')),/use "raises staff"/);assert.deepEqual(read(shot('wide','surges up','','Gandalf'),shot('low angle','raises staff','','Gandalf')).problems,[]);for(const who of ['Frodo','Sam']) for(const [where,act] of [['wide','surges up'],['low angle','raises sword'],['low angle','raises staff']]) wrong(read(shot(where,act,'',who)),/isn't for (Frodo|Sam).*Aragorn \(raises sword\), Gandalf \(raises staff\)/);wrong(surge('Camera: pans'),/brings its own camera/);wrong(surge('Layout: middle strip'),/fills the whole page/);
assert.equal(impactAt(surge().story.scenes[1]),11/30);
for(const length of [1.2,2,2.4,3.6,5,9]){
  const k=surgeClock(length),q=Array.from({length:40},(_,i)=>k.at(length*i/39));
  assert.ok(Math.abs(q[0])<1e-9&&Math.abs(q[39]-SURGE.cut)<1e-9&&q.every((v,i)=>!i||v>q[i-1]),`${length}s: ${q}`);
  for(const v of [0,1.76,SURGE.wake,3.5]) assert.ok(Math.abs(k.at(k.when(v))-v)<1e-9,`${length}s ${v}`);
}
const surging=planSounds(planStory(surge('Length: 3').story)).cues.map(c=>c.name);for(const n of ['low boom','sword swing']) assert.ok(surging.includes(n));assert.equal(surging.filter(n=>n==='deep hit').length,2);
// Repeats, whatever was asked before.
const act=createActing({gesture:t=>({value:Math.min(1,t)}),length:2.8,mood:'pained',hit:2}),one=JSON.stringify(act.at(1.1));act.at(2.2);
assert.equal(JSON.stringify(act.at(1.1)),one);

const srv=await startStaticServer();let browser;
try{
  browser=await launchHeadlessBrowser();const page=await browser.newPage();
  await page.goto(`${srv.baseUrl}/core/characters/ink-places.html?capture=1`);
  // Every allowed person, action and mood: no missing numbers reach the drawing, and holds are exact.
  const r=await page.evaluate(async()=>{
    const {readStory,STORY_CHOICES:C}=await import('/core/runtime/story-file.js'),{createPrintPerson}=await import('/core/runtime/taisho-story.js');
    const bad=new Set(),still=[],P=CanvasRenderingContext2D.prototype;let now='',n=0;
    for(const k of ['moveTo','lineTo','bezierCurveTo','quadraticCurveTo','ellipse','arc','translate','scale','rotate','transform']){const f=P[k];P[k]=function(...a){if(a.some(v=>typeof v==='number'&&!Number.isFinite(v))) bad.add(now);return f.apply(this,a);};}
    const el=document.createElement('canvas');el.width=54;el.height=96;const c=el.getContext('2d',{willReadFrequently:true});
    const shot=(p,t)=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,54,96);c.scale(.05,.05);p.draw(c,t,{});return c.getImageData(0,0,54,96).data.join();};
    for(const name of C.character) for(const action of C.action) for(const mood of C.mood){
      if(!readStory(`Style: retro print\nScene\nShot: close-up\nCharacter: ${name}\nBackground: village\nAction: ${action}\nMood: ${mood}\n${action.startsWith('holds')?'Object: One Ring\n':''}`).story) continue;
      now=`${name}, ${action}, ${mood}`;n++;const p=createPrintPerson({name,action,mood,object:action.startsWith('holds')?'One Ring':null,length:2.8});
      const a=shot(p,1.501),b=shot(p,1.56),d=shot(p,1.9);if(a!==b||a===d) still.push(now);
    }
    return {n,bad:[...bad],still};});
  assert.ok(r.n>300);assert.deepEqual(r.bad,[],'missing numbers');assert.deepEqual(r.still,[],'holds, then moves');
  // The same for whole bodies, in every action, with feet that stay on the ground.
  const bodies=await page.evaluate(async()=>{
    const {createPrintPerson,ACTIONS}=await import('/core/runtime/taisho-story.js'),{INK_BODIES}=await import('/core/characters/lotr-ink-bodies.js'),P=CanvasRenderingContext2D.prototype,bad=new Set();let now='';
    const f=P.translate;P.translate=function(x,y){if(!Number.isFinite(x+y)) bad.add(now);return f.call(this,x,y);};
    const el=document.createElement('canvas');el.width=150;el.height=250;const c=el.getContext('2d',{willReadFrequently:true}),still=[],feet=[];
    for(const name of Object.keys(INK_BODIES)) for(const action of Object.keys(ACTIONS)){
      if(['surges up','raises sword','raises staff'].includes(action)) continue; // whole scenes, below
      now=`${name}, ${action}`;const p=createPrintPerson({name,action,mood:'pained',object:action.startsWith('holds out')?'One Ring':null,length:2.8});
      const draw=t=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,150,250);p.stand(c,t,{x:70,y:240,size:.045});return c.getImageData(0,0,150,250).data;};
      const a=draw(1.501).join(),b=draw(1.56).join(),d=draw(.2).join();if(a!==b||a===d||draw(1.501).join()!==a) still.push(now);
      for(const t of [.1,1.2,2.5]){const q=draw(t);let low=0;for(let y=249;y>0&&!low;y--) for(let x=0;x<150;x++) if(q[(y*150+x)*4+3]>120){low=y;break;}if(Math.abs(low-240)>3) feet.push(`${now} ${t}s: ${low}`);}
    }
    return {names:Object.keys(INK_BODIES),bad:[...bad],still,feet};});
  assert.deepEqual(bodies,{names:BODY_CAST,bad:[],still:[],feet:[]});
  // In a story: two frames without colour, then the colours return.
  const p=await browser.newPage();await p.route(u=>u.pathname==='/hit.txt',q=>q.fulfill({body:'Style: retro print\n'+scene('Impact: yes'),contentType:'text/plain'}));
  await p.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=9:16&story=/hit.txt`);await p.waitForFunction(()=>window.READY);
  const colour=await p.evaluate(()=>[59,60,61,62].map(f=>{window.seekTo(f/30+.001);const c=window.STAGE.ctx,d=c.getImageData(0,0,c.canvas.width,c.canvas.height).data;let n=0,all=0;for(let i=0;i<d.length;i+=404){all++;if(Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>70) n++;}return n/all;}));
  assert.ok(colour[0]>.2&&colour[3]>.2&&colour[1]<.02&&colour[2]<.02,JSON.stringify(colour));
  // The surge plays in both shapes with no missing numbers, and a frame is the same however it is reached.
  // An action cut on the move is already under way at the cut, on both sides of it.
  const flows=await Promise.all([['9:16','Aragorn'],['16:9','Aragorn'],['9:16','Gandalf'],['16:9','Gandalf']].map(async([aspect,who])=>{
    const v=await browser.newPage(),errors=[];v.on('pageerror',e=>errors.push(e.message));
    await v.route(u=>u.pathname==='/flow.txt',q=>q.fulfill({contentType:'text/plain',body:'Style: retro print\n'+shot('wide','surges up','With: Sauron\nLength: 3',who)+shot('low angle',who==='Gandalf'?'raises staff':'raises sword','Impact: yes\nLength: 2',who)+shot('medium','points','Length: 2',who)+shot('low angle','points','Cut: on the move\nLength: 2',who)}));
    await v.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=${aspect}&story=/flow.txt`);await v.waitForFunction(()=>window.READY);
    const r=await v.evaluate(()=>{
      let bad=0;const P=CanvasRenderingContext2D.prototype,f=P.translate,g=P.scale;P.translate=function(x,y){if(!Number.isFinite(x+y)) bad++;return f.call(this,x,y);};P.scale=function(x,y){if(!Number.isFinite(x+y)) bad++;return g.call(this,x,y);};
      const c=window.STAGE.ctx,s=document.createElement('canvas');s.width=s.height=60;const o=s.getContext('2d',{willReadFrequently:true}),at=t=>{window.seekTo(t+.001);o.drawImage(c.canvas,0,0,60,60);return [...o.getImageData(0,0,60,60).data];},far=(a,b)=>a.reduce((n,x,i)=>n+Math.abs(x-b[i]),0)/a.length;
      const first=at(2.9),all=[0,.5,1.2,1.7,2.5,2.97,3,3.2,3.4,3.6,4.9].map(at);return {bad,again:far(first,at(2.9)),moves:Math.min(...all.slice(1).map((a,i)=>far(a,all[i]))),before:far(at(6.8),at(6.967)),after:far(at(7),at(7.1)),later:far(at(8.2),at(8.3))};});
    return {...r,errors};}));
  for(const f of flows){assert.deepEqual([f.errors,f.bad,f.again],[[],0,0]);assert.ok(f.moves>1&&f.before>1.5*f.later&&f.after>1.5*f.later,JSON.stringify(f));}
  console.log(`Holds, impact frame and ${r.n} person, action and mood combinations passed`);
}finally{await browser?.close();await srv.close();}
