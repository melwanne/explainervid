import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {REPO_ROOT, resolvePythonBin} from '../render/server.mjs';
import {verifyAudio} from '../render/narration-guard.mjs';

const defaultVoice = 'en-US-AndrewMultilingualNeural';
const allowedEdgeVoices = new Set([defaultVoice, 'en-AU-WilliamMultilingualNeural', 'en-US-BrianMultilingualNeural', 'en-US-ChristopherNeural']);
const rate = 48000;
const options = {maxBuffer:64*1024*1024, windowsHide:true};
const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');

function decode(file) {
  verifyAudio(file);
  const bytes = execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',file,
    '-map','0:a:0','-ac','1','-ar',String(rate),'-f','f32le','pipe:1'], options);
  return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
}

export function compareWords(reference, track, words) {
  let minimum = 1;
  for (const [k,{start,end,text}] of words.entries()) {
    let xx=0, yy=0, xy=0, i=Math.round(start*rate);
    const add = until => {
      const limit = Math.min(reference.length,track.length);
      let stop = Math.round(until*rate);
      if (stop > limit + Math.round(rate*0.005)) throw Error(`Truncated audio at ${text}`);
      stop = Math.min(stop, limit);
      for (; i<stop; i++) {
        const x=reference[i], y=track[i];
        xx+=x*x; yy+=y*y; xy+=x*y;
      }
    };
    add(end);
    // A voice can report a soft word just before it is heard. Below about -54 dB there is
    // nothing to compare yet, so judge it together with the next word.
    if (words[k+1] && xx < 4e-6*Math.round((end-start)*rate)) add(words[k+1].end);
    const score = xy/Math.sqrt(xx*yy);
    if (!(score >= 0.9)) throw Error(`Speech missing or mismatched at ${start}s (${text})`);
    minimum = Math.min(minimum,score);
  }
  return minimum;
}

function captions(dir,script) {
  const data = JSON.parse(fs.readFileSync(path.join(dir,'captions.json'),'utf8'));
  const known = data.engine === 'edge-tts' ? allowedEdgeVoices.has(data.voice) : data.engine === 'elevenlabs' && Boolean(data.voice);
  if (!known || !Number.isFinite(data.duration))
    throw Error('Expected supported Edge narration, or an ElevenLabs take, with duration');
  for (const list of [data.words,data.cues]) {
    if (!list?.length || normalize(list.map(w=>w.text).join(' ')) !== normalize(script))
      throw Error('Caption text does not match narration.txt');
    let previous = -1;
    for (const {start,end} of list) {
      if (!(Number.isFinite(start) && Number.isFinite(end) && start>=0 && start>=previous && end>start && end<=data.duration+0.01))
        throw Error(`Invalid caption timing at ${start}`);
      previous=start;
    }
  }
  return data;
}

export function audio({out,script}, prepare=false, allowEdge=false) {
  const file = name=>path.join(out,name);
  const voice=file('voice.wav'), mix=file('mix.wav');
  const names=['voice.wav','captions.json','captions.srt'];
  const python = (name,args)=>execFileSync(resolvePythonBin(),[path.join(REPO_ROOT,'core','audio',name),...args],options);
  const text=fs.readFileSync(script,'utf8').trim();
  if (!normalize(text)) throw Error('Empty narration.txt');
  if (prepare && !names.some(n=>fs.existsSync(file(n))) && !fs.existsSync(mix)) {
    if (!allowEdge) throw Error('No speech yet. After script/storyboard approval, repeat prepare with --edge to send narration to Edge TTS.');
    const temp=fs.mkdtempSync(file('.voice-'));
    const [wav,json,srt]=names.map(n=>path.join(temp,n));
    python('tts_align.py',['--require-edge','--voice',defaultVoice,'--rate=+4%','--max-pause','0.14','--lead-silence','0.02','--tail-silence','0.08','--script-file',script,
      '--out-wav',wav,'--out-json',json,'--out-srt',srt]);
    captions(temp,text);
    verifyAudio(wav);
    if (!fs.statSync(srt).size) throw Error('Missing subtitles');
    for (const n of names) fs.renameSync(path.join(temp,n),file(n));
    fs.rmdirSync(temp);
  }
  const data=captions(out,text);
  const reference=decode(voice);
  // Legacy captions may include the mixer's 120 ms tail. Still require every word below.
  if (Math.abs(reference.length/rate-data.duration)>0.15) throw Error('Voice duration differs from captions');
  if (prepare && !fs.existsSync(mix)) {
    const temp=fs.mkdtempSync(file('.mix-'));
    const wav=path.join(temp,'mix.wav');
    python('mix_master.py',['--duration',String(data.duration),'--bgm','none','--tail-pad','0','--voice',voice,
      // Story shorts write their place and action sounds here.
      ...(fs.existsSync(file('sounds.json'))?['--sounds-json',file('sounds.json')]:[]),'--out',wav]);
    compareWords(reference,decode(wav),data.words);
    fs.renameSync(wav,mix);
    fs.rmdirSync(temp);
  }
  const samples=decode(mix);
  if (Math.abs(samples.length/rate-data.duration)>0.15) throw Error('Mix duration differs from narration');
  return {data,samples,voiceCorrelation:compareWords(reference,samples,data.words)};
}

export function verifyMaster(file,{data,samples},duration=data.duration,{width=1080,height=1920,fps=30}={}) {
  const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file],options));
  const v=streams.find(s=>s.codec_type==='video'), a=streams.find(s=>s.codec_type==='audio');
  if (v?.codec_name!=='h264' || v.width!==width || v.height!==height || v.avg_frame_rate!==`${fps}/1` ||
      a?.codec_name!=='aac' || a.channels!==2 || +a.sample_rate!==48000 || !(Math.abs(+a.duration-duration)<0.08))
    throw Error(`Expected ${width}×${height} H.264 ${fps} fps with full-length stereo 48 kHz AAC`);
  const log=execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',file,'-map','0:v:0',
    '-fps_mode','passthrough','-progress','pipe:1','-f','null','-'],options).toString();
  const frames=Number([...log.matchAll(/^frame=(\d+)/gm)].at(-1)?.[1]);
  if (frames!==Math.round(duration*fps)) throw Error(`Unexpected decoded frame count: ${frames}`);
  const correlation=compareWords(samples,decode(file),data.words);
  const levels=execFileSync('ffmpeg',['-nostdin','-v','error','-i',file,'-map','0:a:0','-af',
    'ebur128=metadata=1:peak=true,ametadata=print:file=-','-f','null','-'],options).toString();
  const last=key=>Number(levels.split(`lavfi.r128.${key}=`).at(-1).split(/\s/)[0]);
  const lufs=last('I'), peak=20*Math.log10(last('true_peak'));
  if (!(Math.abs(lufs+14)<=2 && peak<=0 && Number.isFinite(peak))) throw Error(`Check audio levels: ${lufs} LUFS, ${peak} dBTP`);
  return {frames,correlation,lufs,peakDb:+peak.toFixed(2)};
}