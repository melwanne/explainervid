import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {REPO_ROOT} from '../render/server.mjs';
import {castProblems,saveCast,PARTS} from '../scripts/story-cast.mjs';

const pose=name=>({name,draw(){}}),near=(part,o={})=>({part,pose:'a',at:[0,0],r:9,...o});
const who=o=>({name:'Orc',counts:'five fingers',poses:[pose('a'),pose('b'),pose('c')],closeups:PARTS.map(p=>near(p)),...o}),said=o=>castProblems([who(o)]).join('\n');

test('a character sheet needs counts, three poses and every close-up that goes wrong',()=>{
  assert.equal(said({}),'');assert.match(castProblems([]).join(),/cast\.js needs/);assert.match(castProblems(null).join(),/cast\.js needs/);
  assert.match(said({counts:''}),/Orc: needs counts/);assert.match(said({poses:[pose('a')]}),/three poses/);
  assert.match(said({poses:[pose('a'),pose('b'),{name:'c'}]}),/pose 3 needs a name and draw/);
  for(const part of PARTS) assert.match(said({closeups:PARTS.filter(p=>p!==part).map(p=>near(p))}),new RegExp(`close-up of a ${part}`));
  assert.equal(said({closeups:['face','shoulder (wing joint)','hand'].map(p=>near(p)),none:{foot:'hidden by a robe'}}),'');
  assert.match(said({closeups:PARTS.map(p=>near(p,{pose:'z'}))}),/pose "z", which isn't there/);
  assert.match(said({closeups:PARTS.map(p=>near(p,{at:[1]}))}),/needs at:\[x,y\] and r/);
});
test('the starter sheet draws, and a pose or close-up with nothing in it is named',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cast-')),local=path.join(REPO_ROOT,'out',`cast-test-${process.pid}.js`),png=path.join(dir,'a.png');
  try{
    assert.deepEqual(await saveCast('/core/stories/cast-starter.js',png,{w:240}),['Húrin']);
    assert.ok(fs.statSync(png).size>30000);
    fs.mkdirSync(path.dirname(local),{recursive:true});
    fs.writeFileSync(local,`const dot=c=>c.fillRect(-50,-100,100,100),p=(name,draw)=>({name,draw});
export const cast=[{name:'Dot',counts:'none',poses:[p('a',dot),p('b',dot),p('c',()=>{})],closeups:${JSON.stringify(PARTS.map(part=>({part,pose:'a',at:part==='hand'?[900,0]:[0,-50],r:40})))}}];`);
    await assert.rejects(saveCast(`/out/${path.basename(local)}`,png,{w:120}),e=>/"c" draws nothing/.test(e.message)&&/close-up of the hand in "a" is almost empty/.test(e.message)&&!/face/.test(e.message));
  }finally{fs.rmSync(dir,{recursive:true,force:true});fs.rmSync(local,{force:true});}
});
