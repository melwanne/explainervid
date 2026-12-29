import {readAudioTelemetry} from '../render/qa-sheet.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {storyPaths,loadStory,writeSources,sheetCode,currentSheet,approveSheet,setAside,sameMix,writePost,panelNotes,padWav,addPauses,run} from '../scripts/story.mjs';

const scene=(words,extra='')=>`Scene\nShot: close-up\nCharacter: Sam\nBackground: village\nAction: stays still\n${extra}Words: ${words}\n`;
function fixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'story-'));
  t.after(()=>fs.rmSync(root,{recursive:true}));
  const p=storyPaths('test',root);
  for(const dir of [p.out,p.reports,...['runtime','characters','environments','render'].map(n=>path.join(root,'core',n))]) fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(p.story,`Title: A <b>test</b>\n${scene('One two.')}${scene('Three.')}`);
  return p;
}

test('a story becomes a script and a page, and never replaces a hand-made page',t=>{
  const p=fixture(t);
  writeSources(p,loadStory(p));
  assert.equal(fs.readFileSync(p.script,'utf8'),'One two.\nThree.\n');
  assert.ok(fs.readFileSync(p.target,'utf8').includes('A &lt;b&gt;test&lt;/b&gt;'));
  writeSources(p,loadStory(p));
  fs.writeFileSync(p.target,'<!doctype html>by hand');
  assert.throws(()=>writeSources(p,loadStory(p)),/made by hand/);
  assert.equal(fs.readFileSync(p.target,'utf8'),'<!doctype html>by hand');
  fs.writeFileSync(p.story,scene('',''));
  assert.throws(()=>loadStory(p),/Scene 1 has no Words/);
  for(const words of ['Why did Sam return it?','This is how Sam won.','What if Sam kept it.','Did Sam keep it?']){
    fs.writeFileSync(p.story,scene(words));assert.throws(()=>loadStory(p),/Open with a plain statement/);
  }
  fs.writeFileSync(p.story,scene('Sam gave it back.')+scene('Why? He knew who he was.'));assert.ok(loadStory(p));
  fs.writeFileSync(p.story,scene('Hi.').replace('village','forest'));
  assert.throws(()=>loadStory(p),/Line 4: I don't know the background "forest"/);
});

test('approval covers one exact sheet; the voice does not cancel it, any other change does',t=>{
  const p=fixture(t);
  assert.throws(()=>currentSheet(p),/sample sheet first/);
  writeSources(p,loadStory(p));
  fs.writeFileSync(p.sheet,'picture');
  const code=sheetCode(p);
  fs.writeFileSync(p.sheetInfo,JSON.stringify({code}));
  assert.throws(()=>currentSheet(p,true),/isn't approved yet/);
  assert.throws(()=>approveSheet(p,'other'),/not for the current/);
  approveSheet(p,code);
  assert.equal(currentSheet(p,true),code);
  for(const name of ['voice.wav','captions.json','mix.wav']) fs.writeFileSync(path.join(p.out,name),'voice');
  assert.equal(currentSheet(p,true),code);
  for(const file of [p.story,p.target,p.sheet,path.join(p.dir,'garden.js'),path.join(p.root,'core','runtime','rig.js')]) {
    const old=fs.existsSync(file)?fs.readFileSync(file):null;
    fs.writeFileSync(file,'changed');
    assert.throws(()=>currentSheet(p,true),/Something changed/);
    if(old===null) fs.rmSync(file);else fs.writeFileSync(file,old);
  }
  assert.equal(currentSheet(p,true),code);
});

test('two shorts never share the same page layouts',t=>{
  const p=fixture(t),other=storyPaths('other',p.root),print=(title,mix='')=>`Title: ${title}\nStyle: retro print\n${mix}${scene('One.').repeat(8)}`;
  fs.mkdirSync(other.dir,{recursive:true});
  fs.writeFileSync(p.story,print('Same'));fs.writeFileSync(other.story,print('Same'));
  assert.equal(sameMix(p,loadStory(p)),'other');
  fs.writeFileSync(p.story,print('Same','Mix: 2\n'));
  assert.equal(sameMix(p,loadStory(p)),null);
  fs.writeFileSync(p.story,print('Different'));
  assert.equal(sameMix(p,loadStory(p)),null);
});

test('every short gets a title and description to post',t=>{
  const p=fixture(t);
  fs.writeFileSync(p.story,`Title: Sam lets go\nDescription: From the last book: Sam gives it back.\n${scene('He met Gollum.')}`);
  const {file,text}=writePost(p);
  assert.equal(fs.readFileSync(file,'utf8'),text);
  assert.equal(text,'TITLE\nSam lets go\n\nDESCRIPTION\nFrom the last book: Sam gives it back.\n\n#LordOfTheRings #Tolkien #Sam #Gollum #Shorts\n');
  fs.writeFileSync(p.story,`Title: Hope\n${scene('One.')}${scene('Two.')}`);
  assert.match(writePost(p).text,/DESCRIPTION\nOne\. Two\.\n/);
  fs.writeFileSync(p.story,`Title: ${'x'.repeat(101)}\n${scene('One.')}`);
  assert.throws(()=>loadStory(p),/up to 100/);
});

test('earlier files are moved, not deleted',t=>{
  const p=fixture(t);
  assert.equal(setAside(p,['voice.wav']),null);
  fs.writeFileSync(path.join(p.out,'voice.wav'),'first');
  const dir=setAside(p,['voice.wav','mix.wav']);
  assert.equal(fs.readFileSync(path.join(dir,'voice.wav'),'utf8'),'first');
  assert.ok(!fs.existsSync(path.join(p.out,'voice.wav')));
});

test('unclear commands print the usage',async()=>{
  for(const args of [['make'],['sheet','x','extra'],['approve','x'],['paint','x']]) await assert.rejects(run(args),/npm run story/);
});

test('the sheet points out too many manga panels, or two in a row',()=>{
  const notes=(...l)=>panelNotes(l.map(layout=>({layout}))).join('\n'),full='full page';
  assert.equal(notes(full,'shards',full,null,'diagonal duel'),'');assert.equal(notes(full,null),'');
  assert.match(notes('shards',full,'trio',full,'lightning'),/3 scenes .*\(1, 3, 5\)/);
  assert.match(notes(full,'shards','trio'),/scenes 2 and 3 both/);
});

test('Pause after adds silence once the words are said, and always starts from the voice as recorded',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'story-pause-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const p={dir,out:path.join(dir,'out'),story:path.join(dir,'story.txt')},f=n=>path.join(p.out,n);fs.mkdirSync(p.out);
  const write=pause=>fs.writeFileSync(p.story,`Title: T\nStyle: rough brush\nSounds: off\n\nScene 1\n  Drawing: a.js\n  Sound: none\n${pause}  Words: He fell.\n\nScene 2\n  Drawing: b.js\n  Sound: none\n  Words: He rose.\n`);
  // One second of sound, 100 samples a second, one channel
  const wav=Buffer.alloc(44+200,1);wav.write('RIFF',0);wav.writeUInt32LE(236,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(100,24);wav.writeUInt32LE(200,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(200,40);
  assert.equal(padWav(wav,[[.5,2]]).length,wav.length+400);assert.equal(padWav(wav,[[.5,2]]).readUInt32LE(40),600);
  const words=[['He',0,.2],['fell.',.2,.4],['He',.6,.7],['rose.',.7,1]].map(([text,start,end])=>({text,start,end}));
  write('');fs.writeFileSync(f('voice.wav'),wav);fs.writeFileSync(f('captions.json'),JSON.stringify({duration:1,words,cues:[]}));assert.equal(addPauses(p),false);
  const starts=()=>JSON.parse(fs.readFileSync(f('captions.json'))).words.map(w=>w.start);
  write('  Pause after: 2\n');assert.equal(addPauses(p),true);assert.deepEqual(starts(),[0,.2,2.6,2.7]);
  // The dead-air check excuses the silence the story asked for, and nothing longer
  const heard=()=>readAudioTelemetry(path.join(dir,'index.html')),kept=fs.readFileSync(f('captions.json'));assert.equal(heard().deadAirWarning,false);assert.equal(heard().intentionalPauses.length,1);
  const late=JSON.parse(kept);for(const w of late.words.slice(2)){w.start+=.3;w.end+=.3;}late.duration+=.3;fs.writeFileSync(f('captions.json'),JSON.stringify(late));assert.equal(heard().deadAirWarning,true);fs.writeFileSync(f('captions.json'),kept);
 assert.equal(addPauses(p),false);
  write('  Pause after: 1\n');assert.equal(addPauses(p),true);assert.deepEqual(starts(),[0,.2,1.6,1.7]);assert.equal(fs.readFileSync(f('voice.wav')).length,wav.length+200);
  write('');assert.equal(addPauses(p),true);assert.deepEqual(starts(),[0,.2,.6,.7]);
});
