/** Plain-code checks of a short's figures, so that repeated drawing faults are found before the critic is asked: hands that have come
 * off their arms, faces covered or cut off, and poses held too long. The figures note their own joints, see figure-log.js; no
 * picture is judged by a model. Everything here is advice: it names the scene, the moment and the fault, and never stops a video. */
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';

/** Frames a second that are looked at. Every limit below lasts longer than two of them. */
export const FPS=6;
/** Draws the whole short once, without saving pictures, and returns {plan,frames}: a frame is {scene,t,...what the figures noted}.
 * Two tabs share the work. */
export async function record(url,{fps=FPS,tabs=2}={}) {
  const srv=url.startsWith('http')?null:await startStaticServer(),browser=await launchHeadlessBrowser();
  try{
    const parts=await Promise.all(Array.from({length:tabs},async(_,tab)=>{
      const page=await browser.newPage({viewport:{width:540,height:960}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(`${srv?.baseUrl??''}${url}?capture=1&aspect=9:16`);
      await page.waitForFunction(()=>window.READY||document.querySelector('main'),null,{timeout:60000}).catch(()=>{});
      if(!await page.evaluate(()=>window.READY&&Boolean(window.STAGE?.story))) throw Error(`The story didn't load:\n${errors.join('\n')}`);
      return page.evaluate(async({fps,tab,tabs})=>{
        const {watch}=await import('/core/runtime/figure-log.js'),{canvas,story:plan}=window.STAGE,frames=[],short=v=>Array.isArray(v)?v.map(short):typeof v==='number'?Math.round(v*10)/10:v;
        for(let n=tab;n/fps<plan.duration-.4;n+=tabs){ // the last third of a second wipes to the opening
          const t=n/fps+.004,scene=Math.max(0,plan.scenes.findLastIndex(s=>s.start<=t)),f=watch(canvas,()=>window.seekTo(t));
          frames.push({n,t:n/fps,scene,...f,limbs:f.limbs.map(l=>({k:Math.round(l.k*1000)/1000,q:short(l.q)}))});
        }
        // The first drawing of each scene, which the beat above can miss: a panel still sliding in hides some faults for good
        if(!tab) plan.scenes.forEach((s,scene)=>{const t=s.start+.004,{arms,fists,W,H}=watch(canvas,()=>window.seekTo(t));frames.push({n:t*fps,t,scene,opening:true,arms,fists,W,H});});
        return {plan,frames};
      },{fps,tab,tabs});
    }));
    return {plan:parts[0].plan,frames:parts.flatMap(p=>p.frames).sort((a,b)=>a.n-b.n)};
  }finally{await browser.close();await srv?.close();}
}

/** What a scene can mark as wanted, with a line like "Meant: face covered". */
const NAMES={balrog:'the Balrog',hurin:'Húrin',huor:'Huor',turgon:'Turgon',gandalf:'Gandalf',man:'the soldier',orc:'the orc',troll:'the troll'},nameOf=who=>NAMES[who]??who;
const apart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),count=(s,c)=>s.split(c).length-1,sec=t=>`${t.toFixed(1)} s`;
/** The stretches where test(frame) stays true, as [from, to] in seconds, at least `least` long. A frame stands for the time to the next. */
function stretches(frames,step,least,test) {
  const out=[],on=frames.map(test),ok=on.map((v,i)=>v||on[i-1]&&on[i+1]);let from=null,last; // one odd frame doesn't end it
  frames.forEach((f,i)=>{if(ok[i]){from??=f.t;last=f.t;}else if(from!==null){out.push([from,last+step]);from=null;}});
  if(from!==null) out.push([from,last+step]);
  return out.filter(([a,b])=>b-a>=least-1e-6);
}

/** Arms whose hand is drawn somewhere else: [who, how far off in pixels]. A hand the figure draws itself is always joined, so this
 * looks at arms whose closed hand or weapon the scene places. */
export function looseHands({arms,fists,W,H}) {
  const own=arms.filter(a=>!a.bare),free=fists.filter(f=>f.grip||!own.some(a=>apart(f.at,a.end)<a.r*1.5)),inside=([x,y])=>x>0&&y>0&&x<W&&y<H,out=[];
  for(const a of arms){
    const long=apart(a.from,a.want),off=free.filter(f=>a.bare?!f.grip:f.grip&&apart(f.at,a.want)<f.r).map(f=>({gap:apart(f.at,a.end),f})).sort((p,q)=>p.gap-q.gap)[0];
    // Further than the arm itself, it is somebody else's hand
    if(off&&off.gap>2*off.f.r&&off.gap<1.2*long&&(inside(a.end)||inside(off.f.at))) out.push([a.who,off.gap]);
  }
  return out;
}
/** Arms that end in a stump: the scene said it draws the closed hand itself, and drew none near the wrist. */
export const stumps=({arms,fists,W,H})=>arms.filter(a=>a.bare&&a.end[0]>0&&a.end[1]>0&&a.end[0]<W&&a.end[1]<H&&!fists.some(f=>!f.grip&&apart(f.at,a.end)<1.2*apart(a.from,a.want))).map(a=>a.who);
/** Faces that can't be seen: [who, 'covered' or 'cut']. Small ones, and heads wholly outside the picture, are left alone. */
export function hiddenFaces({faces,H}) {
  const out=[],done=new Set();
  faces.forEach((f,i)=>{
    if(done.has(i)) return;
    // The same head drawn twice in one place, as when one look gives way to another: a spot is seen if either shows it
    const same=faces.map((g,j)=>j).filter(j=>j>=i&&faces[j].who===f.who&&apart(faces[j].box[0],f.box[0])<f.tall*.5);same.forEach(j=>done.add(j));
    const spots=[...f.spots].map((_,k)=>{const all=same.map(j=>faces[j].spots[k]);return all.includes('.')?'.':all.includes('-')?'-':all.at(-1);}).join(''),n=spots.length,off=count(spots,'o');
    // A close-up behind a panel's borders shows only a strip of the face, on purpose
    if(f.tall<H*.022||off===n||count(spots,'-')>=n*.6) return;
    if(off>=n*.3) out.push([f.who,'cut']);else if(count(spots,'x')>=(n-off)*.35) out.push([f.who,'covered']);
  });
  return out;
}
/** How far the limbs moved between two frames, in pixels at the size they are seen. Infinity when others are in the picture. */
export function moved(a,b) {
  if(a.limbs.length!==b.limbs.length) return Infinity;let most=0;
  for(let i=0;i<a.limbs.length;i++){const p=a.limbs[i].q,q=b.limbs[i].q;if(p.length!==q.length) return Infinity;for(let j=0;j<p.length;j++) most=Math.max(most,apart(p[j],q[j])*Math.min(a.limbs[i].k,b.limbs[i].k));}
  return most;
}
/** Seconds a hand may be off its arm, a face hidden or cut, and a pose held. */
export const LIMITS={hand:.3,face:.6,held:1.4};
/** [{scene, at, kind, text}], in order of time. scene counts from 1. */
export function judge({plan,frames},{fps=FPS}={}) {
  const step=1/fps,found=[];
  plan.scenes.forEach((s,i)=>{
    const all=frames.filter(f=>f.scene===i),F=all.filter(f=>!f.opening),meant=s.meant??[],say=(kind,at,text)=>{if(!meant.includes(kind)) found.push({scene:i+1,at,kind,text});},when=([a,b])=>`${sec(a)} to ${sec(Math.min(b,s.start+s.length))}`;
    const hands=F.map(f=>({t:f.t,off:looseHands(f)}));
    for(const who of new Set(hands.flatMap(f=>f.off.map(([w])=>w)))) for(const w of stretches(hands,step,LIMITS.hand,f=>f.off.some(([x])=>x===who))){
      const gap=Math.max(...hands.filter(f=>f.t>=w[0]&&f.t<w[1]).flatMap(f=>f.off.filter(([x])=>x===who).map(([,g])=>g)));
      say('loose hand',w[0],`${nameOf(who)}'s hand is not joined to the arm (${when(w)}, up to ${Math.round(gap)} pixels off). Bring the hand closer to the body, or turn the shoulder towards it.`);
    }
    // One drawing is enough: a missing hand is never wanted
    for(const who of new Set(all.flatMap(stumps))){const at=all.filter(f=>stumps(f).includes(who)).map(f=>f.t);
      say('loose hand',at[0],`${nameOf(who)}'s arm ends without a hand (${at.length>1?`${sec(at[0])} to ${sec(at.at(-1))}`:`at ${sec(at[0])}`}). The pose says hand:'none', so the scene must draw it in every frame, with gripping() or fist(): a hand drawn any other way isn't seen here.`);}
    const faces=s.layout&&s.layout!=='full page'?[]:F.map(f=>({t:f.t,off:hiddenFaces(f)}));
    for(const [kind,text] of [['covered',"face is covered by something in front of it"],['cut',"face is cut off by the edge of the picture"]])
      for(const who of new Set(faces.flatMap(f=>f.off.filter(([,k])=>k===kind).map(([w])=>w)))) for(const w of stretches(faces,step,LIMITS.face,f=>f.off.some(([x,k])=>x===who&&k===kind))) say(`face ${kind}`,w[0],`${nameOf(who)}'s ${text} (${when(w)}).`);
    // Only hand-drawn scenes choose their own timing, and a written pause is a hold on purpose
    if(s.drawing){
      const G=F.filter(f=>f.t<s.start+s.length-(s.pause??0));
      for(let a=0;a<G.length;){let b=a;while(b+1<G.length&&G[a].limbs.length&&moved(G[a],G[b+1])<G[a].H*.0125) b++;
        const end=Math.min(b+1<G.length?G[b+1].t:G[b].t+step,s.start+s.length-(s.pause??0));if(b>a&&end-G[a].t>=LIMITS.held) say('held pose',G[a].t,`nobody moves for ${sec(end-G[a].t)} (${when([G[a].t,end])}), whatever snow, fire or the camera do. Start the action sooner, or give someone a small move.`);
        a=Math.max(a+1,b);}
    }
  });
  return found.sort((a,b)=>a.at-b.at);
}
/** The findings as lines to read. */
export const lines=found=>found.map(f=>`Scene ${f.scene}: ${f.text}`);
/** Checks a short's page and returns what it found. */
export async function checkFigures(url) {return judge(await record(url));}
