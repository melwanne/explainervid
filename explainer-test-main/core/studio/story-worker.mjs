/**
 * The story steps that would keep Studio from answering while they run: speech, mixing and the
 * final check. Studio starts this only when no browser is open, to stay within a small memory limit.
 *
 * node core/studio/story-worker.mjs voice <id>
 * node core/studio/story-worker.mjs verify <id> <file.mp4> <width> <height> <fps>
 */
import {storyPaths,makeVoice} from '../scripts/story.mjs';
import {audio,verifyMaster} from '../scripts/short-audio.mjs';
import {readAudioTelemetry} from '../render/qa-sheet.mjs';

const [step,id,file,...size]=process.argv.slice(2);
try{
  const p=storyPaths(id);
  if(step==='voice'){
    await makeVoice(p);
    if(readAudioTelemetry(p.target)?.deadAirWarning!==false) throw Error('The recording has an unplanned silence. Change the wording around it, then make a new sample sheet.');
  }else if(step==='verify'){
    const [width,height,fps]=size.map(Number);
    console.log(JSON.stringify(verifyMaster(file,audio(p),undefined,{width,height,fps})));
  }else throw Error(`Unknown step: ${step}`);
}catch(e){console.error(e.message);process.exitCode=1;}
