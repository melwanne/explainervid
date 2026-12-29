/** Story shorts in Studio: the same story file, sample sheet, approval and voice as `npm run story`. */
import fs from 'node:fs';
import path from 'node:path';
import {storyPaths,checkStory,sheet,currentSheet,approveSheet,setAside,writePost} from '../scripts/story.mjs';

const WORKER='core/studio/story-worker.mjs';
const readJson=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const slug=title=>title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').slice(0,42).replace(/^-+|-+$/g,'')||'story';

/** Checks the text, then saves it: over the story `id`, or as a new project that replaces nothing. */
export function saveStory(text,id=null,root=undefined) {
  if(typeof text!=='string'||text.length>20000) throw Error('Write a story of up to 20,000 characters.');
  const story=checkStory(text);
  // Studio has no way to add these files, so say so before drawing anything.
  let p;
  if(id){
    p=storyPaths(id,root);
    if(!fs.existsSync(p.story)) throw Error('That story is no longer on this server. Save it as a new one.');
  }else{
    const name=slug(story.title);
    for(let n=1;;n++){p=storyPaths(n>1?`${name}-${n}`:name,root);if(!fs.existsSync(p.dir)) break;}
  }
  const missing=story.scenes.find(s=>s.drawing&&!fs.existsSync(path.join(p.dir,s.drawing)));
  if(missing) throw Error(`The drawing "${missing.drawing}" isn't in this project. Drawings can only be added on your own computer.`);
  fs.mkdirSync(p.dir,{recursive:true});
  fs.writeFileSync(p.story,text.replace(/\r\n/g,'\n'));
  return {p,story};
}

/** What the page shows for one story, or null. A sheet that no longer matches the story is left out. */
export function storyInfo(id,root) {
  const p=storyPaths(id,root);
  if(!fs.existsSync(p.story)) return null;
  const text=fs.readFileSync(p.story,'utf8');
  try{
    const code=currentSheet(p),{title,duration,scenes,label,characters,voice}=readJson(p.sheetInfo);
    return {id,text,sheet:{code,title,duration,scenes,label,characters,usesCredits:Boolean(voice),
      url:`/projects/${encodeURIComponent(id)}/out/story-sheet.png?v=${code}`}};
  }catch{return {id,text,sheet:null};}
}

export async function makeSheet(p,log) {
  log('Drawing the sample sheet...','Drawing the sample sheet',15);
  // The last line it prints is a command for the terminal version.
  await sheet(p,line=>{if(!line.startsWith('Look at')) log(line);});
}

/** Voice, layout check, video and final check for the sheet with this code. The user approved it. */
export async function makeStoryVideo(p,code,{log,runProc,readcheck,encode,size}) {
  approveSheet(p,code);
  const unchanged=()=>{if(currentSheet(p,true)!==code) throw Error('The story changed while the video was being made. Make a new sample sheet.');};
  log('Making the voice and sounds...','Making the voice',10);
  await runProc('node',[WORKER,'voice',p.id],log);
  unchanged();
  log('Checking the layout...','Checking the layout',25);
  await readcheck(p.target);
  log(`Rendering at ${size.width}×${size.height}, ${size.fps} fps...`,'Rendering the video',30);
  // Kept out of the library until it passes every check.
  const pending=path.join(p.out,'short-9x16.pending.mp4');
  await encode(p.target,pending,path.join(p.out,'mix.wav'));
  log('Checking the finished video...','Checking the finished video',96);
  await runProc('node',[WORKER,'verify',p.id,pending,size.width,size.height,size.fps].map(String),log);
  unchanged();
  setAside(p,[path.basename(p.master),path.basename(p.poster)]);
  fs.renameSync(pending,p.master);
  log(`Title and description to post:\n\n${writePost(p).text}`);
}
