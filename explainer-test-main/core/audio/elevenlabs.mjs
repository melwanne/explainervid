/**
 * The user's own ElevenLabs account, for story shorts. Settings live in .env, which git ignores:
 *   ELEVENLABS_API_KEY=...   ELEVENLABS_VOICE=Arthur (a name in the account, or a voice ID)
 *   ELEVENLABS_MODEL=...     optional
 * Only speak() spends credits. It sends one request, never repeats it, and saves the answer first.
 */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {parseEnv} from 'node:util';
import {REPO_ROOT,resolvePythonBin} from '../render/server.mjs';

const API='https://api.elevenlabs.io',MODEL='eleven_v4';
const letters=text=>text.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');

export function settings(file=path.join(REPO_ROOT,'.env'),env=process.env) {
  const saved=fs.existsSync(file)?parseEnv(fs.readFileSync(file,'utf8')):{};
  const get=name=>(env[name]??saved[name]??'').trim();
  return {key:get('ELEVENLABS_API_KEY'),voice:get('ELEVENLABS_VOICE'),model:get('ELEVENLABS_MODEL')||MODEL,api:API};
}

async function request(s,route,body=null) {
  if(!s.key) throw Error('There is no ElevenLabs key yet. Add ELEVENLABS_API_KEY to the .env file.');
  let reply;
  try{
    reply=await fetch(s.api+route,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(body?180000:30000),
      headers:{'xi-api-key':s.key,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
    if(reply.ok) return await reply.json();
  }catch(e){
    throw Error(body?`ElevenLabs didn't finish answering (${e.message}). The voice may still have used credits, so check the history in your ElevenLabs account before trying again.`
      :`I couldn't reach ElevenLabs (${e.message}). Nothing was spent.`);
  }
  const text=await reply.text().catch(()=>'');
  let detail;
  try{detail=JSON.parse(text).detail;}catch{/* not JSON */}
  const why=typeof detail==='string'?detail:detail?.message??text.slice(0,200);
  const hint=reply.status===401||reply.status===403?' Check the key in .env and that it may use Text to Speech and read Voices.':'';
  throw Error(`ElevenLabs refused (${reply.status}): ${why}${hint}`);
}

/** Every voice in the account. Free. */
export async function listVoices(s) {
  const all=[];
  for(let next='';;){
    const page=await request(s,`/v2/voices?page_size=100${next}`);
    all.push(...page.voices.map(v=>({id:v.voice_id,name:v.name,about:Object.values(v.labels??{}).join(', ')})));
    if(!page.has_more||!page.next_page_token) return all;
    next=`&next_page_token=${encodeURIComponent(page.next_page_token)}`;
  }
}

/** ElevenLabs' own default voices, by the IDs it publishes. Used only when the key may speak but not list voices. */
const DEFAULT_VOICES={george:{id:'JBFqnCBsd6RMkjVDRZzb',name:'George - Warm, Captivating Storyteller'}};

/** Finds the chosen voice by ID, full name, or the name before a dash ("Arthur - Warm"). */
export async function findVoice(s) {
  if(!s.voice) throw Error('No ElevenLabs voice is chosen. See your voices with: npm run story -- voices\nThen add ELEVENLABS_VOICE=<name> to the .env file.');
  const want=s.voice.toLowerCase();let all;
  try{all=await listVoices(s);}
  catch(e){const known=DEFAULT_VOICES[want];if(!known||!/voices_read/.test(e.message)) throw e;return {...known,model:s.model};}
  const name=v=>(v.name??'').toLowerCase();
  const found=[v=>v.id===s.voice,v=>name(v)===want,v=>name(v).split(/\s+[-–—]\s+/)[0]===want]
    .map(test=>all.filter(test)).find(list=>list.length)??[];
  if(found.length>1) throw Error(`More than one voice is called "${s.voice}". Use its ID in .env instead:\n${found.map(v=>`${v.id}  ${v.name}`).join('\n')}`);
  if(!found.length) throw Error(`"${s.voice}" isn't in your ElevenLabs voices. See them with: npm run story -- voices`);
  return {id:found[0].id,name:found[0].name,model:s.model};
}

/** Credits left this period, or null when the key may not read it. */
export async function creditsLeft(s) {
  try{const u=await request(s,'/v1/user/subscription');return Math.max(0,u.character_limit-u.character_count);}catch{return null;}
}

/** Makes voice.wav, captions.json and captions.srt in `out`. A saved take of the same words is reused for free.
 * times is null when ElevenLabs' word times fit the recording, or {drift,corrected} when they didn't. */
export async function speak(s,{voice,text,out}) {
  text=text.replace(/\s+/g,' ').trim();
  const id=createHash('sha256').update(JSON.stringify([voice.id,voice.model,text])).digest('hex').slice(0,12);
  const dir=path.join(out,'elevenlabs'),take=path.join(dir,`take-${id}.json`),mp3=path.join(dir,`take-${id}.mp3`);
  const reused=fs.existsSync(take);
  if(!reused){
    fs.mkdirSync(dir,{recursive:true});
    const answer=await request(s,`/v1/text-to-speech/${encodeURIComponent(voice.id)}/with-timestamps?output_format=mp3_44100_128`,{text,model_id:voice.model});
    if(!answer.audio_base64) throw Error('ElevenLabs answered without a recording.');
    // Saved before anything else can fail, so a paid take is never lost.
    fs.writeFileSync(take+'.part',JSON.stringify({voice,text,...answer}));
    fs.renameSync(take+'.part',take);
  }
  const answer=JSON.parse(fs.readFileSync(take,'utf8'));
  fs.writeFileSync(mp3,Buffer.from(answer.audio_base64,'base64'));
  const script=path.join(dir,`take-${id}.txt`),temp=fs.mkdtempSync(path.join(dir,'timing-'));
  const files=['voice.wav','captions.json','captions.srt'],made=files.map(n=>path.join(temp,n));
  fs.writeFileSync(script,text);
  let times=null;
  const heard=answer.alignment?.characters?.join('')??'';
  try{
    const said=execFileSync(resolvePythonBin(),[path.join(REPO_ROOT,'core','audio','align_voice.py'),'--audio',mp3,'--script-file',script,
      '--engine','elevenlabs','--voice',voice.name,'--out-wav',made[0],'--out-json',made[1],'--out-srt',made[2],
      // Exact times from ElevenLabs when they cover the script; otherwise they are worked out here.
      ...(letters(heard)===letters(text)?['--times',take]:[])],{windowsHide:true,stdio:['ignore','pipe','pipe']});
    times=JSON.parse(said.toString()).times;
    files.forEach((n,i)=>fs.renameSync(made[i],path.join(out,n)));
  }catch(e){
    throw Error(`The recording is saved at ${mp3}, but its words couldn't be timed. Running make again won't spend more credits.\n${e.stderr?.toString().trim().split('\n').at(-1)??e.message}`);
  }finally{fs.rmSync(temp,{recursive:true,force:true});}
  return {reused,file:mp3,times};
}
