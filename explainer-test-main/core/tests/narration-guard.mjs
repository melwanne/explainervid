import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {checkAudioInput} from '../render/narration-guard.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(),'narration-guard-'));
const html = path.join(dir,'index.html');
const script = path.join(dir,'narration.txt');
const wav = path.join(dir,'empty.wav');
try {
  checkAudioInput(html,null);
  fs.writeFileSync(script,'Narrated project');
  assert.throws(()=>checkAudioInput(html,null),/requires --audio/);
  checkAudioInput(html,null,true);
  assert.throws(()=>checkAudioInput(html,wav),/Missing audio/);
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','anullsrc','-t','1',wav]);
  assert.throws(()=>checkAudioInput(html,wav),/Silent/);
  console.log('Narrated, silent preview, unvoiced demo, missing file and silent track checks passed');
} finally {
  for(const file of [script,wav]) if(fs.existsSync(file)) fs.unlinkSync(file);
  fs.rmdirSync(dir);
}