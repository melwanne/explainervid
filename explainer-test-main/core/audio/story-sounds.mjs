/** Decides which place and action sounds a story short plays, and when. scene_sounds.py makes them.
 * A story can name its own with "Place sound" and "Sound", or turn all of them off with "Sounds: off". */
import {PRINT_PAGES} from '../runtime/taisho-panels.js';
import {impactAt} from '../runtime/story-file.js';
import {surgeClock} from '../runtime/taisho-acting.js';

const CLOTH=['raises hand to refuse','crosses arms','puts hand on heart','points','hides face','clasps hands','kneels','shouts'];
/** The sounds a scene makes by itself. at is a fraction of the scene. */
function usual(scene,before,paper) {
  const cues=[];
  if(scene.character==='Sauron'&&before?.character!=='Sauron') cues.push({name:'low boom',at:0});
  if(['walks','steps back'].includes(scene.action)) cues.push({name:'footsteps',at:.15});
  if(scene.action==='surges up'){const {when}=surgeClock(scene.length);for(const [name,t] of [['low boom',0],['deep hit',1.74],['ring shimmer',2.78],['cloth rustle',3.13],['sword swing',3.5]]) if(!cues.some(c=>c.name===name)) cues.push({name,at:when(t)/scene.length});}
  if(['raises sword','raises staff'].includes(scene.action)) cues.push({name:'ring shimmer',at:Math.min(.9,.4/scene.length)});
  if(CLOTH.includes(scene.action)) cues.push({name:'cloth rustle',at:.22});
  if(scene.object==='One Ring') cues.push({name:'ring shimmer',at:.25});
  // The blow is heard on the frame it is seen.
  if(scene.impact) cues.push({name:'deep hit',at:impactAt(scene)/scene.length});
  // Panels arrive in every scene, so only some are heard.
  if(paper) cues.push({name:'paper slide',at:.02});
  return cues.sort((a,b)=>a.at-b.at);
}

/** What viewers expect to hear when the words name an action: [the words, the sounds that fit]. */
const HEARD=[
  [/\b(fell(ed|ing)|chop\w*|hew(ed|n|ing)?|axes?)\b/i,['axe chop','tree crash']],
  [/\b(roar\w*|bellow\w*|howl\w*)\b/i,['roar']],
  [/\b(march(ed|ing|es)?|walk(ed|ing|s)?|ran|running|fled|chased?|climb(ed|ing|s)?|strode|follow(ed|ing|s)?)\b/i,['footsteps','footstep','heavy step']],
  [/\b(struck|strikes?|smote|smash\w*|crash\w*|broke|breaks?|shattered|stabb\w*|slew|slain|fought|attack\w*)\b/i,['deep hit','sword swing','axe chop','tree crash','low boom']],
  [/\b(bit|bites?|bitten)\b/i,['jaws snap','deep hit']],
  [/\b(fell|falls|falling|plunged|plummeted)\b/i,['long fall','fire burst','deep hit','low boom','tree crash','wall crash','stones land','heavy step']],
  [/\b(tore|torn|tears?|toppled?|collaps\w*|crumbl\w*)\b/i,['wall crash','stone crack','tree crash','deep hit']],
  [/\b(drew|swung|swings?) (his|her|their|the|a) (sword|blade)\b/i,['sword swing']],
];
/** Problems and advice about a story's sounds. A hand-drawn scene can't add its own, so it must say what is heard. */
export function soundNotes(plan) {
  if(plan.sounds==='off') return {missing:[],notes:[]};
  const {scenes}=planSounds(plan),missing=[],notes=[];
  plan.scenes.forEach((s,i)=>{
    if(s.drawing&&!s.sound){missing.push(i+1);return;}
    const cues=scenes[i].cues,word=HEARD.map(([says,fits])=>[says.exec(s.words??'')?.[0],fits]).find(([w,fits])=>w&&!cues.some(c=>fits.includes(c)));
    if(word) notes.push(`scene ${i+1} says "${word[0]}" but nothing like it is heard. Add ${word[1].slice(0,2).join(' or ')} at the moment it happens, unless the picture shows something else.`);
    else if(s.drawing&&!s.sound.length) notes.push(`scene ${i+1} has "Sound: none". Keep it only if nothing important happens there.`);
  });
  return {missing,notes};
}

/** plan is from planStory(). Returns {places,cues,scenes}, or null when the story is silent. */
export function planSounds(plan) {
  if(plan.sounds==='off') return null;
  const places=[],cues=[],scenes=[];let lastPaper=-2;
  plan.scenes.forEach((s,i)=>{
    const place=s.placeSound??s.background??null,before=plan.scenes[i-1];
    const panels=s.layout&&PRINT_PAGES[s.layout].tall.panels?.length,paper=Boolean(panels&&i&&i-lastPaper>1&&!s.sound);
    if(paper) lastPaper=i;
    const list=s.sound??usual(s,before,paper);
    if(place&&place!=='none'){
      const last=places.at(-1),end=s.start+s.length;
      if(last?.name===place&&Math.abs(last.end-s.start)<.001) last.end=end;
      else places.push({name:place,start:s.start,end});
    }
    for(const c of list) cues.push({name:c.name,t:s.start+s.length*c.at,...(c.soft?{soft:true}:{})});
    scenes.push({place:place==='none'?null:place,cues:list.map(c=>c.name),at:list.map(c=>s.length*c.at)});
  });
  const round=n=>Math.round(n*1000)/1000;
  return {places:places.map(p=>({...p,start:round(p.start),end:round(p.end)})),cues:cues.map(c=>({...c,t:round(c.t)})),scenes};
}
