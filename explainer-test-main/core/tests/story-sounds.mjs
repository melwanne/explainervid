// Place and action sounds: which ones a story gets, that every one can be made, and that the voice stays clear.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {readStory,planStory,SOUNDS,STORY_CHOICES} from '../runtime/story-file.js';
import {planSounds,soundNotes} from '../audio/story-sounds.mjs';
import {REPO_ROOT,resolvePythonBin} from '../render/server.mjs';

const scene=(more='',{who='Sam',place='village',action='stays still'}={})=>`Scene\nShot: close-up\nCharacter: ${who}\nBackground: ${place}\nAction: ${action}\nLength: 2\n${more}\n`;
const read=text=>readStory(`Style: retro print\n${text}`),plan=text=>{const r=read(text);assert.deepEqual(r.problems,[]);return planSounds(planStory(r.story));};

test('scenes bring their own place and action sounds',()=>{
  const s=plan(scene()+scene('',{action:'points'})+scene('',{who:'Sauron',place:'dark tower'}));
  assert.deepEqual(s.places,[{name:'village',start:0,end:4},{name:'dark tower',start:4,end:6}]);
  assert.ok(s.scenes[1].cues.includes('cloth rustle'));assert.ok(s.scenes[2].cues.includes('low boom'));
});
test('panels are not heard in every scene',()=>{
  const s=plan(scene('Layout: shards').repeat(6)).scenes.map(x=>x.cues.includes('paper slide'));
  assert.deepEqual(s,[false,true,false,true,false,true]);
});
test('a story can choose its sounds or have none',()=>{
  const own=plan(scene('Place sound: harbor\nSound: sword swing at 50%, deep hit at 75%'));
  assert.equal(own.places[0].name,'harbor');assert.deepEqual(own.cues,[{name:'sword swing',t:1},{name:'deep hit',t:1.5}]);
  const quiet=plan(scene('Place sound: none\nSound: none',{action:'points'}));
  assert.deepEqual([quiet.places,quiet.cues],[[],[]]);
  assert.equal(plan('Sounds: off\n'+scene()),null);
  assert.match(read(scene('Sound: explosion')).problems[0].message,/can't use the sound "explosion"/);
  assert.match(read(scene('Sound: deep hit at 140%')).problems[0].message,/can't use the sound/);
  assert.match(read(scene('Place sound: moon')).problems[0].message,/place sound "moon"/);
});
test('an important action without a sound is pointed out',()=>{
  const notes=text=>soundNotes(planStory(read(text).story)),drawn=(words,more='')=>`Scene\nDrawing: a.js\n${more}Words: ${words}\n\n`;
  assert.deepEqual(notes(drawn('They roared.')+drawn('He sat.','Sound: none\n')).missing,[1]);
  assert.match(notes(drawn('They roared.','Sound: footsteps\n')).notes[0],/scene 1 says "roared"/);
  assert.deepEqual(notes(drawn('They roared.','Sound: roar at 40%\n')),{missing:[],notes:[]});
  assert.match(notes(drawn('He sat.','Sound: none\n')).notes[0],/Sound: none/);
  assert.deepEqual(notes('Sounds: off\n'+drawn('They roared.')),{missing:[],notes:[]});
});
test('a sound can be soft',()=>{
  assert.deepEqual(plan(scene('Sound: soft heavy step at 50%, roar')).cues,[{name:'heavy step',t:1,soft:true},{name:'roar',t:0}]);
});
test('every sound can be made, repeats exactly, and stays below the voice',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sounds-')),file=path.join(dir,'check.py');
  try{
    fs.writeFileSync(file,`
import sys,json
sys.path.insert(0,sys.argv[1])
from scene_sounds import *
places,cues=json.loads(sys.argv[2])
assert sorted(PLACES)==sorted(places) and sorted(CUES)==sorted(cues),'the lists differ'
secs=max(len(places),len(cues));n=SR*secs
plan={'places':[{'name':p,'start':i,'end':i+1} for i,p in enumerate(places)],'cues':[{'name':c,'t':i+.1} for i,c in enumerate(cues)]}
beds,acts=render(plan,n)
for i in range(len(places)): assert loud(beds[i*SR:(i+1)*SR]).max()>.3,places[i]
for i in range(len(cues)): assert loud(acts[i*SR:(i+1)*SR]).max()>.2,cues[i]
assert np.isfinite(beds).all() and np.isfinite(acts).all()
# Loud and quiet words, with gaps
t=np.arange(n)/SR
voice=np.repeat((np.sin(2*np.pi*180*t)*np.where(t%.5<.38,np.where(t%1<.5,.25,.05),0))[:,None],2,1)
x=under_voice(plan,voice);assert (x==under_voice(plan,voice)).all(),'not repeatable'
for k in range(2*secs):
  a=slice(int(k*.5*SR),int((k*.5+.38)*SR));v=voice[a].mean(1);m=v+x[a].mean(1)
  r=(v*m).sum()/np.sqrt((v*v).sum()*(m*m).sum());assert r>.9,(k,r)
# A very soft short word between loud ones, under a ringing sound ("took the Ring")
u=t[:3*SR];soft=(u>1.0)&(u<1.1);near=np.repeat((np.sin(2*np.pi*180*u)*np.where(soft,.03,.25))[:,None],2,1)
y=under_voice({'cues':[{'name':'ring shimmer','t':.4}]},near);v=near[soft].mean(1);m=v+y[soft].mean(1)
r=(v*m).sum()/np.sqrt((v*v).sum()*(m*m).sum());assert r>.9,('soft word',r)
# A footstep landing exactly as a soft, short word begins ("... stronghold. He warned")
for off in (.86,.9,.92,.94):
  late=(u>1.0)&(u<1.13);near=np.repeat((np.sin(2*np.pi*180*u)*np.where(late,.03,.25))[:,None],2,1)
  y=under_voice({'cues':[{'name':'footsteps','t':1.0-off}]},near);v=near[late].mean(1);m=v+y[late].mean(1)
  r=(v*m).sum()/np.sqrt((v*v).sum()*(m*m).sum());assert r>.91,('step on a word',off,r)
print('ok')
`);
    assert.match(execFileSync(resolvePythonBin(),[file,path.join(REPO_ROOT,'core','audio'),JSON.stringify([STORY_CHOICES.background,SOUNDS])],{windowsHide:true}).toString(),/ok/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
