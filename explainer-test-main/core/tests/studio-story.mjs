// Studio's story steps, with the slow parts (browser, voice, encoder) replaced by stand-ins.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {storyPaths,sheetCode,writeSources,checkStory} from '../scripts/story.mjs';
import {saveStory,storyInfo,makeStoryVideo} from '../studio/story-studio.mjs';
import {REPO_ROOT} from '../render/server.mjs';

const text=(title='A test',extra='')=>`Title: ${title}\nScene\nShot: close-up\nCharacter: Sam\nBackground: village\nAction: stays still\n${extra}Words: Sam gave it back.\n`;
function root(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'studio-story-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for(const n of ['runtime','characters','environments','render']) fs.mkdirSync(path.join(dir,'core',n),{recursive:true});
  return dir;
}
function withSheet(dir) {
  const {p}=saveStory(text(),null,dir);
  fs.mkdirSync(p.out,{recursive:true});fs.mkdirSync(p.reports,{recursive:true});
  writeSources(p,checkStory(text()));fs.writeFileSync(p.sheet,'picture');
  const code=sheetCode(p);
  fs.writeFileSync(p.sheetInfo,JSON.stringify({code,title:'A test',duration:3,scenes:1,label:'Arthur',characters:17,voice:{id:'a'}}));
  return {p,code};
}

test('a new story never replaces a project, an edit keeps its name, and mistakes save nothing',t=>{
  const dir=root(t);
  assert.equal(saveStory(text(),null,dir).p.id,'a-test');
  assert.equal(saveStory(text(),null,dir).p.id,'a-test-2');
  assert.equal(saveStory(text('Renamed'),'a-test',dir).p.id,'a-test');
  assert.match(storyInfo('a-test',dir).text,/Renamed/);
  assert.throws(()=>saveStory(text().replace('village','forest'),null,dir),/don't know the background/);
  assert.throws(()=>saveStory(text(),'gone',dir),/no longer on this server/);
  assert.throws(()=>saveStory(text(),'../escape',dir),/project slug/);
  assert.throws(()=>saveStory('Title: D\nScene\nDrawing: garden.js\nWords: Sam gave it back.\n',null,dir),/own computer/);
  assert.deepEqual(fs.readdirSync(path.join(dir,'projects')).sort(),['a-test','a-test-2']);
});

test('the sheet is shown only while it matches; Studio status changes do not cancel it',t=>{
  const {p,code}=withSheet(root(t));
  fs.writeFileSync(path.join(p.dir,'meta.json'),'{"status":"rendering"}');
  const {sheet}=storyInfo(p.id,p.root);
  assert.equal(sheet.code,code);
  assert.equal(sheet.usesCredits,true);
  fs.writeFileSync(p.story,text('Changed'));
  assert.equal(storyInfo(p.id,p.root).sheet,null);
  assert.equal(storyInfo('missing',p.root),null);
});

test('only an approved, unchanged story is published, and an earlier video is kept',async t=>{
  const {p,code}=withSheet(root(t)),steps=[];
  const tools={log(){},runProc:async(_,a)=>steps.push(a[1]),readcheck:async()=>steps.push('check'),
    encode:async(_,out)=>{steps.push('encode');fs.writeFileSync(out,'new');},size:{width:720,height:1280,fps:24}};
  fs.writeFileSync(p.master,'old');
  await assert.rejects(makeStoryVideo(p,'wrong',tools),/not for the current/);
  assert.deepEqual(steps,[]);
  await assert.rejects(makeStoryVideo(p,code,{...tools,runProc:async(_,a)=>{if(a[1]==='verify') throw Error('bad video');}}),/bad video/);
  assert.equal(fs.readFileSync(p.master,'utf8'),'old');
  steps.length=0;
  await makeStoryVideo(p,code,tools);
  assert.deepEqual(steps,['voice','check','encode','verify']);
  assert.equal(fs.readFileSync(p.master,'utf8'),'new');
  const earlier=path.join(p.out,'earlier');
  assert.equal(fs.readFileSync(path.join(earlier,fs.readdirSync(earlier)[0],'short-9x16.mp4'),'utf8'),'old');
});

test('the server hides private files and guards paid voices',async t=>{
  const port=20000+Math.floor(process.pid%20000);
  const child=spawn(process.execPath,['core/studio/server.mjs'],{cwd:REPO_ROOT,windowsHide:true,stdio:['ignore','pipe','inherit'],
    env:{...process.env,PORT:String(port),HOST:'127.0.0.1',RENDER_PROFILE:'economy',STUDIO_PASSWORD:'',ELEVENLABS_API_KEY:'pretend'}});
  t.after(()=>child.kill());
  await new Promise((ok,no)=>{child.stdout.on('data',d=>String(d).includes('running at')&&ok());child.on('exit',no);});
  const base=`http://127.0.0.1:${port}`,status=async(url,o)=>(await fetch(base+url,o)).status;
  for(const file of ['/.env','/%2eenv','/core/..%2f.env','/.git/config','/..%2f']) assert.ok([403,404].includes(await status(file)),file);
  assert.equal(await status('/core/stories/choices.txt'),200);
  const config=await (await fetch(base+'/api/config')).json();
  assert.equal(`${config.renderQuality} ${config.renderFps}`,'720p 24');
  assert.equal(await status('/api/stories/none-here'),404);
  const post=body=>({method:'POST',body:JSON.stringify(body)});
  assert.equal(await status('/api/stories',post({text:'nonsense'})),400);
  assert.equal(await status('/api/stories/none-here/make',post({code:'x'})),404);
});
