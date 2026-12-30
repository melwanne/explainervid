import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {REPO_ROOT,isDirectCliRun,startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
import {impactAt,readStory,postText,planStory,dealPages,narration,TWO_PART_PAGES} from '../runtime/story-file.js';
import {planSounds,soundNotes} from '../audio/story-sounds.mjs';
import {settings,listVoices,findVoice,creditsLeft,speak} from '../audio/elevenlabs.mjs';
import {renderExplainer} from '../render/render-video.mjs';
import {readSketch,saveSketch,tooAlike,habits,walkNotes} from './story-sketch.mjs';
import {saveCast} from './story-cast.mjs';
import {measure,saveMotion} from './story-motion.mjs';
import {checkFigures,lines} from './story-checks.mjs';
import {paths,revision,approve as approveReview,run as runShort} from './produce-short.mjs';

const usage=`npm run story -- new <name>             Start a short: makes projects/<name>/story.txt
npm run story -- sketch <name>          Draw the rough layouts in projects/<name>/sketch.txt
npm run story -- cast <name>            Draw each new character large, from projects/<name>/cast.js
npm run story -- approve-cast <name> <code>  Approve that exact character sheet (required before "sheet")
npm run story -- sheet <name>           Make the sample sheet: script and storyboard
npm run story -- draft <name>           Make a small, silent moving draft of that sheet
npm run story -- approve <name> <code>  Approve that exact sheet
npm run story -- make <name>            Make the voice and the finished video
npm run story -- post <name>            Write its title and description again
npm run story -- voices                 List the voices in your ElevenLabs account (free)

The script is only sent to the voice service by "make", after approval.`;
const MARK='<!-- Made from story.txt by npm run story. Edit story.txt instead. -->';
const page=title=>`<!doctype html>
${MARK}
<meta charset="utf-8">
<title>${escape(title)}</title>
<body style="margin:0;background:#130f19">
<script type="module">
import {openStory} from '/core/runtime/story-page.js';
await openStory('./story.txt');
</script>
`;
function escape(text) {return text.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);}

export function storyPaths(id,root) {
  const p=paths(id,root);
  return {...p,story:path.join(p.dir,'story.txt'),sheet:path.join(p.out,'story-sheet.png'),
    sheetInfo:path.join(p.reports,'story-sheet.json'),checks:path.join(p.reports,'story-checks.json'),storyApproval:path.join(p.reports,'story-approval.json'),
    castFile:path.join(p.dir,'cast.js'),castImg:path.join(p.out,'cast.png'),
    castInfo:path.join(p.reports,'cast-sheet.json'),castApproval:path.join(p.reports,'cast-approval.json')};
}
const readJson=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const writeJson=(file,value)=>fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');

export function loadStory(p) {
  if(!fs.existsSync(p.story)) throw Error(`I can't find ${p.story}\nStart one with: npm run story -- new ${p.id}`);
  return checkStory(fs.readFileSync(p.story,'utf8'));
}
/** The story in this text, or an error that lists everything to fix. */
export function checkStory(text) {
  const {story,problems}=readStory(text);
  // A short is narrated throughout; a silent scene would be dead air.
  story?.scenes.forEach((s,i)=>{if(!s.words) problems.push({line:null,message:`Scene ${i+1} has no Words. Every scene in a short needs some.`});});
  // Shorts open straight to the point.
  const first=story?.scenes[0].words??'',asks=/\b(why|how|what if)\b/i.exec(first)?.[0]??(first.includes('?')?'?':null);
  if(asks) problems.push({line:null,message:`The first scene has "${asks}". Open with a plain statement, like: Frodo tried to give the Ring away.`});
  if(problems.length) throw Error(`Fix these in story.txt:\n${problems.map(x=>`- ${x.line?`Line ${x.line}: `:''}${x.message}`).join('\n')}`);
  return story;
}

/** Writes the two files the shorts runner needs. Never replaces a hand-made page. */
export function writeSources(p,story) {
  if(fs.existsSync(p.target) && !fs.readFileSync(p.target,'utf8').includes(MARK))
    throw Error(`${p.target} was made by hand, so I won't replace it. Use another name for this story.`);
  fs.writeFileSync(p.target,page(story.title));
  fs.writeFileSync(p.script,narration(story)+'\n');
}

/** Identifies one exact sheet: the story, its drawings, the engine and the pictures. */
export function sheetCode(p) {
  return createHash('sha256').update(revision(p,{speech:false})).update(fs.readFileSync(p.sheet)).digest('hex').slice(0,8);
}
export function currentSheet(p,approved=false) {
  if(!fs.existsSync(p.sheetInfo)||!fs.existsSync(p.sheet)) throw Error(`Make the sample sheet first: npm run story -- sheet ${p.id}`);
  const code=sheetCode(p);
  if(readJson(p.sheetInfo).code!==code) throw Error(`Something changed since the sample sheet. Make a new one: npm run story -- sheet ${p.id}`);
  if(approved && (!fs.existsSync(p.storyApproval)||readJson(p.storyApproval).code!==code))
    throw Error(`This sheet isn't approved yet. If you're happy with it: npm run story -- approve ${p.id} ${code}`);
  return code;
}
export function approveSheet(p,code) {
  if(currentSheet(p)!==code) throw Error('That code is not for the current sample sheet.');
  writeJson(p.storyApproval,{code,date:new Date().toISOString()});
}

/** Identifies one exact character sheet: cast.js, any local *-art.js modules, and cast.png. */
export function castCode(p) {
  const h=createHash('sha256').update(fs.readFileSync(p.castFile)).update(fs.readFileSync(p.castImg));
  if(fs.existsSync(p.dir)){
    for(const f of fs.readdirSync(p.dir).filter(n=>n.endsWith('-art.js')).sort()) h.update(f).update(fs.readFileSync(path.join(p.dir,f)));
  }
  return h.digest('hex').slice(0,8);
}
export function currentCast(p,approved=false) {
  if(!fs.existsSync(p.castFile)) return null;
  if(!fs.existsSync(p.castInfo)||!fs.existsSync(p.castImg)) throw Error(`Make the character sheet first and get it approved before the storyboard:\n  npm run story -- cast ${p.id}`);
  const code=castCode(p);
  if(readJson(p.castInfo).code!==code) throw Error(`A character changed since the last character sheet. Make a new one and get it approved before the storyboard:\n  npm run story -- cast ${p.id}`);
  if(approved && (!fs.existsSync(p.castApproval)||readJson(p.castApproval).code!==code))
    throw Error(`The character sheet isn't approved yet. Show ${p.castImg} to the user first, and only after they approve it:\n  npm run story -- approve-cast ${p.id} ${code}`);
  return code;
}
export function approveCast(p,code) {
  if(!fs.existsSync(p.castFile)) throw Error(`No cast.js found in ${p.dir}`);
  if(currentCast(p)!==code) throw Error('That code is not for the current character sheet.');
  writeJson(p.castApproval,{code,date:new Date().toISOString()});
}

/** The compositions of the latest shorts, newest first. Each short's sketch step saves its own in out/shots.json. */
export function earlierShots(p,most=5) {
  const root=path.dirname(p.dir),own=path.basename(p.dir);
  return fs.readdirSync(root).filter(id=>id!==own).flatMap(name=>{const file=path.join(root,name,'out','shots.json');return fs.existsSync(file)?[{name,file,when:fs.statSync(file).mtimeMs}]:[];})
    .sort((a,b)=>b.when-a.when).slice(0,most).map(({name,file})=>({name,shots:readJson(file)}));
}
/** Every new character on its own, before any scene is drawn. */
async function cast(p) {
  const file=p.castFile,out=p.castImg;
  if(!fs.existsSync(p.dir)) throw Error(`Start the short first: npm run story -- new ${p.id}`);
  if(!fs.existsSync(file)){fs.copyFileSync(path.join(REPO_ROOT,'core','stories','cast-starter.js'),file);return console.log(`Edit ${file}: each new character, its hardest poses and close-ups. Then run this again.`);}
  fs.mkdirSync(p.out,{recursive:true});fs.mkdirSync(p.reports,{recursive:true});
  const names=await saveCast('/'+path.relative(REPO_ROOT,file).split(path.sep).join('/'),out);
  const code=castCode(p);
  writeJson(p.castInfo,{code,names,made:new Date().toISOString()});
  console.log(`Character sheet of ${names.join(', ')}: ${out}\nPresent this image to the user for approval (and suggest any anatomy/style improvements) BEFORE rendering the storyboard.\nOnly after they approve it:\n  npm run story -- approve-cast ${p.id} ${code}`);
}
/** Rough grey layouts, before anything is drawn properly. */
async function sketch(p) {
  const file=path.join(p.dir,'sketch.txt'),out=path.join(p.out,'sketch.png');
  if(!fs.existsSync(p.dir)) throw Error(`Start the short first: npm run story -- new ${p.id}`);
  if(!fs.existsSync(file)){fs.copyFileSync(path.join(REPO_ROOT,'core','stories','sketch-starter.txt'),file);return console.log(`Edit ${file}, one rough layout per scene. Then run this again.`);}
  const {scenes,problems}=readSketch(fs.readFileSync(file,'utf8'));
  if(problems.length) throw Error(`Fix these in sketch.txt:\n${problems.map(x=>`- ${x}`).join('\n')}`);
  fs.mkdirSync(p.out,{recursive:true});await saveSketch(scenes,out);
  console.log(`Rough layouts: ${out}`);
  const same=tooAlike(scenes);console.log(same.length?`Change these first:\n${same.map(x=>`- ${x}`).join('\n')}`:'No two compositions are too alike.');
  const shots=scenes.map(s=>Object.values(s.shot)),again=habits(shots,earlierShots(p));
  writeJson(path.join(p.out,'shots.json'),shots);
  if(again.length) console.log(`Like an earlier short. Change it unless the story needs it:\n${again.map(x=>`- ${x}`).join('\n')}`);
}

/** Joined hands, clear faces and held poses, checked by plain code. It only advises: nothing it finds, or fails at, stops a video. */
async function figureChecks(p,story,log=line=>console.log(line)) {
  if(story.style!=='rough brush') return;
  try{
    const found=await checkFigures('/'+path.relative(REPO_ROOT,p.target).split(path.sep).join('/'));
    writeJson(p.checks,{when:new Date().toISOString(),found});sayChecks(found,log);
  }catch(e){fs.rmSync(p.checks,{force:true});log(`Note: the hands, faces and poses couldn't be checked: ${e.message}`);}
}
export function sayChecks(found,log=line=>console.log(line)) {
  log(found.length?`Look at these before the critic does. Fix them, or write what is wanted in that scene, like "Meant: ${found[0].kind}":\n${lines(found).map(x=>`- ${x}`).join('\n')}`:'Hands, faces and held poses: nothing found.');
}
/** Loud sounds that a softly spoken word would hide. Needs the finished voice. */
export function quietCues(p) {
  const voice=path.join(p.out,'voice.wav'),sounds=path.join(p.out,'sounds.json');if(!fs.existsSync(voice)||!fs.existsSync(sounds)) return [];
  const {scenes}=planStory(loadStory(p),readJson(path.join(p.out,'captions.json'))),{words}=readJson(path.join(p.out,'captions.json'));
  return JSON.parse(execFileSync('python',[path.join(REPO_ROOT,'core','audio','cue_check.py'),'--voice',voice,'--sounds',sounds],{encoding:'utf8',windowsHide:true})).flatMap(({name,t,better})=>{
    const i=Math.max(0,scenes.findLastIndex(s=>s.start<=t+1e-3)),s=scenes[i],at=v=>`${Math.round(100*(v-s.start)/s.length)}%`,word=words.find(w=>w.start<=t+.12&&w.end>=t);
    if(s.meant?.includes('quiet sound')) return [];
    return [`Scene ${i+1}: "${name}" at ${at(t)} (${t.toFixed(1)} s) falls on ${word?`the soft word "${word.text}"`:'soft speech'} and will hardly be heard. ${better!==null&&better>=s.start&&better<s.start+s.length?`At ${at(better)} it would be: move the blow in the drawing there too.`:'No moment close by is better: change the words, add a pause, or leave it.'}`];
  });
}
function cueChecks(p) {
  try{const found=quietCues(p);console.log(found.length?`Sounds the voice will hide:\n${found.map(x=>`- ${x}`).join('\n')}`:'Every important sound can be heard beside the voice.');}
  catch(e){console.log(`Note: the sounds couldn't be checked against the voice: ${e.message.split('\n')[0]}`);}
}
/** Rows of close frames, and a note about scenes that hardly move. */
async function showMotion(p,video,name) {
  const captions=path.join(p.out,'captions.json'),plan=planStory(loadStory(p),fs.existsSync(captions)?readJson(captions):undefined),out=path.join(p.out,name);
  await saveMotion(video,plan.scenes,out);
  const calm=measure(video,plan.scenes).flatMap((v,i)=>v<2.8?[i+1]:[]);
  console.log(`Frames of every scene: ${out}\n${calm.length?`Scenes that move little: ${calm.join(', ')}. Fine for a quiet line; otherwise give someone in it something to do.`:'Every scene moves.'}`);
}
/** A small, silent copy of the short as the current sheet has it, to judge movement before approval. */
async function draft(p) {
  currentSheet(p);
  const file=path.join(p.out,'draft.mp4');let shown=0;
  await renderExplainer({target:p.target,aspect:'9:16',fps:15,scale:.4,outMp4:file,silentPreview:true,onProgress:line=>{const [a,b]=line.match(/\d+/g).map(Number);if(a/b>=shown){console.log(`Draft ${Math.round(100*a/b)}%`);shown+=.25;}}});
  console.log(`Moving draft: ${file}`);
  await showMotion(p,file,'draft-motion.png');
  if(fs.existsSync(p.checks)) sayChecks(readJson(p.checks).found);
}

/** Moves finished or outdated files aside. Nothing is deleted. */
export function setAside(p,names) {
  const found=names.filter(n=>fs.existsSync(path.join(p.out,n)));
  if(!found.length) return null;
  const dir=path.join(p.out,'earlier',new Date().toISOString().replace(/[:.]/g,'-'));
  fs.mkdirSync(dir,{recursive:true});
  for(const n of found) fs.renameSync(path.join(p.out,n),path.join(dir,n));
  return dir;
}

/** Writes out/post.txt: the title and description to paste when posting. */
export function writePost(p) {
  const file=path.join(p.out,'post.txt'),text=postText(loadStory(p));
  fs.mkdirSync(p.out,{recursive:true});fs.writeFileSync(file,text);
  return {file,text};
}

/** High-retention Shorts benchmark target: 19 to 21 seconds. */
const GOAL={from:19,to:21};
const seconds=n=>`${n.toFixed(1)}s`;
function sheetHtml(story,plan,shots,voice) {
  const sounds=planSounds(plan)?.scenes,heard=i=>[sounds[i].place&&`${sounds[i].place} in the background`,...sounds[i].cues.map((c,k)=>`${c} at ${sounds[i].at[k].toFixed(1)} s`)].filter(Boolean).join(', ')||'none';
  const blow=s=>s.impact?`impact frame at ${seconds(s.start+impactAt(s))}`:null;
  const about=s=>s.drawing?[`Custom drawing: ${s.drawing}`,blow(s)].filter(Boolean).join(' · '):[s.shot,s.layout?`page: ${s.layout}`:null,s.with?`${s.character} and ${s.with}`:s.character,s.object?`${s.action}: ${s.object}`:s.action,s.background,s.mood,s.camera?`camera ${s.camera}`:null,s.cut?'cut on the move':null,`light from the ${s.light}`,blow(s)].filter(Boolean).join(' · ');
  const words=narration(story).split(/\s+/).length;
  return `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1500px;padding:56px;background:#17111c;color:#fff6e2;font:22px/1.45 Georgia,serif}
h1{font-size:46px;line-height:1.15;text-wrap:balance}h2{font-size:26px;color:#ffca74;margin:44px 0 14px}.sub{color:#b9a9b5;margin-top:8px}
ol{padding-left:34px}li{margin:8px 0;max-width:62ch}li::marker{color:#ffca74}
.grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:36px 28px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pair img{width:100%;display:block}
.no{color:#ffca74;margin:10px 0 2px}.about{color:#b9a9b5;font-size:18px;margin-top:4px}</style>
<h1>${escape(story.title)}</h1><p class="sub">${plan.scenes.length} scenes · ${words} words · ${plan.voiced?'':'about '}${seconds(plan.duration)}${plan.voiced?'':' (estimated until the voice is made)'} · Voice: ${escape(voice)}</p>
<h2>Title and description</h2><p style="white-space:pre-line;max-width:70ch">${escape(postText(story))}</p>
<h2>Voiceover script</h2><ol>${story.scenes.map(s=>`<li>${escape(s.words)}</li>`).join('')}</ol>
<h2>Storyboard</h2><div class="grid">${plan.scenes.map((s,i)=>`<section><div class="pair">${shots[i].map(src=>`<img src="${src}">`).join('')}</div>
<p class="no">Scene ${i+1} · ${seconds(s.start)} to ${seconds(s.start+s.length)}</p><p>${escape(s.words)}</p><p class="about">${escape(about(s))}</p>${sounds?`<p class="about">Sounds: ${escape(heard(i))}</p>`:''}</section>`).join('')}</div>`;
}

/** Another short with exactly the same page layouts, if there is one. */
export function sameMix(p,story) {
  const mix=s=>dealPages(s).join('|'),mine=mix(story),root=path.dirname(p.dir);
  if(!dealPages(story).some(l=>l&&l!=='full page')) return null;
  return fs.readdirSync(root).find(id=>{
    const file=path.join(root,id,'story.txt');
    if(id===path.basename(p.dir)||!fs.existsSync(file)) return false;
    const other=readStory(fs.readFileSync(file,'utf8')).story;
    return other&&mix(other)===mine;
  })??null;
}

/** Manga panels are kept for one or two moments that need them. */
export function panelNotes(scenes) {
  const split=scenes.flatMap((s,i)=>s.layout&&s.layout!=='full page'?[i+1]:[]),notes=[],row=split.find(n=>split.includes(n+1));
  if(split.length>2) notes.push(`${split.length} scenes are split into manga panels (${split.join(', ')}). Keep the one or two that need it, and write "Layout: full page" on the rest.`);
  else if(row) notes.push(`scenes ${row} and ${row+1} both have manga panels. Put a full page between them.`);
  return notes;
}

/** Who will speak: a voice already made for these words, the user's ElevenLabs voice, or the free one. */
async function chooseVoice(p,story,s=settings()) {
  const captions=path.join(p.out,'captions.json');
  if(fs.existsSync(captions)){
    const made=readJson(captions);
    if(planStory(story,made).voiced) return {label:`${made.voice}, already made`,voice:null,ready:true};
  }
  if(!s.key) return {label:'William (free Edge voice)',voice:null};
  const voice=await findVoice(s);
  return {label:`${voice.name} (ElevenLabs)`,voice};
}

export async function sheet(p,log=line=>console.log(line)) {
  if(fs.existsSync(p.castFile)) currentCast(p,true);
  else log(`Note: no cast.js found. If this short introduces any new character, create projects/${p.id}/cast.js, run "npm run story -- cast ${p.id}", and get user approval before rendering the storyboard.`);
  const story=loadStory(p),twin=sameMix(p,story);
  if(twin) throw Error(`This short has the same page layouts as "${twin}". Add a line at the top of story.txt: Mix: ${(story.mix??1)+1}`);
  const {label,voice,ready=false}=await chooseVoice(p,story);
  fs.mkdirSync(p.out,{recursive:true});fs.mkdirSync(p.reports,{recursive:true});
  writeSources(p,story);
  const srv=await startStaticServer();
  let browser,plan;
  try{
    browser=await launchHeadlessBrowser();
    const view=await browser.newPage({viewport:{width:540,height:960}}),errors=[];
    view.on('pageerror',e=>errors.push(e.message));
    await view.goto(`${srv.baseUrl}/projects/${p.id}/index.html?capture=1&aspect=9:16`);
    await view.waitForFunction(()=>window.READY||document.querySelector('main'),null,{timeout:60000}).catch(()=>{});
    if(!await view.evaluate(()=>window.READY)) throw Error(`The story didn't load:\n${errors.join('\n')}`);
    plan=await view.evaluate(()=>window.STAGE.story);
    const {missing}=soundNotes(plan);
    if(missing.length) throw Error(`Scene ${missing.join(', ')}: a hand-drawn scene needs a Sound line, so its important actions are heard. Name each one at the moment it is seen, like: Sound: axe chop at 25%, tree crash at 74%. Write "Sound: none" only if nothing important happens.`);
    // Warm up each scene once so any hybrid illustrated keyframes finish loading before capture.
    await view.evaluate(async scenes=>{
      for(const s of scenes) window.seekTo(s.start+s.length*.12);
      if(window.__HYBRID_PENDING?.length) await Promise.all(window.__HYBRID_PENDING);
    },plan.scenes);
    // Two moments per scene: as it opens, and once the action has landed.
    const shots=await view.evaluate(scenes=>scenes.map(s=>(s.action==='surges up'?[.36,1-.55/s.length]:[.12,.62]).map(u=>{
      window.seekTo(s.start+s.length*u);
      const small=document.createElement('canvas');small.width=432;small.height=768;
      const c=small.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(window.STAGE.canvas,0,0,432,768);
      return small.toDataURL('image/jpeg',.9);
    })),plan.scenes);
    if(errors.length) throw Error(errors.join('\n'));
    await view.close();
    const paper=await browser.newPage({viewport:{width:1500,height:1000}});
    await paper.setContent(sheetHtml(story,plan,shots,label),{waitUntil:'load'});
    await paper.screenshot({path:p.sheet,fullPage:true});
  }finally{await browser?.close();await srv.close();}
  const code=sheetCode(p);
  writeJson(p.sheetInfo,{code,title:story.title,duration:plan.duration,scenes:plan.scenes.length,label,characters:narration(story).length,voice,ready,made:new Date().toISOString()});
  log(`Sample sheet: ${p.sheet}`);
  if(voice){
    const left=await creditsLeft(settings());
    log(`Voice: ${label}, model ${voice.model}. "make" sends the ${narration(story).length}-character script to your ElevenLabs account and uses its credits${left===null?'':` (${left} left)`}.`);
  }else log(`Voice: ${label}.`);
  if(plan.duration<GOAL.from||plan.duration>GOAL.to) log(`Note: this runs about ${seconds(plan.duration)}. Aim for ${GOAL.from} to ${GOAL.to} seconds (52 to 62 words over 7 to 8 scenes) for peak Shorts retention.`);
  if(!story.description) log('Note: no Description line, so the post would repeat the script. Add one at the top of story.txt.');
  for(const note of soundNotes(plan).notes) log(`Note: ${note}`);
  for(const note of panelNotes(plan.scenes)) log(`Note: ${note}`);
  for(const note of walkNotes(plan.scenes.flatMap((s,i)=>s.drawing?[{n:i+1,code:fs.readFileSync(path.join(p.dir,s.drawing),'utf8')}]:[]))) log(`Note: ${note}`);
  const pages=plan.scenes.map(s=>s.layout).filter(l=>l&&l!=='full page'),again=[...new Set(pages.filter((l,i)=>pages.indexOf(l)<i))];
  if(again.length) log(`Note: used more than once: ${again.join(', ')}. Change a scene's Layout or Shot unless the repeat is on purpose.`);
  const twos=pages.filter(l=>TWO_PART_PAGES.includes(l));
  if(twos.length>1) log(`Note: ${twos.length} two-part pages: ${twos.join(', ')}. Keep one at most; try a page with more panels.`);
  const hookWords=plan.scenes[0].words.trim().split(/\s+/).filter(Boolean).length;
  if(plan.scenes[0].length>2.4||hookWords>7) log(`Note: opening hook is ${hookWords} words (${seconds(plan.scenes[0].length)}). Aim for ≤ 7 words (~1.8–2.4s) straight into physical action at 0.0s.`);
  if(/\b(did not|didn't|was not|wasn't|never)\b/i.test(plan.scenes[0].words)) log(`Note: opening hook uses a negation ("${plan.scenes[0].words}"). Lead with immediate physical action or contrast instead of telling what didn't happen.`);
  plan.scenes.forEach((s,i)=>{if(s.length<1.6) log(`Note: scene ${i+1} is only about ${seconds(s.length)}. A few more words would let the action land.`);
    if(s.length>3.2) log(`Note: scene ${i+1} lasts about ${seconds(s.length)}. Aim for 2.0–2.8s per beat to keep visual escalation tight.`);});
  const last=plan.scenes.at(-1);
  if(last&&last.length>2.8) log(`Note: final scene lasts ${seconds(last.length)}. Trim or punch up the ending (≤ 2.6s) to prevent the final-2-second retention drop.`);
  await figureChecks(p,story,log);
  log(`Look at the script and every picture. Only if you're happy with it:\n  npm run story -- approve ${p.id} ${code}`);
}

/** Writes the sounds that go with the finished voice. A mix made with other sounds is moved aside. */
export function writeSounds(p) {
  const captions=path.join(p.out,'captions.json'),file=path.join(p.out,'sounds.json');
  if(!fs.existsSync(captions)) return false;
  const sounds=planSounds(planStory(loadStory(p),readJson(captions))),text=sounds?JSON.stringify(sounds,null,2)+'\n':null;
  if(text===(fs.existsSync(file)?fs.readFileSync(file,'utf8'):null)) return false;
  setAside(p,['mix.wav','sounds.json']);
  if(text) fs.writeFileSync(file,text);
  return true;
}

/** Puts silence into a finished voice, a 16-bit WAV, at each [second, seconds], in order of time. */
export function padWav(wav,gaps) {
  let at=12;while(wav.toString('latin1',at,at+4)!=='data'){at+=8+wav.readUInt32LE(at+4)+(wav.readUInt32LE(at+4)&1);if(at>wav.length-8) throw Error('This voice file has no sound in it');}
  const rate=wav.readUInt32LE(24),frame=wav.readUInt16LE(32),from=at+8,end=Math.min(wav.length,from+wav.readUInt32LE(at+4)),parts=[];let last=from;
  for(const [when,long] of gaps){const cut=Math.min(end,from+Math.round(when*rate)*frame);parts.push(wav.subarray(last,cut),Buffer.alloc(Math.round(long*rate)*frame));last=cut;}
  const sound=Buffer.concat([...parts,wav.subarray(last,end)]),head=Buffer.from(wav.subarray(0,from));head.writeUInt32LE(sound.length,at+4);head.writeUInt32LE(from-8+sound.length,4);
  return Buffer.concat([head,sound]);
}
/** Adds the silences "Pause after" asks for. The voice as it was recorded is kept, so changing a pause costs nothing. */
export function addPauses(p) {
  const f=n=>path.join(p.out,n);if(!fs.existsSync(f('captions.json'))) return false;
  const story=loadStory(p),want=story.scenes.map(s=>s.pause??0),now=readJson(f('captions.json'));
  if(JSON.stringify(now.pauses??want.map(()=>0))===JSON.stringify(want)&&(now.held||!now.pauses)) return false;
  if(!now.pauses) for(const n of ['voice.wav','captions.json']) fs.copyFileSync(f(n),f(`plain-${n}`));
  const data=readJson(f('plain-captions.json')),{scenes}=planStory(story,data),gaps=[];
  scenes.forEach((s,i)=>{if(!want[i]) return;const next=s.start+s.length,said=data.words.filter(w=>w.start<next-.001).at(-1).end;gaps.push([i===scenes.length-1?data.duration:(Math.min(said,next)+next)/2,want[i]]);});
  const move=t=>+(t+gaps.reduce((a,[when,long])=>a+(t>=when-1e-6?long:0),0)).toFixed(3),shift=w=>({...w,start:move(w.start),end:move(w.end-.002)+.002,...(w.words?{words:w.words.map(shift)}:{})});
  setAside(p,['mix.wav','sounds.json']);fs.writeFileSync(f('voice.wav'),padWav(fs.readFileSync(f('plain-voice.wav')),gaps));
  writeJson(f('captions.json'),{...data,pauses:want,held:gaps.map(([when,long],i)=>{const start=when+gaps.slice(0,i).reduce((a,g)=>a+g[1],0);return {start:+start.toFixed(3),end:+(start+long).toFixed(3)};}),duration:+(data.duration+gaps.reduce((a,g)=>a+g[1],0)).toFixed(3),words:data.words.map(shift),cues:data.cues.map(shift)});
  return true;
}

/** The voice, captions, sounds and mix for an approved sheet. Returns the sheet's code. */
export async function makeVoice(p) {
  loadStory(p);
  const code=currentSheet(p,true);
  // A voice made for earlier words, or an earlier video, is kept in out/earlier.
  const captions=path.join(p.out,'captions.json'),speech=['voice.wav','captions.json','captions.srt','mix.wav','sounds.json','plain-voice.wav','plain-captions.json'];
  const old=fs.existsSync(captions)&&!planStory(loadStory(p),readJson(captions)).voiced?setAside(p,speech):null;
  if(old) console.log(`The words changed, so the earlier voice moved to ${old}`);
  // The voice is the one named on the approved sheet, even if .env changed since.
  const {voice,ready}=readJson(p.sheetInfo);
  if(ready&&!fs.existsSync(captions)) throw Error(`The voice this sheet was approved with is gone. Make a new sample sheet: npm run story -- sheet ${p.id}`);
  if(voice&&!fs.existsSync(captions)){
    const {reused,times}=await speak(settings(),{voice,text:narration(loadStory(p)),out:p.out});
    console.log(reused?`Reused the saved ${voice.name} recording. No credits spent.`:`${voice.name} recorded the script.`);
    if(times) console.log(times.corrected?`ElevenLabs' word times were up to ${times.drift}s off, so they were worked out again here. No credits spent.`
      :`Note: ElevenLabs' word times are up to ${times.drift}s off and couldn't be corrected on this computer. Captions may not match the voice.`);
  }
  addPauses(p);writeSounds(p);
  await runShort(['prepare',p.id,...(fs.existsSync(captions)?[]:['--edge'])]);
  addPauses(p);
  // A voice made just now is timed only after that step, so its sounds are added in a second mix.
  if(writeSounds(p)) await runShort(['prepare',p.id]);
  return code;
}

async function make(p) {
  currentSheet(p,true);
  const video=setAside(p,[path.basename(p.master),path.basename(p.poster)]);
  if(video) console.log(`The earlier video moved to ${video}`);
  console.log('1/3 Voice');
  const code=await makeVoice(p);
  // The voice has set new times: say what they broke now, before the long render
  cueChecks(p);await figureChecks(p,loadStory(p));
  console.log('2/3 Checks');
  await runShort(['review',p.id]);
  // The approved sheet covers this video only if nothing but the voice was added since.
  if(currentSheet(p,true)!==code) throw Error('Something changed while the video was being made. Make a new sample sheet.');
  approveReview(p,readJson(p.review).id);
  console.log('3/3 Video');
  await runShort(['render',p.id]);
  await showMotion(p,p.master,'motion.png');
  const post=writePost(p);
  console.log(`Finished video: ${p.master}\nTitle and description: ${post.file}\n\n${post.text}`);
}

function start(p) {
  if(fs.existsSync(p.dir)) throw Error(`projects/${p.id} already exists. Pick another name.`);
  fs.mkdirSync(p.dir,{recursive:true});
  fs.copyFileSync(path.join(REPO_ROOT,'core','stories','starter.txt'),p.story);
  console.log(`Edit ${p.story}\nEvery choice is listed in ${path.join(REPO_ROOT,'core','stories','choices.txt')}\nThen: npm run story -- sheet ${p.id}`);
}

async function voices() {
  const s=settings(),all=await listVoices(s),left=await creditsLeft(s);
  for(const v of all) console.log(`${v.id}  ${v.name}${v.about?`  (${v.about})`:''}`);
  console.log(`${all.length} voices.${left===null?'':` ${left} credits left.`} Chosen: ${s.voice||'none yet. Add ELEVENLABS_VOICE=<name> to the .env file.'}`);
}

export async function run([stage,id,code,...extra]) {
  if(!stage||stage==='--help') return console.log(usage);
  if(stage==='voices'&&id===undefined) return voices();
  const needsCode=stage==='approve'||stage==='approve-cast';
  if(!['new','sketch','cast','approve-cast','sheet','draft','approve','make','post'].includes(stage)||!id||extra.length||needsCode!==(code!==undefined)) throw Error(usage);
  const p=storyPaths(id);
  if(stage==='new') return start(p);
  if(stage==='sketch') return sketch(p);
  if(stage==='cast') return cast(p);
  if(stage==='approve-cast'){approveCast(p,code);return console.log(`Characters approved. Now you can render the storyboard:\n  npm run story -- sheet ${id}`);}
  if(stage==='sheet') return sheet(p);
  if(stage==='draft') return draft(p);
  if(stage==='make') return make(p);
  if(stage==='post'){const {file,text}=writePost(p);return console.log(`${file}\n\n${text}`);}
  loadStory(p);approveSheet(p,code);
  console.log(`Approved. To make the voice and video:\n  npm run story -- make ${id}`);
}
if(isDirectCliRun(import.meta.url)) run(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
