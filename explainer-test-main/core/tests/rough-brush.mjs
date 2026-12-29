import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
import {readStory,dealPages,STORY_CHOICES as C} from '../runtime/story-file.js';

// The style draws nothing of the other styles' cast, places or shots.
for(const f of ['../runtime/rough-brush.js','../runtime/rough-places.js','../runtime/rough-shots.js','../runtime/rough-panels.js','../characters/rough-cast.js','../characters/rough-shelob.js','../characters/rough-folk.js','../characters/rough-gandalf.js','../characters/rough-grip.js','../runtime/rough-lands.js']){
  const code=readFileSync(new URL(f,import.meta.url),'utf8');
  assert.doesNotMatch(code,/from '[^']*(lotr|taisho-ink|taisho-rig|taisho-backdrops|taisho-lost-edge|taisho-surge|taisho-panels)[^']*'/,`${f} uses an older drawing`);
  assert.doesNotMatch(code,/Math\.random|Date\.now|performance\.now|ctx\.filter|c\.filter/,`${f} must depend on time only`);
}
const scene=o=>'Style: rough brush\nScene\n'+Object.entries({Shot:'wide',Character:'Frodo',Background:'village',Action:'stays still',...o}).filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join('\n');
const refuses=(o,why)=>assert.match(readStory(scene(o)).problems.map(p=>p.message).join('\n'),why);
assert.deepEqual(readStory(scene({})).problems,[]);
// Everyone and everywhere a story can name is in this style
for(const who of C.character) assert.deepEqual(readStory(scene({Character:who})).problems,[],who);
for(const place of C.background) assert.deepEqual(readStory(scene({Background:place})).problems,[],place);
for(const who of ['Galadriel','Sauron','Gollum','Treebeard','King of the Dead']) refuses({Character:who,Action:'kneels'},/can't do "kneels"/);
refuses({Character:'Gandalf',Action:'kneels'},/Gandalf can't do "kneels"/);
refuses({Shot:'close-up',Action:'points'},/in the shot "close-up"/);
refuses({Shot:'two people'},/needs a second person/);
refuses({Action:'holds out an object'},/Which object/);
refuses({Layout:'eye duel'},/doesn't suit the shot "wide"/);
refuses({Layout:'film strip'},/Try: full page, middle strip/);
assert.equal(readStory(scene({}).replace(/^Style.*\n/,'')).story.style,'rough brush');
// Panels: two scenes at most, never in a row, never on the blow, and only when the story leaves them open.
const film=(n,more={})=>readStory('Style: rough brush\n'+Array.from({length:n},(_,i)=>scene({Shot:['wide','two people','close-up'][i%3],...(i%3===1?{With:'Sam'}:{}),...more[i]}).replace(/^Style.*\n/,'')).join('\n')).story;
for(let i=1;i<=9;i++){const pages=dealPages({...film(i),title:`Tale ${i}`}),on=pages.map(p=>p!=='full page');assert.ok(on.filter(Boolean).length===(i>=6?2:i>=3?1:0),`${i}: ${pages}`);assert.ok(on.every((v,j)=>!(v&&on[j+1])),'no two in a row');}
assert.equal(dealPages(film(3,{1:{Impact:'yes'}}))[1],'full page');
assert.deepEqual(dealPages(film(3,{0:{Layout:'corner inset'}})),['corner inset','full page','full page']);
refuses({Camera:'pans'},/remove this line/);

const srv=await startStaticServer(),aspects=['9:16','16:9'];let browser;
try{
  browser=await launchHeadlessBrowser();
  const all=[];let n=0;
  for(const shot of C.shot) for(const who of C.character) for(const action of C.action){
    const o={Shot:shot,Character:who,Action:action,Background:C.background[n%11],Mood:C.mood[n%C.mood.length],...(action.startsWith('holds out')?{Object:C.object[n%3]}:{}),...(shot==='two people'?{With:C.character[(C.character.indexOf(who)+1+n%8)%9]}:{}),...(n%3===0?{View:'side left'}:{})};
    if(readStory(scene(o)).story){all.push(scene(o));n++;}
  }
  // Every page with every shot it suits
  let pages=0;for(const shot of ['close-up','medium','wide','two people']) for(const page of C.layout) for(const who of ['Sam','Gandalf','Sauron','Treebeard']){const o={Shot:shot,Character:who,Layout:page,Background:C.background[pages%11],...(shot==='two people'?{With:['Frodo','Aragorn','Galadriel','Gollum','King of the Dead'][pages%5]}:{}),...(pages%5===0?{Impact:'yes'}:{})};if(readStory(scene(o)).story){all.push(scene(o));pages++;}}
  assert.equal(pages,84);
  assert.ok(n>=240,`only ${n} pictures are possible`);
  // Five parts for each format, side by side
  await Promise.all(aspects.flatMap(a=>[0,1,2,3,4].map(async half=>{
    const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(`${srv.baseUrl}/core/examples/story.html?capture=1&aspect=${a}`);await page.waitForFunction(()=>window.READY);
    const bad=await page.evaluate(async list=>{
      const {readStory}=await import('/core/runtime/story-file.js'),{playStory}=await import('/core/runtime/taisho-story.js'),out=[];
      const look=stage=>{const p=stage.ctx.getImageData(0,0,stage.W,stage.H).data;let h=2166136261;const seen=new Set();for(let i=0;i<p.length;i+=148){const v=p[i]<<16|p[i+1]<<8|p[i+2];h=Math.imul(h^v,16777619);if(i%2960===0) seen.add(v);}return [h,seen.size];};
      for(const text of list){document.body.replaceChildren();const stage=playStory(readStory(text).story);stage.seekTo(.7);const [one,c1]=look(stage);stage.seekTo(2.4);const [two,c2]=look(stage);stage.seekTo(.7);const [again]=look(stage);if(c1<60||c2<60) out.push(`blank: ${text}`);if(one===two) out.push(`frozen: ${text}`);if(one!==again) out.push(`does not replay: ${text}`);}
      return out;
    },all.filter((_,i)=>i%5===half));
    assert.deepEqual(bad,[],a);assert.deepEqual(errors,[]);await page.close();
  })));
  console.log(`${n} rough brush pictures and ${pages} manga pages drawn in both formats: none blank, none frozen, all replay exactly`);
}finally{await browser?.close();await srv.close();}
