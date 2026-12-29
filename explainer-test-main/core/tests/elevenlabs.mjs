// Runs against a pretend ElevenLabs on this computer. No key is used and nothing is spent.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {execFileSync} from 'node:child_process';
import {settings,findVoice,listVoices,creditsLeft,speak} from '../audio/elevenlabs.mjs';
import {audio} from '../scripts/short-audio.mjs';
import {REPO_ROOT,resolvePythonBin} from '../render/server.mjs';

const text='Sam kept it.\nThen he gave it back.\n',flat='Sam kept it. Then he gave it back.';
// A tone for every word, with a long pause between the sentences.
const starts=[.2,.6,1,2.2,2.6,2.9,3.3,3.6],words=flat.split(' '),length=.25;
function times() {
  const a={characters:[],character_start_times_seconds:[],character_end_times_seconds:[]};
  const add=(c,s,e)=>{a.characters.push(c);a.character_start_times_seconds.push(s);a.character_end_times_seconds.push(e);};
  words.forEach((w,i)=>{
    // The service says "gave" ends early, though it still sounds.
    const n=w.replace(/\W/g,'').length,length=w==='gave'?.08:.25;
    [...w].forEach((c,k)=>/\w/.test(c)?add(c,starts[i]+length*k/n,starts[i]+length*(k+1)/n):add(c,starts[i]+length,starts[i+1]??4));
    if(i<words.length-1) add(' ',starts[i]+length,starts[i+1]);
  });
  return a;
}
async function pretend(t,{refuse=false,drop=false}={}) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'eleven-')),mp3=path.join(dir,'tone.mp3'),seen=[];
  const on=starts.map(s=>`between(t,${s},${s+length})`).join('+');
  execFileSync('ffmpeg',['-nostdin','-v','error','-f','lavfi','-i',`aevalsrc='0.4*sin(2*PI*300*t)*(${on})':d=4:s=44100`,mp3]);
  const server=http.createServer((q,r)=>{
    let body='';q.on('data',d=>body+=d).on('end',()=>{
      seen.push({method:q.method,url:q.url,key:q.headers['xi-api-key'],body:body&&JSON.parse(body)});
      const send=(code,value)=>{r.writeHead(code,{'Content-Type':'application/json'});r.end(JSON.stringify(value));};
      if(q.url.startsWith('/v2/voices')) return q.url.includes('next_page_token')
        ?send(200,{voices:[{voice_id:'c3',name:'Bella'},{voice_id:'d4',name:'bella'}],has_more:false})
        :send(200,{voices:[{voice_id:'a1',name:'Arthur - Warm Storyteller',labels:{accent:'british'}},{voice_id:'b2',name:'Arthurian'}],has_more:true,next_page_token:'n/2'});
      if(q.url==='/v1/user/subscription') return send(200,{character_count:100,character_limit:1000});
      if(drop) return q.socket.destroy();
      if(refuse) return send(401,{detail:{message:'quota exceeded'}});
      send(200,{audio_base64:fs.readFileSync(mp3).toString('base64'),alignment:times()});
    });
  });
  // Making the voice blocks this process for longer than the usual 5 seconds, so don't hang up between requests.
  server.keepAliveTimeout=120000;
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  t.after(()=>{server.close();server.closeAllConnections();fs.rmSync(dir,{recursive:true});});
  const script=path.join(dir,'narration.txt');fs.writeFileSync(script,text);
  return {dir,script,seen,posts:()=>seen.filter(x=>x.method==='POST'),s:{key:'pretend-key',voice:'arthur',model:'eleven_v4',api:`http://127.0.0.1:${server.address().port}`}};
}
const all=dir=>fs.readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.join(f.parentPath,f.name));

test('settings come from .env, and the computer\'s own settings win',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'env-')),file=path.join(dir,'.env');
  t.after(()=>fs.rmSync(dir,{recursive:true}));
  assert.equal(settings(file,{}).key,'');
  fs.writeFileSync(file,'OTHER=x\nELEVENLABS_API_KEY=one\nELEVENLABS_VOICE="Arthur"\n');
  assert.deepEqual(settings(file,{}),{key:'one',voice:'Arthur',model:'eleven_v4',api:'https://api.elevenlabs.io'});
  assert.equal(settings(file,{ELEVENLABS_API_KEY:'two'}).key,'two');
});

test('the voice is found by name or ID, and unclear choices are refused',async t=>{
  const {s,posts}=await pretend(t);
  assert.equal((await listVoices(s)).length,4);
  assert.deepEqual(await findVoice(s),{id:'a1',name:'Arthur - Warm Storyteller',model:'eleven_v4'});
  assert.equal((await findVoice({...s,voice:'b2'})).name,'Arthurian');
  await assert.rejects(findVoice({...s,voice:'Bella'}),/More than one voice/);
  await assert.rejects(findVoice({...s,voice:'Nobody'}),/isn't in your ElevenLabs voices/);
  await assert.rejects(findVoice({...s,voice:''}),/No ElevenLabs voice is chosen/);
  await assert.rejects(findVoice({...s,key:''}),/no ElevenLabs key/);
  assert.equal(await creditsLeft(s),900);
  assert.equal(posts().length,0);
});

test('a key that may not list voices can still use the default George, and nobody else',async t=>{
  const server=http.createServer((q,r)=>{r.writeHead(401);r.end(JSON.stringify({detail:{message:'missing the permission voices_read'}}));});
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));t.after(()=>{server.close();server.closeAllConnections();});
  const s={key:'pretend-key',voice:'George',model:'eleven_v4',api:`http://127.0.0.1:${server.address().port}`};
  assert.equal((await findVoice(s)).id,'JBFqnCBsd6RMkjVDRZzb');
  await assert.rejects(findVoice({...s,voice:'Arthur'}),/voices_read/);
});

test('one request makes a voice the shorts runner accepts, and the same words are never paid for twice',async t=>{
  const p=await pretend(t),voice=await findVoice(p.s);
  assert.equal((await speak(p.s,{voice,text,out:p.dir})).reused,false);
  assert.equal(p.posts().length,1);
  assert.deepEqual(p.posts()[0].body,{text:flat,model_id:'eleven_v4'});
  assert.equal(p.posts()[0].key,'pretend-key');
  const made=JSON.parse(fs.readFileSync(path.join(p.dir,'captions.json'),'utf8'));
  assert.equal(made.engine,'elevenlabs');
  assert.deepEqual(made.words.map(w=>w.text),words);
  assert.ok(made.duration<3.5,'the long pause is shortened');
  assert.ok(made.words[3].start-made.words[2].end<.2);
  assert.ok(made.words[5].end-made.words[5].start>.2,'a word lasts as long as it sounds');
  assert.ok(audio({out:p.dir,script:p.script},true).voiceCorrelation>.9);
  assert.equal((await speak(p.s,{voice,text,out:p.dir})).reused,true);
  assert.equal(p.posts().length,1);
  await speak(p.s,{voice:{...voice,id:'b2'},text,out:p.dir});
  assert.equal(p.posts().length,2);
  for(const file of all(p.dir)) assert.ok(!fs.readFileSync(file).includes('pretend-key'),`the key is in ${file}`);
});

test('word times that drift from the recording are worked out again, and good ones are kept',async t=>{
  const p=await pretend(t),take=path.join(p.dir,'take.json'),late=path.join(p.dir,'late.json'),a=times(),mp3=path.join(p.dir,'tone.mp3');
  fs.writeFileSync(take,JSON.stringify({alignment:a}));
  // The second sentence is marked 0.2 s after it is heard.
  const from=flat.indexOf('Then'),shift=list=>list.map((v,i)=>i<from?v:v+.2);
  fs.writeFileSync(late,JSON.stringify({alignment:{...a,character_start_times_seconds:shift(a.character_start_times_seconds),character_end_times_seconds:shift(a.character_end_times_seconds)}}));
  // The offline voice is replaced, so this needs no Windows: right times, wrong times, then no voice at all.
  const code=`
import sys,json
sys.path.insert(0,sys.argv[1])
import align_voice as A
take,late,mp3,script,out=sys.argv[2:]
calls=[]
def ours(times):
    def align(audio,script,wav,pause):
        calls.append(1); return A.given(times,audio,wav,pause)
    return align
def none(*a): raise FileNotFoundError('powershell')
r=[]
for times,align in ((take,none),(late,ours(take)),(late,ours(late)),(late,none)):
    A.align=align; _,words,_,note=A.checked(times,mp3,script,out,.16); r.append([words[3]['start'],note])
print(json.dumps([r,len(calls)]))`;
  const [[good,fixed,still,absent],calls]=JSON.parse(execFileSync(resolvePythonBin(),['-c',code,path.join(REPO_ROOT,'core','audio'),take,late,mp3,p.script,path.join(p.dir,'v.wav')]).toString());
  assert.equal(good[1],null);assert.equal(calls,2,'good times never need the offline voice');
  assert.equal(fixed[1].corrected,true);assert.ok(fixed[1].drift>.15);assert.equal(fixed[0],good[0]);
  for(const kept of [still,absent]){assert.equal(kept[1].corrected,false);assert.ok(kept[0]>good[0]+.15,'the times ElevenLabs sent are kept');}
});

test('a refusal or a lost answer is explained, never retried, and leaves no voice behind',async t=>{
  for(const [options,message] of [[{refuse:true},/refused \(401\): quota exceeded/],[{drop:true},/may still have used credits/]]){
    const p=await pretend(t,options),voice={id:'a1',name:'Arthur',model:'eleven_v4'};
    await assert.rejects(speak(p.s,{voice,text,out:p.dir}),e=>message.test(e.message)&&!e.message.includes('pretend-key'));
    assert.equal(p.posts().length,1);
    assert.ok(!fs.existsSync(path.join(p.dir,'voice.wav')));
  }
});
