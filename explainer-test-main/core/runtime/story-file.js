/** Reads a plain-text story. Pure: no canvas, no network, so it also runs in Node.
 * Every choice a story can make is listed here; taisho-story.js draws them. */
export const STORY_CHOICES=Object.freeze({
  style:['dark ink','retro print','woodblock print','rough brush'],
  shot:['close-up','two people','object','wide','medium','low angle','split panel'],
  character:['Sam','Frodo','Gandalf','Aragorn','Galadriel','Gollum','Sauron','King of the Dead','Treebeard'],
  background:['fortress','harbor','village','dark tower','black gate','rocky hills','dead marshes','stone of erech','haunted mountain','dark forest','mount doom'],
  action:['stays still','raises hand to refuse','looks away','bows head','steps back','leans in','holds out an object','crosses arms','puts hand on heart','points','thinks','clasps hands','hides face','shouts','kneels','holds sword','surges up','raises sword','raises staff','walks'],
  object:['One Ring','light of Galadriel','lantern'],
  mood:['serious','gentle','shocked','pained'],
  light:['right','left'],
  view:['front','side right','side left'],
  camera:['creeps in','drops down','climbs','pans','pulls back'],
  layout:['full page','eye strip','low strip','middle strip','side column','corner inset','three steps','broken frame','two beats','diagonal duel','side by side','eye duel','cross cut','trio','reply inset','five cells','shards','film strip','round insets','lightning','three way','scattered cards'],
});
/** What a story without a Style line gets. */
export const DEFAULT_STYLE='rough brush';
/** Styles drawn with the flat ink cast. They share every shot, layout and action. */
export const isPrint=style=>style==='retro print'||style==='woodblock print';
/** Styles with the larger captions. */
const bigWords=style=>isPrint(style)||style==='rough brush';
/** Sounds a story can name. core/audio/scene_sounds.py makes them; every background is also a place. */
export const SOUNDS=Object.freeze(['sword swing','deep hit','low boom','ring shimmer','paper slide','cloth rustle','footsteps','footstep',
  'axe chop','wood creak','tree crash','roar','deep voices','heavy step','leaves rustle','stone crack','wall crash','stones land',
  'fire burst','jaws snap','long fall','steam hiss','blade scrape','wing beat','monster growl','monster breath','eagle cry','wraith shriek','arrow flight']);
/** Manga pages that suit each shot. taisho-panels.js draws them. */
const PAIR_PAGES=['diagonal duel','side by side','eye duel','reply inset','cross cut','trio','three way','scattered cards'],SOLO_PAGES=STORY_CHOICES.layout.filter(l=>l!=='middle strip'&&!PAIR_PAGES.includes(l));
/** Shots that show people head to foot in retro print, and who has a body so far (INK_BODIES in lotr-ink-bodies.js). */
export const BODY_SHOTS=['wide','medium','low angle'],BODY_CAST=['Sam','Frodo','Gandalf','Aragorn'];
const BODY_PAGES={wide:['middle strip','full page'],medium:['full page'],'low angle':['full page']};
const pagesFor=shot=>shot==='split panel'?PAIR_PAGES:shot==='two people'?['full page',...PAIR_PAGES]:BODY_PAGES[shot]??SOLO_PAGES;
/** Pages that look alike at a glance, kept apart when there is a choice. */
const LOOKS=[['middle strip'],['two beats','diagonal duel','side by side'],['eye strip','low strip'],['corner inset','reply inset'],['three steps','eye duel','cross cut'],['side column','trio','film strip'],['full page','broken frame'],['shards','lightning','three way'],['round insets','scattered cards'],['five cells']];
/** One picture and one panel. Easy to overuse, so a mix gets one at most while others are left. */
export const TWO_PART_PAGES=['eye strip','low strip','corner inset','two beats','diagonal duel','side by side','reply inset'];
const lookOf=page=>LOOKS.findIndex(l=>l.includes(page));
const hash=s=>{let h=2166136261;for(const ch of s) h=Math.imul(h^ch.codePointAt(0),16777619);h^=h>>>15;return h>>>0;};
/** Gives every scene its page. The title sets the mix, so each short gets its own; Mix: 2 deals
 * again. No page is used twice unless the story asks for it by name or has more scenes than
 * pages that suit them, and at most one is a plain two-part page. */
export function dealPages(story) {
  if(story.style==='rough brush') return dealRoughPages(story);
  if(!isPrint(story.style)) return story.scenes.map(()=>null);
  // Pages the story asks for are taken first, so the rest are dealt around them.
  const used=new Map(),looks=[],twos=()=>TWO_PART_PAGES.reduce((n,l)=>n+(used.get(l)??0),0),key=tidy(story.title)+(story.mix??1);let last=-1;
  for(const {layout} of story.scenes) if(layout) used.set(layout,(used.get(layout)??0)+1);
  return story.scenes.map((s,i)=>{
    if(s.drawing){last=-1;return null;}
    const next=story.scenes[i+1]?.layout,near=look=>look===last||(next&&look===lookOf(next));
    const rank=l=>(used.get(l)??0)*100+(TWO_PART_PAGES.includes(l)&&twos()?50:0)+(near(lookOf(l))?10:0)+(looks[lookOf(l)]??0),options=pagesFor(s.shot);
    // A wide shot keeps its eyes in a panel the first time: his face is tiny on a phone
    const page=s.layout??(SURGE_ACTIONS.includes(s.action)?'full page':null)??(s.shot==='wide'&&!used.has('middle strip')?'middle strip':null)??[...options].sort((a,b)=>rank(a)-rank(b)||hash(`${key}|${i}|${a}`)-hash(`${key}|${i}|${b}`))[0];
    if(!s.layout) used.set(page,(used.get(page)??0)+1);
    last=lookOf(page);looks[last]=(looks[last]??0)+1;return page;
  });
}
/** Pages of the rough brush style (rough-panels.js) that suit each shot. */
const ROUGH_PAGES={'close-up':['full page','eye strip','low strip','side column','corner inset','three steps','broken frame','shards'],medium:['full page','eye strip','corner inset','side column','broken frame'],wide:['full page','middle strip','corner inset','low strip'],'two people':['full page','eye duel','diagonal duel','reply inset']};
/** Panels only where they earn their place: one scene in a story of three or more, two from six, never side by side, and never
 * on the biggest blow. Two people facing each other come first, then a face too small to read, then a close-up. */
function dealRoughPages({scenes,title,mix}) {
  const pages=scenes.map(s=>s.drawing?null:s.layout??'full page'),panels=l=>l&&l!=='full page',room=(scenes.length>=6?2:scenes.length>=3?1:0)-pages.filter(panels).length,order=['two people','wide','close-up'],key=tidy(title)+(mix??1);
  const could=scenes.map((s,i)=>i).filter(i=>{const s=scenes[i];return !s.drawing&&!s.layout&&!s.impact&&order.includes(s.shot);}).sort((a,b)=>order.indexOf(scenes[a].shot)-order.indexOf(scenes[b].shot)||hash(`${key}|${a}`)-hash(`${key}|${b}`));let left=room;
  for(const i of could){if(left<=0) break;if(panels(pages[i-1])||panels(pages[i+1])) continue;const {shot}=scenes[i],options=shot==='wide'?['middle strip']:ROUGH_PAGES[shot].slice(1);pages[i]=[...options].filter(l=>!pages.includes(l)).sort((a,b)=>hash(`${key}|${i}|${a}`)-hash(`${key}|${i}|${b}`))[0]??'full page';if(panels(pages[i])) left--;}
  return pages;
}
/** Big moments that bring their own page and camera, see taisho-surge.js. */
export const SURGE_ACTIONS=['surges up','raises sword','raises staff'];
/** The few who have this moment, and how each finishes it. Leave everyone else out: it must belong to who they are. */
export const SURGES={Aragorn:'raises sword',Gandalf:'raises staff'};
const canDo=(who,action)=>!SURGE_ACTIONS.includes(action)||who in SURGES&&['surges up',SURGES[who]].includes(action);
/** Choices that only work together. A pair not listed here is fine. */
const SHOT_ACTIONS={
  object:['holds out an object'],
  wide:['stays still','raises hand to refuse','steps back','holds out an object','walks'],
};
/** Actions that need the whole body. Kneeling and walking don't show from the thighs up or from the ground. */
const BODY_ACTIONS={wide:['kneels','holds sword','surges up','walks'],medium:['holds sword'],'low angle':['holds sword','raises sword','raises staff']};
const CHARACTER_LIMITS={
  Gollum:{shot:['close-up','two people','split panel'],action:['stays still','looks away','leans in','points','thinks','clasps hands','hides face'],mood:['serious']},
  Treebeard:{shot:['close-up','two people','split panel'],action:['stays still','looks away','bows head','leans in']},
  Sauron:{shot:['close-up','two people','split panel'],action:['stays still','leans in','crosses arms','points'],mood:['serious']},
};
/** What a style can't do yet. */
const STYLE_LIMITS={
  'dark ink':{shot:['close-up','two people','object','wide','split panel'],character:['Sam','Frodo','Gandalf','Aragorn','Galadriel','Gollum','Sauron'],with:['Sam','Frodo','Gandalf','Aragorn','Galadriel','Gollum','Sauron'],background:['fortress','harbor','village','dark tower','black gate'],layout:[],view:['front'],action:['stays still','raises hand to refuse','looks away','bows head','steps back','leans in','holds out an object','walks']},
  // Side views are drawn, but only the head turns, so they wait until the shoulders can follow.
  'retro print':{shot:['close-up','two people','object','wide','medium','low angle','split panel'],light:['right'],view:['front']},
};
STYLE_LIMITS['woodblock print']=STYLE_LIMITS['retro print'];
/** The rough brush has its own cast and places (rough-cast.js, rough-folk.js, rough-places.js, rough-lands.js), all seen from the side. */
const ROUGH={acts:['stays still','walks','looks away','bows head','leans in','points','raises hand to refuse','puts hand on heart','holds out an object','kneels','holds sword'],
  shots:{'close-up':['stays still','looks away','bows head','leans in'],'two people':['stays still','bows head','leans in','points','raises hand to refuse','puts hand on heart','holds out an object']},
  never:{Gandalf:['looks away','puts hand on heart','kneels','holds sword'],Galadriel:['kneels','holds sword'],Gollum:['puts hand on heart','kneels','holds sword'],Sauron:['puts hand on heart','kneels','holds sword','holds out an object'],
    'King of the Dead':['kneels','holds sword','holds out an object'],Treebeard:['puts hand on heart','kneels','holds sword','holds out an object']}};
STYLE_LIMITS['rough brush']={shot:['close-up','two people','wide','medium'],character:['Sam','Frodo','Gandalf','Aragorn','Galadriel','Gollum','Sauron','King of the Dead','Treebeard'],with:['Sam','Frodo','Gandalf','Aragorn','Galadriel','Gollum','Sauron','King of the Dead','Treebeard'],background:['village','rocky hills','dead marshes','mount doom','fortress','harbor','dark tower','black gate','stone of erech','haunted mountain','dark forest'],action:ROUGH.acts,light:['right'],view:['side right','side left'],camera:[]};
/** What works from the side: hands held up or out would show their edge. */
const SIDE_ACTIONS=['stays still','looks away','bows head','steps back','leans in','crosses arms','puts hand on heart','points','thinks','clasps hands'];
/** Actions with no move to cut in the middle of. */
const STILL_ACTIONS=['stays still','walks',...SURGE_ACTIONS];
const PAIR_SHOTS=['two people','split panel'];

const STORY_LINES=['title','description','style','mix','sounds'];
const SCENE_LINES=['drawing','shot','character','with','background','view','layout','camera','cut','action','object','mood','light','place sound','sound','impact','held pose','length','pause after','meant','words'];
/** Things story-checks.mjs would point out that a scene can say it wants. */
export const MEANT=['loose hand','face covered','face cut','held pose','quiet sound'];
const NEEDED=['shot','character','background','action'];
const DEFAULTS={mood:'serious',light:'right',view:'front',length:null,words:'',layout:null,with:null,object:null,drawing:null};
const LENGTH={min:2,max:20,usual:3};
const choicesFor=key=>STORY_CHOICES[key==='with'?'character':key];

const tidy=s=>s.trim().toLowerCase().replace(/[\s_-]+/g,' ');
const label=s=>s[0].toUpperCase()+s.slice(1);

/** Rules about "With" and "Object", the same in every style. */
function sharedProblems(s,say,body) {
  const {shot,character,action}=s;
  if(PAIR_SHOTS.includes(shot)){
    if(!s.with) say('shot',`The shot "${shot}" needs a second person. Add a line like: With: ${character==='Frodo'?'Sam':'Frodo'}`);
    else if(s.with===character) say('with',`${character} is already in this scene. Pick someone else.`);
  }else if(s.with&&body&&shot==='wide'){
    if(s.with===character) say('with',`${character} is already in this scene. Pick someone else.`);
  }else if(s.with) say('with',`"With" only works in the shots: ${PAIR_SHOTS.join(', ')}.`);
  if(action==='holds out an object'){
    if(!s.object) say('action',`Which object? Add a line like: Object: One Ring`);
  }else if(s.object) say('object','"Object" only works with the action "holds out an object".');
}
/** Checks one scene's choices against each other. */
function pairProblems(s,style) {
  const out=[], say=(key,message)=>out.push({line:s.at[key]??s.line,message});
  const {shot,character,action}=s;
  for(const [key,allowed] of Object.entries(STYLE_LIMITS[style]??{})) if(s[key] && !allowed.includes(s[key])){
    say(key,`The style "${style}" doesn't have the ${key} "${s[key]}" yet.${allowed.length?` Try: ${allowed.join(', ')}.`:' Please remove this line.'}`);return out;
  }
  const pages=(style==='rough brush'?ROUGH_PAGES[shot]:null)??pagesFor(shot);
  if(s.layout && !pages.includes(s.layout)) say('layout',`The layout "${s.layout}" doesn't suit the shot "${shot}". Try: ${pages.join(', ')}.`);
  const body=isPrint(style)&&BODY_SHOTS.includes(shot);
  if(body&&!BODY_CAST.includes(character)){say('shot',`${character} can't be in the shot "${shot}" yet: only the close shots are drawn. Whole bodies so far: ${BODY_CAST.join(', ')}.`);return out;}
  if(style==='rough brush'){
    const can=(ROUGH.shots[shot]??ROUGH.acts).filter(a=>!ROUGH.never[character]?.includes(a)&&!(shot==='medium'&&a==='kneels'));
    if(!can.includes(action)) say('action',`${character} can't do "${action}" in the shot "${shot}" in this style yet. Try: ${can.join(', ')}.`);
    sharedProblems(s,say,false);return out;
  }
  const usual=STORY_CHOICES.action.filter(a=>!Object.values(BODY_ACTIONS).flat().includes(a)),actions=body?[...usual,...BODY_ACTIONS[shot]]:SHOT_ACTIONS[shot]??usual;
  const limits=CHARACTER_LIMITS[character];
  if(body&&!canDo(character,action)){
    say('action',SURGES[character]?`For ${character}, use "${SURGES[character]}".`:`"${action}" isn't for ${character}. Only these people have it: ${Object.entries(SURGES).map(([who,how])=>`${who} (${how})`).join(', ')}.`);return out;
  }
  if(limits?.shot && !limits.shot.includes(shot)) say('shot',`${character} can't be in the shot "${shot}" yet. Try: ${limits.shot.join(', ')}.`);
  else{
    const both=actions.filter(a=>(!limits || limits.action.includes(a))&&canDo(character,a));
    if(!both.includes(action)) say('action',both.length
      ?`${character} can't do "${action}" in the shot "${shot}". Try: ${both.join(', ')}.`
      :`${character} can't be in the shot "${shot}" yet.`);
  }
  if(s.camera&&!(body&&!SURGE_ACTIONS.includes(action))) say('camera',SURGE_ACTIONS.includes(action)?`"${action}" brings its own camera. Please remove this line.`:`"Camera" only works in "retro print", in the shots: ${BODY_SHOTS.join(', ')}.`);
  if(s.layout&&s.layout!=='full page'&&SURGE_ACTIONS.includes(action)) say('layout',`"${action}" fills the whole page. Please remove this line.`);
  if(s.view && s.view!=='front' && !SIDE_ACTIONS.includes(action)) say('view',`"${action}" can't be seen from the side yet. Use View: front, or try: ${SIDE_ACTIONS.join(', ')}.`);
  if(s.mood && limits?.mood && !limits.mood.includes(s.mood)) say('mood',`${character} can't look ${s.mood} yet. Try: ${limits.mood.join(', ')}.`);
  sharedProblems(s,say,body);
  return out;
}

/** Returns {story:{title,style,scenes:[...]}, problems:[{line,message}]}.
 * story is null when there are problems; all of them are reported at once. */
export function readStory(text) {
  const problems=[], story={title:'Untitled',style:DEFAULT_STYLE,scenes:[]};
  let scene=null;
  const problem=(line,message)=>problems.push({line,message});
  text.replace(/^\uFEFF/,'').split(/\r\n|\r|\n/).forEach((raw,i)=>{
    const line=i+1, row=raw.trim();
    if(!row || row.startsWith('#')) return;
    if(/^scene\b[^:]*:?$/i.test(row)){
      scene={line,seen:new Set(),at:{}};story.scenes.push(scene);
      return;
    }
    const colon=row.indexOf(':');
    if(colon<1) return problem(line,`I can't read "${row}". Write it like this: Mood: serious`);
    const key=tidy(row.slice(0,colon)), value=row.slice(colon+1).trim();
    const known=scene?SCENE_LINES:STORY_LINES;
    if(!known.includes(key)){
      if(!scene && SCENE_LINES.includes(key)) return problem(line,`"${label(key)}" belongs under a scene. Add a line saying "Scene 1" above it.`);
      if(scene && STORY_LINES.includes(key)) return problem(line,`"${label(key)}" goes at the top of the file, above "Scene 1".`);
      return problem(line,`I don't know the line "${row.slice(0,colon).trim()}". Try: ${known.map(label).join(', ')}.`);
    }
    const target=scene??story, seen=scene?scene.seen:(story.seen??=new Set());
    if(seen.has(key)) return problem(line,`"${label(key)}" is written twice. Please keep one.`);
    seen.add(key);if(scene) scene.at[key]=line;
    if(!value){
      if(key!=='words') problem(line,`"${label(key)}" is empty.${choicesFor(key)?` Try: ${choicesFor(key).join(', ')}.`:''}`);
      return;
    }
    if(key==='length'){
      const found=/^(\d+(?:\.\d+)?)\s*(?:s|secs?|seconds?)?$/i.exec(value), n=found?Number(found[1]):NaN;
      if(!(n>=LENGTH.min && n<=LENGTH.max)) return problem(line,`I can't use the length "${value}". Try a number from ${LENGTH.min} to ${LENGTH.max}, like: 6 seconds.`);
      target.length=n;
    }else if(key==='pause after'){
      // Silence after the scene's words, for a blow or an ending that has to be watched
      const found=/^(\d+(?:\.\d+)?)\s*(?:s|secs?|seconds?)?$/i.exec(value),n=found?Number(found[1]):NaN;
      if(!(n>=.2&&n<=3)) return problem(line,`I can't use the pause "${value}". Try a number from 0.2 to 3, like: 1.5 seconds.`);
      target.pause=n;
    }else if(key==='title'&&value.length>100){
      return problem(line,`The title is ${value.length} characters. YouTube allows up to 100.`);
    }else if(key==='mix'){
      if(!/^[1-9]\d?$/.test(value)) return problem(line,`I can't use the mix "${value}". Try a whole number from 1 to 99.`);
      target.mix=Number(value);
    }else if(key==='sounds'){
      if(!/^(on|off)$/i.test(value)) return problem(line,`I can't use "${value}" for Sounds. Try: on, off.`);
      target.sounds=value.toLowerCase();
    }else if(key==='place sound'){
      const places=[...STORY_CHOICES.background,'none'],place=places.find(c=>c===tidy(value));
      if(!place) return problem(line,`I don't know the place sound "${value}". Try: ${places.join(', ')}.`);
      target.placeSound=place;
    }else if(key==='sound'){
      // One or more, each with its moment: sword swing at 50%, deep hit at 54%
      if(tidy(value)==='none'){target.sound=[];return;}
      const cues=[];
      for(const part of value.split(',')){
        const found=/^(soft\s+)?(.+?)(?:\s+at\s+(\d+(?:\.\d+)?)\s*%)?$/i.exec(part.trim()),name=SOUNDS.find(c=>c===tidy(found?.[2]??'')),at=Number(found?.[3]??0);
        if(!name||at>100) return problem(line,`I can't use the sound "${part.trim()}". Try one of: ${SOUNDS.join(', ')}, none. Add a moment in the scene like: ${SOUNDS[0]} at 50%`);
        cues.push({name,at:at/100,...(found[1]?{soft:true}:{})});
      }
      target.sound=cues;
    }else if(key==='impact'){
      const found=/^(?:yes|(\d+(?:\.\d+)?)\s*%)$/i.exec(value),at=Number(found?.[1]??50);
      if(!found||at<5||at>90) return problem(line,`I can't use the impact "${value}". Try: yes, or its moment in the scene from 5% to 90%, like: 60%`);
      target.impact=found[1]?at/100:true;
    }else if(key==='held pose'){
      const found=/^(?:yes|(\d+(?:\.\d+)?)\s*%)$/i.exec(value),at=Number(found?.[1]??40);
      if(!found||at<20||at>70) return problem(line,`I can't use the held pose "${value}". Try: yes, or the moment it lands from 20% to 70%, like: 40%`);
      target.held=at/100;
    }else if(key==='meant'){
      const list=value.split(',').map(tidy),odd=list.find(m=>!MEANT.includes(m));
      if(odd!==undefined) return problem(line,`I don't know what "${odd}" means here. Try: ${MEANT.join(', ')}.`);
      target.meant=list;
    }else if(key==='cut'){
      if(tidy(value)!=='on the move') return problem(line,`I can't use the cut "${value}". Try: on the move. Leave the line out for an ordinary cut.`);
      target.cut=true;
    }else if(key==='drawing'){
      if(!/^[\w-]+\.js$/.test(value)) return problem(line,`I can't use the drawing "${value}". It must be a file next to this story, like: garden.js`);
      target.drawing=value;
    }else if(choicesFor(key)){
      const choice=choicesFor(key).find(c=>tidy(c)===tidy(value));
      if(!choice) return problem(line,`I don't know the ${key==='with'?'character':key} "${value}". Try: ${choicesFor(key).join(', ')}.`);
      target[key]=choice;
    }else target[key]=value;
  });
  if(!story.scenes.length) problem(null,'There is no scene yet. Add a line saying "Scene 1".');
  const blows=story.scenes.filter(s=>s.impact);
  if(blows.length&&!bigWords(story.style)) problem(blows[0].at.impact,'"Impact" doesn\'t work in the style "dark ink". Please remove this line.');
  for(const s of blows.slice(1)) problem(s.at.impact,'Only one scene can have an "Impact". Keep it for the biggest blow.');
  const holds=story.scenes.filter(s=>s.held&&!s.drawing);
  if(holds.length&&story.style!=='woodblock print') problem(holds[0].at['held pose'],'"Held pose" only works in the style "woodblock print". Please remove this line.');
  for(const s of holds.slice(1)) problem(s.at['held pose'],'Only one scene can have a "Held pose". Keep it for the turning point.');
  for(const s of holds) if(STILL_ACTIONS.includes(s.action)||s.cut||s.impact) problem(s.at['held pose'],s.cut||s.impact?`"Held pose" can't share a scene with "${s.cut?'Cut':'Impact'}". Please remove one of them.`:`"${s.action}" has no move to hold. Pick another action, or remove this line.`);
  for(const s of story.scenes){
    if(s.drawing){
      const extra=[...s.seen].find(key=>!['drawing','length','pause after','meant','words','place sound','sound','impact'].includes(key));
      if(extra) problem(s.at[extra],`A scene with its own "Drawing" doesn't use "${label(extra)}". Please remove this line.`);
      continue;
    }
    for(const key of NEEDED) if(!s.seen.has(key)) problem(s.line,`This scene has no "${label(key)}" line. Try: ${STORY_CHOICES[key].join(', ')}.`);
    if(NEEDED.every(key=>s[key])) problems.push(...pairProblems(s,story.style));
  }
  // Moves that run on from one scene into the next
  story.scenes.forEach((s,i)=>{
    const before=story.scenes[i-1],after=story.scenes[i+1];
    if(s.cut){
      if(!isPrint(story.style)) problem(s.at.cut,'"Cut: on the move" only works in the style "retro print". Please remove this line.');
      else if(!before||before.character!==s.character||before.action!==s.action) problem(s.at.cut,'"Cut: on the move" finishes what the scene before started, so both need the same Character and Action.');
      else if(!s.action||STILL_ACTIONS.includes(s.action)) problem(s.at.cut,`"${s.action}" can't be cut on the move. Please remove this line.`);
      else if(before.shot===s.shot) problem(s.at.cut,'"Cut: on the move" needs a different Shot from the scene before, or it looks like a jump.');
      else if(before.cut) problem(s.at.cut,'Only two scenes can share one move. Please remove this line.');
    }
    if(s.action==='surges up'&&s.character in SURGES&&!(after?.action===SURGES[s.character]&&after.character===s.character)) problem(s.at.action,`"surges up" ends halfway up. The next scene must finish it: Shot: low angle, Character: ${s.character}, Action: ${SURGES[s.character]}.`);
  });
  problems.sort((a,b)=>(a.line??0)-(b.line??0));
  if(problems.length) return {story:null,problems};
  return {story:{title:story.title,...(story.description?{description:story.description}:{}),style:story.style,...(story.mix?{mix:story.mix}:{}),...(story.sounds?{sounds:story.sounds}:{}),
    scenes:story.scenes.map(({line,seen,at,...s})=>({...DEFAULTS,...s}))},problems};
}

/** When the scene's impact frame lands, in seconds on a whole frame, or null. By itself it lands as the person
 * gives way, or as a sudden move ends. */
const SUDDEN={'raises hand to refuse':2,'steps back':1.8,points:1.7,shouts:1.3};
export function impactAt({impact,length,action,cut}) {
  if(!impact) return null;
  if(['raises sword','raises staff'].includes(action)) return 11/30; // always as it reaches the top
  if(cut&&impact===true&&SUDDEN[action]) return 4/30;
  const t=impact===true?(SUDDEN[action]?SUDDEN[action]*Math.min(.4,length/6):length*.5+.6):impact*length;
  return Math.round(Math.min(t,length-.3)*30)/30;
}

/** The title and description to paste when posting. Without a Description line, the script stands in. */
export function postText(story) {
  const script=story.scenes.map(s=>s.words).filter(Boolean).join(' '),about=story.description??script;
  const said=`${story.title} ${about} ${script}`,named=STORY_CHOICES.character.filter(c=>new RegExp(`\\b${c}\\b`,'i').test(said)).slice(0,3);
  const tags=(named.length?['Lord of the Rings','Tolkien',...named,'Shorts']:['Reliving Bible 3D','Bible Shorts','Shorts']).map(t=>'#'+t.split(' ').map(label).join(''));
  return `TITLE\n${story.title}\n\nDESCRIPTION\n${about}\n\n${tags.join(' ')}\n`;
}

const wordsOf=text=>text.split(/\s+/).filter(Boolean);
const letters=text=>text.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');

/** Better and worse places to split a sentence that needs more than one caption. */
const JOINERS=/^(and|but|then|because|so|when|while|who|until|before|after)$/i,CLINGS=/^(the|a|an|his|her|its|their|to|of|in|at|for|from|by|with|and|but)$/i;
/** Groups words into captions of up to two short lines: [firstWordIndex, text].
 * A long sentence is split where a speaker would pause, so phrases like "then gave it back"
 * stay together and no word is left alone. */
function groupWords(words,perLine=22) {
  const groups=[],size=(a,b)=>words.slice(a,b).join(' ').length;let from=0;
  const caption=(a,b)=>{
    const total=size(a,b),width=Math.min(perLine,total/Math.ceil(total/perLine)+4),lines=[];
    words.slice(a,b).forEach(w=>{
      if(lines.length && `${lines.at(-1)} ${w}`.length<=width) lines[lines.length-1]+=` ${w}`;else lines.push(w);
    });
    if(lines.length===2){
      // Two even lines, never a last word left alone.
      const turn=j=>Math.abs(size(a,j)-size(j,b))+(CLINGS.test(words[j-1])?10:0),fits=[];
      for(let j=a+1;j<b;j++) if(size(a,j)<=perLine&&size(j,b)<=perLine) fits.push(j);
      const j=fits.sort((x,y)=>turn(x)-turn(y))[0];
      if(j) return groups.push([a,`${words.slice(a,j).join(' ')}\n${words.slice(j,b).join(' ')}`]);
    }
    if(lines.length<=2||b-a<4) return groups.push([a,lines.join('\n')]);
    let best=a+2,least=Infinity;
    for(let j=a+2;j<=b-2;j++){
      // A caption of a word or two would only flash by.
      const cost=Math.abs(size(a,j)-size(j,b))+(Math.min(size(a,j),size(j,b))<12?40:0)-(/[,;:—]$/.test(words[j-1])?18:0)-(JOINERS.test(words[j])?8:0)+(CLINGS.test(words[j-1])?10:0);
      if(cost<least){least=cost;best=j;}
    }
    caption(a,best);caption(best,b);
  };
  words.forEach((word,i)=>{
    if(!/[.!?]["'”’]?$/.test(word) && i<words.length-1) return;
    caption(from,i+1);from=i+1;
  });
  return groups;
}

/** Captions timed by text length, for scenes without a voice yet.
 * Returns [startSeconds, text] entries for drawMangaSubtitles. */
export function captionPhrases(text,length,perLine) {
  const words=wordsOf(text),total=words.join(' ').length;
  return groupWords(words,perLine).map(([i,line])=>[length*words.slice(0,i).join(' ').length/total,line]);
}

/** The voiceover script: every scene's words, one scene per line. */
export const narration=story=>story.scenes.map(s=>s.words).filter(Boolean).join('\n');

// Measured from the series voice at its usual speed.
const SECONDS_PER_WORD=.345;

/** Gives every scene a start, length and captions, and the story a duration.
 * With voice timings ({words:[{text,start}],duration}) for this exact script, cuts and
 * captions land on the spoken words. Otherwise lengths are the written or estimated ones. */
export function planStory(story,voice=null) {
  // Retro print has larger captions, so shorter lines.
  const perLine=bigWords(story.style)?19:undefined;
  const pages=dealPages(story);story={...story,scenes:story.scenes.map((s,i)=>({...s,layout:pages[i]}))};
  const spoken=voice?.words && Number.isFinite(voice.duration) && story.scenes.every(s=>s.words)
    && letters(voice.words.map(w=>w.text).join(''))===letters(narration(story));
  if(!spoken){
    let start=0;
    const scenes=story.scenes.map(s=>{
      const talk=s.length??(s.words?Math.max(2,wordsOf(s.words).length*SECONDS_PER_WORD):LENGTH.usual),length=talk+(s.pause??0);
      const scene={...s,start,length,phrases:captionPhrases(s.words,talk,perLine)};
      start+=length;return scene;
    });
    return {...story,voiced:false,duration:start,scenes};
  }
  // Match by letters, because the voice may split or join words differently.
  const starts=[];let at=0;
  for(const w of voice.words){for(let n=letters(w.text).length;n--;) starts[at++]=w.start;}
  at=0;
  const timed=story.scenes.map(s=>{
    const words=wordsOf(s.words),times=words.map(w=>{const time=starts[Math.min(at,starts.length-1)];at+=letters(w).length;return time;});
    return {s,times,groups:groupWords(words,perLine)};
  });
  const scenes=timed.map(({s,times,groups},i)=>{
    const start=i?times[0]:0,end=timed[i+1]?.times[0]??voice.duration;
    return {...s,start,length:end-start,phrases:groups.map(([n,line],j)=>[j?times[n]-start:0,line])};
  });
  return {...story,voiced:true,duration:voice.duration,scenes};
}
