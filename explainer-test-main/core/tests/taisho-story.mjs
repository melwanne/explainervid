import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
import {readStory,captionPhrases,planStory,narration,STORY_CHOICES} from '../runtime/story-file.js';

const text=readFileSync(new URL('../stories/the-refusal.txt',import.meta.url),'utf8');
const {story,problems}=readStory(text);
assert.deepEqual(problems,[]);
assert.equal(story.scenes[0].length,6);
assert.deepEqual(readStory('\uFEFF'+text.replace(/\r?\n/g,'\r\n').replace('close-up','Close Up')).story,story,'Notepad files and loose spelling work');

const offer=readStory(readFileSync(new URL('../stories/the-offer.txt',import.meta.url),'utf8'));
assert.deepEqual(offer.problems,[]);
const sheet=readFileSync(new URL('../stories/choices.txt',import.meta.url),'utf8').replace(/\s+/g,' ');
// View is left out of the page while side views are switched off.
for(const [key,list] of Object.entries(STORY_CHOICES)) if(key!=='style' && key!=='view') assert.ok(sheet.includes(`${key[0].toUpperCase()+key.slice(1)}: ${list.join(', ')}`),`choices.txt is out of date: ${key}`);

const says=(from,to,expected)=>{
  const r=readStory(text.replace(from,to));
  assert.equal(r.story,null);
  assert.ok(r.problems.some(p=>expected.test(p.message)),`${to}: ${JSON.stringify(r.problems)}`);
  return r.problems;
};
const [wrong]=says('fortress','forest',/I don't know the background "forest"\. Try: fortress/);
assert.equal(text.split(/\r?\n/)[wrong.line-1].trim(),'Background: fortress','points at the right line');
says('Mood: ','Moood: ',/I don't know the line "Moood"/);
says('6 seconds','600',/Try a number from 2 to 20/);
says(/ +Action:.*\n/,'',/no "Action" line/);
says('Scene 1','',/belongs under a scene/);
says('Mood:       serious','just serious',/Write it like this/);
says(/$/,'\nScene 2\n',/This scene has no "Shot" line/);
says('Scene 1','Scene 1\n  Drawing: garden.js',/doesn't use "Shot"/);
says('Scene 1','Scene 1\n  Drawing: ../x.js',/must be a file next to this story/);
says('Mood: ','Light: left\n  Mood: ',/written twice/);
says('close-up','two people',/needs a second person\. Add a line like: With: Frodo/);
says('close-up','two people\n  With: Sam',/already in this scene/);
says('Mood: ','With: Frodo\n  Mood: ',/only works in the shots: two people, split panel/);
says('raises hand to refuse','holds out an object',/Which object/);
says('raises hand to refuse','walks',/can't do "walks" in the shot "close-up"/);
says('Character:  Sam','Character:  Sauron',/Sauron can't do "raises hand to refuse"/);
says('Mood: ','Object: lantern\n  Mood: ',/"Object" only works with/);

assert.equal(readStory('').story,null);
assert.equal(readStory('Scene\nShot: wide\nCharacter: Sam\nBackground: village\nAction: walks').story.style,'rough brush','the usual style');
assert.equal(says('fortress','forest',/forest/).length+1,says(/fortress([^]*)serious/,'forest$1silly',/silly/).length,'reports every mistake at once');

assert.deepEqual(captionPhrases('',6),[]);
const long=captionPhrases('Sam could have taken the Ring. He saw a garden the size of a kingdom, and he put it down.',9);
assert.equal(long[0][0],0);
assert.ok(long.length>1 && long.every(([at,s],i)=>at<9 && (!i||at>long[i-1][0]) && s.split('\n').length<=2));

// Long sentences break where a speaker pauses, and no caption is only a word or two.
const captions=text=>captionPhrases(text,4).map(p=>p[1].replace('\n',' '));
assert.deepEqual(captions('Sam carried it for a while, then gave it back.'),['Sam carried it for a while,','then gave it back.']);
assert.deepEqual(captions('So Sauron gets his Ring back, because Frodo showed no mercy.'),['So Sauron gets his Ring back,','because Frodo showed no mercy.']);
assert.ok(captions("This time, Gollum isn't there to take it.").every(c=>c.length>=12));
// Larger captions get shorter, even lines.
const large=captionPhrases('Imagine he kills Gollum the night they meet.',4,19).map(p=>p[1]);
assert.deepEqual(large,['Imagine he\nkills Gollum','the night\nthey meet.']);
assert.ok(large.flatMap(p=>p.split('\n')).every(l=>l.length<=19));
says('fortress','mount doom',/The style "dark ink" doesn't have the background "mount doom" yet/);

// Scenes follow each other, and cut on the spoken words once there is a voice.
const two=readStory(text.replace('Length:     6 seconds','').replace(/$/,'\nScene 2\nDrawing: sun.js\nWords: He put it down.\n')).story;
assert.equal(narration(two),'Sam could have taken the Ring.\nHe put it down.');
const guess=planStory(two);
assert.equal(guess.voiced,false);
assert.equal(guess.scenes[1].start,guess.scenes[0].length);
const heard=[['Sam',.05],['could',.4],['have',.6],['taken',.8],['the',1.3],['Ring',1.5],['He',2.4],['put it',2.7],['down',3.2]].map(([text,start])=>({text,start,end:start+.2}));
const voiced=planStory(two,{words:heard,duration:3.6});
assert.equal(voiced.voiced,true);
assert.deepEqual(voiced.scenes.map(s=>[s.start,+s.length.toFixed(3)]),[[0,2.4],[2.4,1.2]]);
assert.deepEqual(voiced.scenes[0].phrases,[[0,'Sam could have\ntaken the Ring.']]);
assert.equal(planStory(two,{words:heard.slice(1),duration:3.6}).voiced,false,'a voice for other words is ignored');

const srv=await startStaticServer();
let browser;
try {
  browser=await launchHeadlessBrowser();
  const open=async(path,story)=>{
    const page=await browser.newPage();
    if(story!==undefined) await page.route(url=>url.pathname==='/test-story.txt',r=>r.fulfill({body:story,contentType:'text/plain'}));
    await page.goto(`${srv.baseUrl}/core/examples/${path}`);
    return page;
  };
  const frames=(page,times)=>page.evaluate(times=>times.map(t=>{window.seekTo(t);return document.querySelector('canvas').toDataURL();}),times);
  const ready=page=>page.waitForFunction(()=>window.READY);
  const silent=text.replace(/Words:.*/,'Words:'), times=[0,1,1.86,2.07,3.2,4.7,5.9];
  await Promise.all(['9:16','16:9'].map(async aspect=>{
    const q=`capture=1&aspect=${aspect}`;
    const pages=await Promise.all([open(`pop.html?${q}`),open(`story.html?${q}&story=/test-story.txt`,silent),open(`story.html?${q}`)]);
    await Promise.all(pages.map(ready));
    const [original,copy,worded]=await Promise.all(pages.map(p=>frames(p,times)));
    assert.ok(new Set(original).size===times.length,'frames differ over time');
    times.forEach((t,i)=>assert.ok(original[i]===copy[i],`${aspect} ${t}s matches the hand-coded scene`));
    assert.ok(worded.every((f,i)=>f!==copy[i]),'words appear');
    assert.ok((await frames(pages[2],[3.2]))[0]===worded[4],'replay matches');
  }));
  const bad=await open('story.html?capture=1&story=/test-story.txt',text.replace('fortress','forest'));
  await bad.waitForSelector('main');
  assert.match(await bad.textContent('main'),/Line \d+: I don't know the background "forest"/);
  assert.ok(!await bad.evaluate(()=>window.READY),'mistakes never reach the video');
  const mixed=await browser.newPage();
  await mixed.route(url=>url.pathname==='/test-story.txt',r=>r.fulfill({body:text.replace(/$/,'\nScene 2\nDrawing: sun.js\nWords: He put it down.\n')}));
  await mixed.route(url=>url.pathname==='/sun.js',r=>r.fulfill({contentType:'text/javascript',body:"export function draw(c,{t,W,H}){c.fillStyle='#ffca74';c.fillRect(0,0,W,H*Math.min(1,t));}"}));
  await mixed.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=9:16&story=/test-story.txt`);
  await ready(mixed);
  assert.deepEqual(await mixed.evaluate(()=>{window.seekTo(6.99);const p=[...window.STAGE.ctx.getImageData(5,5,1,1).data];return [p.slice(0,3),window.STAGE.meta.duration>7.9];}),[[255,202,116],true],'custom drawings play as scenes');
  const gone=await open('story.html?story=/core/stories/nope.txt');
  await gone.waitForSelector('main');
  assert.match(await gone.textContent('main'),/can't find this story file/);
  const keys=await bad.evaluate(async()=>{
    const m=await import('/core/runtime/taisho-story.js');
    const tables={style:m.STYLES,shot:m.SHOTS,character:m.CHARACTERS,background:m.BACKGROUNDS,object:m.OBJECTS,action:m.ACTIONS,mood:m.MOODS,light:m.LIGHTS,view:m.VIEWS,camera:(await import('/core/runtime/taisho-ink-shots.js')).CAMERAS,layout:(await import('/core/runtime/taisho-panels.js')).PRINT_PAGES};
    return Object.fromEntries(Object.entries(tables).map(([k,v])=>[k,Object.keys(v)]));
  });
  assert.deepEqual(keys,{...STORY_CHOICES},'every choice can be drawn');
  // Every person in every shot and action they are allowed, cycling through the other choices.
  const drawn=await bad.evaluate(async()=>{
    const {readStory,STORY_CHOICES:C}=await import('/core/runtime/story-file.js');
    const {playStory}=await import('/core/runtime/taisho-story.js');
    const used=new Set();let n=0;
    for(const shot of C.shot) for(const who of C.character) for(const action of C.action){
      const pick=key=>C[key][n%C[key].length], pair=['two people','split panel'].includes(shot);
      const lines=`Scene\nShot:${shot}\nCharacter:${who}\nAction:${action}\nBackground:${pick('background')}\nLight:${pick('light')}\n`
        +(pair?`With:${C.character[(C.character.indexOf(who)+1+n%6)%C.character.length]}\n`:'')+(action.startsWith('holds out')?`Object:${pick('object')}\n`:'')
        +(['Gollum','Sauron'].includes(who)?'':`Mood:${pick('mood')}\n`);
      const more=action==='surges up'?`Scene\nShot:low angle\nCharacter:${who}\nAction:${who==='Gandalf'?'raises staff':'raises sword'}\nBackground:village\n`:['medium','low angle'].includes(shot)&&!action.startsWith('raises s')?`Camera:${pick('camera')}\n`:'';
      // Newer poses exist only in the print style, which has light from the right.
      const story=readStory(`Style:dark ink\n${lines}`).story??readStory(`Style:retro print\n${lines.replace(/Light:.*\n/,'')}${more}`).story
        // Wide shots exist only in the older style, which has the first five places.
        ??readStory(`Style:dark ink\n`+lines.replace(/Background:.*/,`Background:${C.background[n%5]}`)).story;
      if(!story) continue;
      n++;document.body.replaceChildren();
      const stage=playStory(story);stage.seekTo(2.5);
      const p=stage.ctx.getImageData(0,0,stage.W,stage.H).data,seen=new Set();
      for(let k=0;k<p.length;k+=40004) seen.add(p[k]<<16|p[k+1]<<8|p[k+2]);
      if(seen.size<20) throw new Error(`Blank picture: ${shot}, ${who}, ${action}`);
      const s=story.scenes[0];for(const key of ['shot','character','action','background','mood','light','object','camera']) if(s[key]) used.add(`${key}:${s[key]}`);
    }
    return {n,missing:Object.entries(C).flatMap(([key,list])=>['style','view','layout'].includes(key)?[]:list.map(v=>`${key}:${v}`)).filter(v=>!used.has(v))};
  });
  assert.deepEqual(drawn.missing,[],'each choice was drawn at least once');
  console.log(`${drawn.n} combinations drawn`);
  console.log('Story file, plain mistakes, exact match with the coded scene, captions and replay passed');
} finally {
  await browser?.close();
  await srv.close();
}
