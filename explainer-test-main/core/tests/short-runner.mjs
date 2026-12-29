import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {paths,revision,current,approve,protect,proof} from '../scripts/produce-short.mjs';
import {audio,compareWords} from '../scripts/short-audio.mjs';
import {readAudioTelemetry} from '../render/qa-sheet.mjs';

test('only measured, documented cinematic pauses are exempt from dead air',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pacing-'));
  t.after(()=>fs.rmSync(dir,{recursive:true}));
  fs.mkdirSync(path.join(dir,'out'));
  const read=()=>readAudioTelemetry(path.join(dir,'index.html'));
  const declare=items=>fs.writeFileSync(path.join(dir,'cinematic-pauses.json'),JSON.stringify(items));
  const write=(words,duration)=>fs.writeFileSync(path.join(dir,'out','captions.json'),
    JSON.stringify({words,duration,intentionalHold:'free text is not an exemption'}));
  const hold={start:21.315,end:22,purpose:'Hold the two silhouettes'};
  assert.equal(read(),null);
  write([{start:0,end:21.315}],22);
  assert.equal(read().deadAirWarning,true);
  declare([hold]);
  assert.equal(read().deadAirWarning,false);
  assert.equal(read().tail,.685);
  assert.deepEqual(read().intentionalPauses,[{kind:'tail',...hold}]);
  for(const invalid of [[hold,hold],[{...hold,start:21.314}],[{...hold,purpose:' '}],{},[null]]){
    declare(invalid);
    assert.throws(read,/cinematic/i);
  }
  write([{start:.081,end:1},{start:2,end:21.315}],22);
  declare([hold]);
  assert.deepEqual(read().unplannedSilences.map(g=>g.kind),['lead','internal']);
  const reaction={start:1,end:2,purpose:'Reaction'};
  declare([hold,reaction]);
  assert.equal(read().deadAirWarning,true);
  declare([hold,reaction,{start:0,end:.081,purpose:'Opening'}]);
  assert.throws(read,/Invalid cinematic/);
  write([{start:.08,end:1},{start:2,end:21.315}],22);
  declare([hold,reaction]);
  assert.equal(read().gapsOver020s,1);
  assert.equal(read().deadAirWarning,false);
  write([{start:0,end:1}],2.001);
  declare([{...reaction,end:2.001}]);
  assert.throws(read,/Invalid cinematic/);
  declare([]);
  write([{start:.08,end:.6},{start:.5,end:.55},{start:.8,end:1}],1.2);
  assert.equal(read().deadAirWarning,false);
  write([{start:0,end:1},{start:1.201,end:2}],2);
  assert.equal(read().deadAirWarning,true);
});

test('only the reviewed revision can be approved; published files stay protected',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'short-runner-'));
  t.after(()=>fs.rmSync(root,{recursive:true}));
  assert.throws(()=>paths('../invalid',root));
  const p=paths('test',root);
  for (const folder of [p.reports,p.out,...['runtime','characters','environments','render'].map(n=>path.join(root,'core',n))])
    fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(p.script,'test');
  assert.throws(()=>audio(p,true),/--edge/);
  assert.throws(()=>current(p,true),/review first/);
  for (const file of ['mix.wav','voice.wav','captions.json']) fs.writeFileSync(path.join(p.out,file),'test');
  for (const file of ['sheet.png','phone.png','qa_shot1.png']) fs.writeFileSync(path.join(p.reports,file),'test');
  fs.writeFileSync(p.target,'original');
  const r={source:revision(p),run:'fixture',qa:{ok:true},check:{passed:true}};
  for (const audioTelemetry of [null,{deadAirWarning:true}]) {
    r.qa.audioTelemetry=audioTelemetry;
    r.id=proof(p,r);
    fs.writeFileSync(p.review,JSON.stringify(r));
    assert.throws(()=>approve(p,r.id),/telemetry or unplanned/);
    assert.throws(()=>current(p,true),/telemetry or unplanned/);
    assert.equal(fs.existsSync(p.approval),false);
  }
  r.qa.audioTelemetry={deadAirWarning:false};
  r.id=proof(p,r);
  fs.writeFileSync(p.review,JSON.stringify(r));
  assert.throws(()=>current(p,true),/explicit approval/);
  assert.throws(()=>approve(p,'wrong'),/current reviewed/);
  approve(p,r.id);
  assert.equal(current(p,true).id,r.id);
  for (const file of [p.script,p.target,path.join(p.out,'mix.wav'),path.join(p.reports,'sheet.png')]) {
    const old=fs.readFileSync(file);
    fs.writeFileSync(file,'changed');
    assert.throws(()=>current(p,true),/changed/);
    fs.writeFileSync(file,old);
  }
  fs.writeFileSync(path.join(root,'core','runtime','actor.js'),'new');
  assert.throws(()=>current(p,true),/changed/);
  protect(p);
  fs.writeFileSync(p.master,'original');
  assert.throws(()=>protect(p),/Protected/);
  assert.equal(fs.readFileSync(p.master,'utf8'),'original');
});

test('per-word test rejects silent, shifted and truncated audio',()=>{
  const words=[{text:'test',start:0,end:8/48000}];
  const x=[1,2,3,4,5,6,7,8];
  assert.equal(compareWords(x,x,words),1);
  for (const y of [x.map(()=>0),x.slice().reverse(),x.slice(1)]) assert.throws(()=>compareWords(x,y,words));
});

test('a word timed just before it is heard is judged with the next one; missing speech still fails',()=>{
  const rate=48000,tone=(from,to,level)=>Float32Array.from({length:rate},(_,i)=>i>=from*rate&&i<to*rate?level*Math.sin(i/20):0);
  const hum=Float32Array.from({length:rate},(_,i)=>.003*Math.sin(i/7)),plus=(a,b)=>a.map((v,i)=>v+b[i]);
  const voice=tone(.4,.8,.3),words=[{text:'The',start:.2,end:.35},{text:'Ring',start:.35,end:.8}];
  assert.ok(compareWords(voice,plus(voice,hum),words)>.9);
  assert.throws(()=>compareWords(voice,hum,words),/missing or mismatched/);
  assert.throws(()=>compareWords(tone(0,0,0),hum,words),/missing or mismatched/);
});
