import {readStory} from './story-file.js';
import {playStory} from './taisho-story.js';

function show(file,problems) {
  const box=document.createElement('main');
  box.style.cssText='max-width:760px;margin:8vh auto;padding:0 24px;color:#fff6e2;font:20px/1.5 Georgia,serif';
  const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;box.append(el);return el;};
  add('h1',problems.length===1?'One thing to fix':`${problems.length} things to fix`);
  add('p',file).style.color='#ffca74';
  for(const {line,message} of problems) add('p',line?`Line ${line}: ${message}`:message);
  add('p','Fix the file, save it, then refresh this page.').style.color='#b9a9b5';
  document.body.append(box);
  // Stops the video tools too, with the same message.
  throw new Error(problems.map(p=>`${p.line?`Line ${p.line}: `:''}${p.message}`).join('\n'));
}
const get=url=>fetch(url,{cache:'no-store'}).catch(()=>null);

/** Loads a story file, its own drawings and, when made, its voice timings; then plays it.
 * Mistakes are listed on the page instead. file is relative to the page or the project. */
export async function openStory(file) {
  const url=new URL(file,location.href), reply=url.origin===location.origin?await get(url):null;
  if(!reply?.ok) show(file,[{line:null,message:"I can't find this story file. Check its name and folder."}]);
  const {story,problems}=readStory(await reply.text());
  if(problems.length) show(file,problems);
  const drawings={};
  for(const {drawing} of story.scenes) if(drawing && !drawings[drawing]){
    const module=await import(new URL(drawing,url).href).catch(error=>({error}));
    if(typeof module.draw!=='function') show(file,[{line:null,message:module.error
      ?`I can't open the drawing "${drawing}": ${module.error.message}`:`"${drawing}" needs a function called draw.`}]);
    drawings[drawing]=module.draw;
  }
  // Only finished shorts have a voice; stories elsewhere use written lengths.
  const voice=url.pathname.startsWith('/projects/')?await get(new URL('out/captions.json',url)):null;
  document.title=story.title;
  return playStory(story,{drawings,voice:voice?.ok?await voice.json():null});
}
