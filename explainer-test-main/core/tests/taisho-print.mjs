import {PRINT_PAGES} from '../runtime/taisho-panels.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startStaticServer } from '../render/server.mjs';
import { chromium } from 'playwright-core';
import { findChromeExecutable } from '../render/browser.mjs';
import { readStory, STORY_CHOICES, dealPages, TWO_PART_PAGES} from '../runtime/story-file.js';

const source=['runtime/taisho-acting.js','runtime/taisho-surge.js','runtime/taisho-print.js','characters/lotr-print.js','runtime/taisho-ink.js','runtime/taisho-ink-places.js','characters/lotr-ink.js','characters/aragorn-front-ink.js','characters/lotr-ink-props.js','characters/lotr-ink-bodies.js','runtime/taisho-ink-shots.js'].map(f=>readFileSync(new URL(`../${f}`,import.meta.url),'utf8')).join('\n');
assert.ok(!/Math\.random|Date\.now|\.filter\s*=/.test(source),'pictures depend only on time');
const scene=lines=>readStory(`Style: retro print\nScene 1\nCharacter: Sam\nBackground: village\n${lines}`).problems.map(p=>p.message).join(' ');
assert.equal(scene('Shot: close-up\nAction: bows head'),'');
assert.equal(scene('Shot: wide\nAction: walks'),'');
assert.equal(scene('Shot: close-up\nAction: thinks'),'');
assert.match(scene('Shot: close-up\nView: side left\nAction: thinks'),/doesn't have the view "side left" yet/);
for(const line of ['Action: crosses arms']) assert.match(readStory(`Style: dark ink\nScene 1\nShot: close-up\nCharacter: Sam\nBackground: village\n${line}`).problems.map(p=>p.message).join(' '),/"dark ink" doesn't have/);
assert.match(scene('Shot: close-up\nAction: bows head\nLight: left'),/doesn't have the light "left" yet/);

const srv=await startStaticServer();
let browser;
try {
  // Graphics cards round soft edges a little differently each time. Without one, the same
  // moment must give exactly the same picture.
  browser=await chromium.launch({executablePath:findChromeExecutable()??undefined,args:['--no-sandbox','--disable-gpu','--disable-accelerated-2d-canvas']});
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(`${srv.baseUrl}/core/examples/pop.html?capture=1`);
  await page.waitForFunction(()=>window.READY);
  const r=await page.evaluate(async choices=>{
    const P=await import('/core/runtime/taisho-print.js'),{PRINT_OBJECTS}=await import('/core/characters/lotr-print.js'),{INK_CAST}=await import('/core/characters/lotr-ink.js'),{drawInkPlace}=await import('/core/runtime/taisho-ink-places.js');
    const shot=(draw,w=270,h=480)=>{const e=document.createElement('canvas');e.width=w;e.height=h;const c=e.getContext('2d',{willReadFrequently:true});draw(c);return c.getImageData(0,0,w,h).data;};
    const same=(a,b)=>a.every((v,i)=>v===b[i]);
    const who=(name,pose)=>shot(c=>{c.scale(.25,.25);P.drawPrintPerson(c,INK_CAST[name],pose);});
    // Wherever a pose moves the head, bare skin still joins it to the collar (Aragorn, just under the jaw).
    const necks=[{x:-60,turn:-.5},{x:60,turn:.5,roll:.07},{x:-46,y:-10,turn:-.55,roll:-.05,shrug:26}].every(pose=>{
      const d=who('Aragorn',{t:1,wind:0,...pose}),mid=540+pose.x+(pose.turn??0)*52,at=(x,y)=>{const i=(Math.round(y/4)*270+Math.round(x/4))*4;return d[i]>200&&d[i+1]>200&&d[i+2]>190;};
      return at(mid-62,1000)&&at(mid+62,1000);});
    // A person's own arms come in from their own side, and what they hold is gripped.
    const I=await import('/core/characters/lotr-ink-props.js'),armOf=(name,o)=>shot(c=>{c.scale(.25,.25);I.drawOwnArm(c,name,o);});
    const half=(d,right)=>{let n=0;for(let y=380;y<480;y++) for(let x=right?135:0;x<(right?270:135);x++) if(d[(y*270+x)*4+3]) n++;return n;};
    const ownArms=Object.keys(INK_CAST).every(name=>[1,-1].every(side=>[{x:side>0?1000:80,y:1150},{x:side>0?850:230,y:1165,angle:-.13*side,holding:(c,g)=>I.drawAnduril(c,g)}].every(o=>{
      const a=armOf(name,{side,...o});return same(a,armOf(name,{side,...o})) && half(a,side>0)>1000 && half(a,side<0)===0;})));
    const people={},moods={};
    for(const name of choices.character){
      const a=who(name,{t:1});people[name]={repeat:same(a,who(name,{t:1})),moves:!same(a,who(name,{t:1.4})),turns:!same(a,who(name,{t:1,look:.6,tilt:.1}))};
    }
    for(const name of choices.character) if(name!=='Sauron') {
      const all=[...choices.mood.map(m=>who(name,{t:1,...P.PRINT_MOODS[m]})),who(name,{t:1,lid:0})];
      moods[name]=all.every((a,i)=>all.every((b,j)=>j<=i || !same(a,b)));
    }
    // The shoulders turn, tip and lift, and the canvas comes back as it was.
    const bodies=choices.character.every(name=>[{turn:.8},{turn:-.8},{roll:.08},{shrug:40}].every((v,i,l)=>!same(who(name,{t:1,...v}),who(name,{t:1})) && !same(who(name,{t:1,...v}),who(name,{t:1,...l[(i+1)%4]}))));
    // From the side: both directions repeat, move, differ from the front, and no two profiles match.
    const sides={},seen=[];
    for(const name of choices.character){
      const a=who(name,{t:1,view:1}),b=who(name,{t:1,view:-1});
      sides[name]=same(a,who(name,{t:1,view:1})) && !same(a,who(name,{t:1.4,view:1})) && !same(a,b) && !same(a,who(name,{t:1})) && seen.every(o=>!same(a,o))
        && (name==='Sauron' || (!same(a,who(name,{t:1,view:1,lid:0})) && !same(a,who(name,{t:1,view:1,...P.PRINT_MOODS.shocked}))));seen.push(a);
    }
    // Shorts use the flat ink places; the earlier painted ones stay for hand-made drawings.
    const back=(name,t,w,h,draw=drawInkPlace,own={})=>shot(c=>{c.scale(.25,.25);draw(c,name,{W:w*4,H:h*4,t,...own});},w,h),backs={};
    for(const [name,own] of [['harbor',{black:true}],['stone of erech',{stone:false}],['haunted mountain',{lit:0}]]) backs[`${name} ${JSON.stringify(own)}`]=!same(back(name,1,270,480),back(name,1,270,480,drawInkPlace,own));
    for(const name of choices.background) backs[`painted ${name}`]=same(back(name,1,270,480,P.drawPrintBackdrop),back(name,1,270,480,P.drawPrintBackdrop)) && !same(back(name,1,270,480,P.drawPrintBackdrop),back(name,3,270,480,P.drawPrintBackdrop));
    for(const name of choices.background) backs[`${name} is filled`]=[700,1650,1900].every(ground=>back(name,1,270,480,drawInkPlace,{ground}).every((v,i)=>i%4<3||v===255));
    for(const name of choices.background) backs[name]=[[270,480],[480,270]].every(([w,h])=>same(back(name,1,w,h),back(name,1,w,h)) && !same(back(name,1,w,h),back(name,3,w,h)));
    const thing=(name,t)=>shot(c=>PRINT_OBJECTS[name](c,{x:135,y:150},1,t)),things={};
    for(const name of choices.object) things[name]=same(thing(name,1),thing(name,1)) && (name==='One Ring' || !same(thing(name,1),thing(name,1.6)));
    // Hands: every pose repeats and is its own shape, and nobody shares a face, build or gesture.
    const hand=o=>shot(c=>P.drawPrintHand(P.createPrintPen(c),{x:135,y:300,scale:9,...o})),poses=Object.keys(P.PRINT_HANDS),drawn=poses.map(pose=>hand({pose}));
    const hands=drawn.every((a,i)=>same(a,hand({pose:poses[i]})) && drawn.every((b,j)=>j<=i || !same(a,b))) && !same(drawn[0],hand({pose:'open',curl:.7}));
    const unlike=list=>new Set(list.map(v=>JSON.stringify(v))).size===list.length,all=Object.entries(INK_CAST),faces=all.filter(([,p])=>p.face).map(([,p])=>p);
    const own={noses:unlike(faces.map(p=>p.face.nose)),eyes:unlike(faces.map(p=>p.face.eye)),mouths:unlike(faces.map(p=>p.face.mouth)),builds:unlike(all.map(([,p])=>p.build)),gestures:unlike(all.map(([,p])=>p.gestures))};
    const known=all.every(([,p])=>Object.values(p.gestures).every(g=>P.PRINT_HANDS[g.pose])),four=P.PRINT_HANDS.gauntlet.missing.length===1;
    // Every place stays lively and never jumps between frames.
    const step=(a,b)=>{let d=0,n=0;for(let i=0;i<a.length;i+=4){const v=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1]);d+=v;n+=v>24;}return {mean:d/(a.length/4),share:n/(a.length/4)};};
    const motion={},tower={};
    for(const name of choices.background){const live=[],calm=[];for(let k=0;k<14;k++){const t=k*1.03,a=back(name,t,180,320);live.push(step(a,back(name,t+1,180,320)).share);calm.push(step(a,back(name,t+1/30,180,320)).mean);}motion[name]={least:Math.min(...live),jump:Math.max(...calm)};}
    const fore=(name,t)=>shot(c=>{c.scale(.25,.25);P.drawPrintForeground(c,name,{W:1080,H:1920,t});}),fronts=['dark tower','black gate','village','mount doom'].map(name=>[name,[0,1,2,3,4].map(t=>fore(name,t))]);
    tower.sparks=fronts.every(([name,all])=>all.every((a,i)=>a.some(Boolean) && same(a,fore(name,i))));tower.face=fronts.flatMap(f=>f[1]).every(a=>{for(let y=90;y<240;y++) for(let x=75;x<195;x++) if(a[(y*270+x)*4+3]) return false;return true;});
    tower.empty=!fore('harbor',1).some(Boolean);
    // Small full-body figures repeat, move, turn round, change pose and leave the canvas alone.
    const {drawPrintFigure,FIGURES}=await import('/core/characters/lotr-figures.js'),mini=(name,o)=>shot(c=>{const m=String(c.getTransform());drawPrintFigure(c,name,{x:135,y:400,size:260,t:1,...o});if(m!==String(c.getTransform())) throw new Error(`${name} moved the canvas`);});
    const figures=Object.keys(FIGURES).every(n=>same(mini(n),mini(n)) && !same(mini(n),mini(n,{t:1.3})) && !same(mini(n),mini(n,{facing:-1})))
      && !same(mini('hobbit',{arm:-1}),mini('hobbit')) && ['Sam','Merry','Pippin'].every((who,i,all)=>!same(mini('hobbit',{who}),mini('hobbit')) && !same(mini('hobbit',{who}),mini('hobbit',{who:all[(i+1)%3]}))) && !same(mini('hobbit',{item:'sword'}),mini('hobbit',{item:'ring'})) && !same(mini('gollum',{plead:1}),mini('gollum')) && !same(mini('gollum',{item:'ring'}),mini('gollum'));
    // Warriors kneel, bow, stride and break a spear; ghosts and the ground repeat and move.
    const man=o=>mini('warrior',o),base=man({}),stances=[{kneel:1},{bow:1},{walk:.8},{item:'spear'},{item:'spear',broken:1},{item:'sword'},{who:'king'},{who:'Isildur'},{who:'Aragorn'}].map(man),
      veil=o=>shot(c=>P.drawSpectral(c,k=>drawPrintFigure(k,'warrior',{x:135,y:400,size:260,t:1}),o)),land=t=>shot(c=>P.drawPrintGround(c,{W:270,H:480,y:300,t}));
    const host=[base,...stances].every((a,i,l)=>l.every((b,j)=>j<=i||!same(a,b))) && same(veil(),veil()) && !same(veil(),base) && !same(veil(),veil({melt:[400,200]})) && same(land(1),land(1)) && !same(land(1),land(1.5));
    // The filled ground leaves nothing blank down to the bottom edge.
    const floor=(()=>{const a=land(1);for(let x=0;x<270;x++) for(let y=310;y<480;y++) if(a[(y*270+x)*4+3]<255) return false;return true;})();
    const king=who('King of the Dead',{t:1}),alive=who('King of the Dead',{t:1,alive:true});
    // Drawing leaves the canvas as it found it.
    const c=document.createElement('canvas').getContext('2d');c.scale(.2,.2);const before=String(c.getTransform());
    P.drawPrintPerson(c,INK_CAST.Gandalf,{});P.drawPrintArm(c,{wrist:{x:800,y:900},elbow:{x:820,y:1400}});P.drawPrintGrain(c,{W:900,H:900});P.drawPrintFrame(c,{W:900,H:900});
    const refuses=draw=>{try{draw(c,'moon',{W:9,H:9});}catch(e){return e instanceof RangeError;}return false;},unknown=[P.drawPrintBackdrop,drawInkPlace].every(refuses);
    return {necks,ownArms,host,floor,ghost:!same(king,alive),figures,people,bodies,sides,moods,backs,tower,motion,things,hands,own,known,four,clean:before===String(c.getTransform()) && c.globalAlpha===1 && c.shadowBlur===0,unknown};
  },STORY_CHOICES);
  assert.deepEqual(errors,[]);
  for(const [name,p] of Object.entries(r.people)) assert.ok(p.repeat && p.moves && p.turns,`${name}: repeats, moves and turns ${JSON.stringify(p)}`);
  assert.ok(r.figures,'full-body figures repeat, move, turn and pose');
  assert.ok(r.host,'warriors pose, ghosts and ground repeat');assert.ok(r.floor,'the ground reaches the bottom edge');assert.ok(r.ghost,'the King of the Dead can be shown alive');
  assert.ok(r.necks,'a moved head keeps its neck');assert.ok(r.ownArms,'an own arm repeats and stays on its own side');
  assert.ok(r.bodies,'everyone can turn, tip and lift their shoulders');
  for(const [name,ok] of Object.entries(r.sides)) assert.ok(ok,`${name}: side view repeats, moves, turns both ways and shows moods`);
  for(const [name,ok] of Object.entries(r.moods)) assert.ok(ok,`${name}: four moods and closed eyes all differ`);
  for(const [name,ok] of Object.entries(r.backs)) assert.ok(ok,`${name}: repeats and moves in both shapes`);
  for(const [name,ok] of Object.entries(r.things)) assert.ok(ok,`${name}: repeats, and its light moves`);
  for(const [name,m] of Object.entries(r.motion)) assert.ok(m.least>.04 && m.jump<7,`${name} keeps moving without jumps ${JSON.stringify(m)}`);
  assert.ok(r.tower.sparks && r.tower.face && r.tower.empty,`what passes in front repeats and stays off the face ${JSON.stringify(r.tower)}`);console.log('Motion',JSON.stringify(r.motion));
  assert.ok(r.hands,'hand poses repeat, differ and curl');assert.ok(r.known,'every gesture names a real pose');assert.ok(r.four,'the Black Hand has four fingers');
  for(const [what,ok] of Object.entries(r.own)) assert.ok(ok,`no two people share ${what}`);
  assert.ok(r.clean,'leaves the canvas state alone');assert.ok(r.unknown,'refuses an unknown backdrop');
  // Whole stories: same picture after jumping around, and the figure moves.
  for(const file of ['sam-retro','retro-cast']) for(const aspect of ['9:16','16:9']){
    const p=await browser.newPage();p.on('pageerror',e=>errors.push(e.message));
    await p.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=${aspect}&story=/core/stories/${file}.txt`);
    await p.waitForFunction(()=>window.READY);
    const same=await p.evaluate(()=>{
      const stage=document.querySelector('canvas'),copy=document.createElement('canvas');copy.width=stage.width;copy.height=stage.height;
      const c=copy.getContext('2d',{willReadFrequently:true}),at=t=>{window.seekTo(t);c.drawImage(stage,0,0);return c.getImageData(0,0,copy.width,copy.height).data;};
      const a=at(1.2),b=at(3),again=at(1.2);let off=0,most=0,moved=0;
      for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-again[i]);if(d){off++;most=Math.max(most,d);}if(a[i]!==b[i]) moved++;}
      return {ok:!off && moved>a.length*.05,off,most,moved};});
    assert.ok(same.ok,`${file} ${aspect}: replays exactly ${JSON.stringify(same)}`);await p.close();
  }
  // Manga pages: every layout draws in both shapes with its panels in, differs from the rest, and loops.
  for(const [w,h,aspect] of [[270,480,'9:16'],[480,270,'16:9']]){
    const p=await browser.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errors.push(e.message));
    const duo=['diagonal duel','side by side','eye duel','reply inset','cross cut','trio','three way','scattered cards'];
    const text='Style: retro print\n'+STORY_CHOICES.layout.map(l=>`Scene\nShot: ${duo.includes(l)?'two people\nWith: Gollum':l==='middle strip'?'wide':'close-up'}\nCharacter: ${l==='middle strip'?'Aragorn':'Sam'}\nBackground: village\nAction: stays still\nLayout: ${l}\nLength: 2\n`).join('');
    await p.route(u=>u.pathname.endsWith('/pages.txt'),r=>r.fulfill({body:text,contentType:'text/plain'}));
    await p.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=${aspect}&story=/core/stories/pages.txt`);await p.waitForFunction(()=>window.READY);
    const r=await p.evaluate(n=>{const stage=document.querySelector('canvas'),copy=document.createElement('canvas');copy.width=copy.height=120;const c=copy.getContext('2d',{willReadFrequently:true}),at=t=>{window.seekTo(t);c.drawImage(stage,0,0,120,120);return c.getImageData(0,0,120,120).data;};
      const far=(a,b)=>{let d=0;for(let i=0;i<a.length;i++) d+=Math.abs(a[i]-b[i]);return d/a.length;};
      const pages=[...Array(n)].map((_,i)=>at(i*2+1));let near=99;for(let i=0;i<n;i++)for(let j=0;j<i;j++) near=Math.min(near,far(pages[i],pages[j]));
      return {near,loop:far(at(0),at(n*2-1/30)),turn:far(at(n*2-.5),at(n*2-1/30)),arrive:far(at(2.0),pages[1])};},STORY_CHOICES.layout.length);
    assert.ok(r.near>3,`${aspect}: two layouts look alike (${r.near})`);
    assert.ok(r.loop<3 && r.turn>6 && r.arrive>3,`${aspect}: the ending returns to the opening and panels arrive (${JSON.stringify(r)})`);
    await p.close();
  }
  // Captions start at about 70% of a tall page: nobody's mouth may sit under them.
  for(const [name,{tall}] of Object.entries(PRINT_PAGES)) assert.ok(tall.both||(tall.main.y??760)<=1080,`${name}: captions would cover the person's mouth`);
  // A walking hobbit strides; standing still is unchanged.
  {
    const p=await browser.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=9:16&story=/core/stories/starter.txt`);
    const walk=await p.evaluate(async()=>{const {drawPrintFigure}=await import('/core/characters/lotr-figures.js'),c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d',{willReadFrequently:true}),shot=o=>{x.clearRect(0,0,200,200);drawPrintFigure(x,'hobbit',{x:100,y:180,size:150,t:1,...o});return x.getImageData(0,130,200,70).data;};
      const a=shot({walk:.6}),b=shot({walk:3.7}),again=shot({walk:.6});return {same:a.every((v,i)=>v===again[i]),moved:a.filter((v,i)=>Math.abs(v-b[i])>40).length};});
    assert.ok(walk.same&&walk.moved>300,`the hobbit walks (${JSON.stringify(walk)})`);await p.close();
  }
  // Each title deals its own mix, the same one every time, without repeats side by side.
  const deal=(title,mix='')=>dealPages(readStory(`Title: ${title}\nStyle: retro print\n${mix}\n`+'Scene\nShot: close-up\nCharacter: Sam\nBackground: village\nAction: thinks\n'.repeat(8)).story);
  const mixes=[...Array(200)].map((_,i)=>deal(`Short ${i}`).join());
  // Two titles can deal alike by chance; the sample sheet refuses those.
  assert.ok(new Set(mixes).size>190,'different titles, different mixes');
  assert.deepEqual(deal('Short 1'),deal('Short 1'));assert.notDeepEqual(deal('Short 1'),deal('Short 1','Mix: 2'));
  assert.ok(mixes.every(m=>m.split(',').every((l,i,a)=>l!==a[i-1]) && new Set(m.split(',')).size===8));
  const twos=pages=>pages.filter(l=>TWO_PART_PAGES.includes(l)).length;
  assert.ok(mixes.every(m=>twos(m.split(','))<=1),'at most one two-part page');
  // With pairs mixed in and a page asked for by name, nothing repeats.
  const shots=['two people\nWith: Frodo','close-up','split panel\nWith: Frodo','close-up\nLayout: broken frame','close-up','two people\nWith: Frodo','close-up','split panel\nWith: Frodo','close-up'];
  for(let i=0;i<100;i++){
    const {story,problems}=readStory(`Title: Mixed ${i}\nStyle: retro print\n`+shots.map(s=>`Scene\nShot: ${s}\nCharacter: Sam\nBackground: village\nAction: stays still\n`).join(''));
    assert.deepEqual(problems,[]);const pages=dealPages(story);
    assert.equal(pages[3],'broken frame');assert.equal(new Set(pages).size,9,pages.join());assert.ok(twos(pages)<=1,pages.join());
  }
  // Every pose a story allows draws, moves from rest and repeats, and the shoulders move too.
  const combos=['front'].flatMap(view=>STORY_CHOICES.action.flatMap((action,i)=>{
    const list=STORY_CHOICES.character.filter(name=>readStory(`Style: retro print\nScene 1\nShot: close-up\nCharacter: ${name}\nView: ${view}\nBackground: harbor\nAction: ${action}${action==='holds out an object'?'\nObject: lantern':''}`).story);
    return list.length?[[list[i%list.length],view,action]]:[];}));
  assert.ok(combos.length>=13,`only ${combos.length} poses allowed`);
  const run=async part=>{const p=await browser.newPage({viewport:{width:270,height:480}});p.on('pageerror',e=>errors.push(e.message));
    for(const [name,view,action] of part){
      const text=`Style: retro print\nScene 1\nShot: close-up\nCharacter: ${name}\nView: ${view}\nBackground: harbor\nAction: ${action}${action==='holds out an object'?'\nObject: lantern':''}\nLength: 6`;
      const mine=u=>u.pathname.endsWith('/pose.txt');await p.unrouteAll();await p.route(mine,r=>r.fulfill({body:text,contentType:'text/plain'}));
      await p.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=9:16&story=/core/stories/pose.txt`);await p.waitForFunction(()=>window.READY);
      const ok=await p.evaluate(()=>{const stage=document.querySelector('canvas'),copy=document.createElement('canvas');copy.width=270;copy.height=480;const c=copy.getContext('2d',{willReadFrequently:true}),at=t=>{window.seekTo(t);c.drawImage(stage,0,0,270,480);return c.getImageData(0,0,270,480).data;};
        const a=at(3.6),b=at(.2),again=at(3.6);return a.every((v,i)=>v===again[i]) && a.some((v,i)=>Math.abs(v-b[i])>40);});
      assert.ok(ok,`${name}, ${view}, ${action}: repeats and moves`);
    }await p.close();};
  await Promise.all([0,1,2,3].map(k=>run(combos.filter((_,i)=>i%4===k))));
  assert.deepEqual(errors,[]);
  console.log('Print style: cast, side views, poses, faces, hands, moods, backdrops, both shapes, limits and replay passed');
} finally {
  await browser?.close();
  await srv.close();
}
