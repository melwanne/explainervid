import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

// Check decoded samples, not just a container's audio stream declaration.
export function verifyAudio(file) {
  if (!fs.statSync(file, {throwIfNoEntry:false})?.isFile()) throw new Error(`Missing audio file: ${file}`);
  const samples = execFileSync('ffmpeg', ['-nostdin','-v','error','-xerror','-i',file,
    '-map','0:a:0','-ac','1','-ar','8000','-f','s16le','pipe:1'],
    {maxBuffer:64*1024*1024,stdio:['ignore','pipe','pipe']});
  let active = 0;
  for (let i=0; i+1<samples.length; i+=2) {
    if (Math.abs(samples.readInt16LE(i))>100 && ++active>=400) return;
  }
  throw new Error(`Silent or insufficient audio: ${file}`);
}

export function checkAudioInput(html, audio, silentPreview=false) {
  if (audio) return verifyAudio(path.resolve(audio));
  if (!silentPreview && fs.existsSync(path.join(path.dirname(html),'narration.txt'))) {
    throw new Error('Narrated MP4 requires --audio <mix.wav>. Use --silent-preview only for intentional silent reviews.');
  }
}