/** Rough grey layouts for a short, from projects/<name>/sketch.txt. They settle where everything goes before
 * anything is drawn properly. Positions and sizes are percentages of a phone picture. */
import {launchHeadlessBrowser} from '../render/browser.mjs';

/** The four choices that make a composition. Two scenes may never share all four. */
export const SHOT={
  camera:['floor','low','eye level','high','straight down','behind','over a shoulder','own eyes'],
  size:['tiny','small','half','fills'],
  place:['left','centre','right','top','bottom','all over'],
  line:['level','rising','falling','upright','radiating','winding','framed'],
};
const TONES={white:'#f4f2ee',light:'#cfccc6',mid:'#8f8c88',dark:'#4a4846',black:'#1d1c1c'};
/** Each shape: its numbers, and the tone it gets when none is named. */
export const SHAPES={
  ground:[['top'],'mid'],hill:[['left height','right height'],'mid'],figure:[['x','top','bottom'],'black'],crowd:[['from x','to x','feet','count','height'],'black'],
  face:[['x','y','size'],'dark'],ring:[['x','y','size','count'],'black'],tree:[['x','top','bottom'],'dark'],disc:[['x','y','size'],'white'],
  box:[['x','y','width','height'],'dark'],stroke:[['x','y','to x','to y','thickness'],'black'],
};
const isNumber=v=>/^-?\d+(\.\d+)?$/.test(v);

export function readSketch(text) {
  const scenes=[],problems=[];let s=null;
  text.split(/\r?\n/).forEach((raw,i)=>{
    const line=raw.trim(),say=message=>problems.push(`Line ${i+1}: ${message}`);if(!line||line.startsWith('#')) return;
    const head=/^scene\s+(\d+)\s*:\s*(.+)$/i.exec(line);
    if(head){s={words:head[2],shot:null,tilt:0,shapes:[]};scenes.push(s);if(Number(head[1])!==scenes.length) say(`this should be Scene ${scenes.length}`);return;}
    if(!s) return say('start with a line like "Scene 1: Sam saved the quest."');
    const shot=/^shot\s*:\s*(.+)$/i.exec(line);
    if(shot){
      const given=shot[1].toLowerCase().split(',').map(v=>v.trim()),keys=Object.keys(SHOT),bad=keys.filter((k,n)=>!SHOT[k].includes(given[n]));
      if(given.length!==4||bad.length) return say(`Shot needs camera, size, place, line. ${(bad.length?bad:keys).map(k=>`${k}: ${SHOT[k].join(' / ')}`).join('. ')}`);
      s.shot=Object.fromEntries(keys.map((k,n)=>[k,given[n]]));return;
    }
    const [name,...rest]=line.toLowerCase().split(/\s+/);
    if(name==='tilt'){if(rest.length!==1||!isNumber(rest[0])) return say('tilt needs one number of degrees');s.tilt=Number(rest[0]);return;}
    if(!Object.hasOwn(SHAPES,name)) return say(`I don't know "${name}". Use ${Object.keys(SHAPES).join(', ')} or tilt.`);
    const [wants,usual]=SHAPES[name],tone=isNumber(rest.at(-1)??'0')?usual:rest.pop();
    if(!Object.hasOwn(TONES,tone)) return say(`"${tone}" isn't a tone. Use ${Object.keys(TONES).join(', ')}.`);
    if(rest.length!==wants.length||!rest.every(isNumber)) return say(`${name} needs ${wants.join(', ')}`);
    s.shapes.push({name,at:rest.map(Number),tone});
  });
  scenes.forEach((x,i)=>{if(!x.shot) problems.push(`Scene ${i+1} has no Shot line`);if(!x.shapes.length) problems.push(`Scene ${i+1} is empty`);});
  if(!scenes.length) problems.push('There are no scenes');
  return {scenes,problems};
}

/** Scenes whose compositions are too alike: any two that share all four choices, or neighbours that share three. */
export function tooAlike(scenes) {
  const found=[],keys=Object.keys(SHOT);
  for(let i=0;i<scenes.length;i++) for(let j=i+1;j<scenes.length;j++){
    const same=keys.filter(k=>scenes[i].shot[k]===scenes[j].shot[k]);
    if(same.length===4) found.push(`Scenes ${i+1} and ${j+1} have the same composition: ${keys.map(k=>scenes[i].shot[k]).join(', ')}.`);
    else if(j===i+1&&same.length===3) found.push(`Scenes ${i+1} and ${j+1} follow each other and share ${same.join(', ')}.`);
  }
  return found;
}

/** Habits: the same opening or ending as an earlier short, or three scenes in the same order.
 * shots and each earlier list are [camera, size, place, line] per scene. */
export function habits(shots,earlier) {
  const same=(a,b)=>a.filter((v,i)=>v===b[i]).length>=3,found=[];
  for(const {name,shots:old} of earlier){
    if(!old.length||!shots.length) continue;
    if(same(shots[0],old[0])) found.push(`It opens like "${name}": ${old[0].join(', ')}.`);
    if(same(shots.at(-1),old.at(-1))) found.push(`It ends like "${name}": ${old.at(-1).join(', ')}.`);
    const run=shots.findIndex((_,i)=>i+2<shots.length&&old.some((_,j)=>j+2<old.length&&[0,1,2].every(k=>same(shots[i+k],old[j+k]))));
    if(run>=0) found.push(`Scenes ${run+1} to ${run+3} follow the same order as part of "${name}".`);
  }
  return found;
}

const figure=(x,top,bottom,fill)=>{const h=bottom-top,X=v=>x+v*h,Y=v=>top+v*h;
  return `<g fill="${fill}"><ellipse cx="${x}" cy="${Y(.075)}" rx="${h*.05}" ry="${h*.075}"/><path d="M${X(-.03)} ${Y(.14)}C${X(-.13)} ${Y(.16)} ${X(-.13)} ${Y(.2)} ${X(-.15)} ${Y(.5)}L${X(-.1)} ${Y(.51)}L${X(-.08)} ${Y(.3)}L${X(-.09)} ${Y(1)}H${X(-.015)}L${x} ${Y(.6)}L${X(.015)} ${Y(1)}H${X(.09)}L${X(.08)} ${Y(.3)}L${X(.1)} ${Y(.51)}L${X(.15)} ${Y(.5)}C${X(.13)} ${Y(.2)} ${X(.13)} ${Y(.16)} ${X(.03)} ${Y(.14)}Z"/></g>`;};
/** Hand-drawn scenes, [{n,code}], where someone walks without a planted foot: ent needs by, treebeard needs feet. */
export function walkNotes(drawings) {
  return drawings.flatMap(({n,code})=>code.split(/(?=\b(?:ent|treebeard)\()/).filter(part=>{const who=/^(ent|treebeard)\(/.exec(part)?.[1],call=part.split(';')[0];return who&&/\bstep:/.test(call)&&!(who==='ent'?/\bby:/:/\bfeet:/).test(call);}).slice(0,1).map(()=>`in scene ${n} someone walks without a planted foot, so it may slide. Give ent "by" or treebeard "feet" (core/runtime/ink-moves.js), unless the feet are out of the picture.`));
}
/** One scene as an SVG, 1080 by 1920. */
export function drawSketch({shapes,tilt}) {
  const W=v=>v*10.8,H=v=>v*19.2,far=4000;
  const draw=({name,at:[a,b,c,d,e],tone})=>{const f=TONES[tone],ink=tone==='black'||tone==='dark'?TONES.light:TONES.black;
    if(name==='ground') return `<rect x="${-far}" y="${H(a)}" width="${far*3}" height="${far}" fill="${f}"/>`;
    if(name==='hill'){const m=(H(b)-H(a))/1080;return `<path d="M${-far} ${H(a)-m*far}L${far*2} ${H(a)+m*far*2}V${far*3}H${-far}Z" fill="${f}"/>`;}
    if(name==='figure') return figure(W(a),H(b),H(c),f);
    if(name==='crowd') return Array.from({length:d},(_,i)=>{const x=W(d>1?a+(b-a)*i/(d-1):(a+b)/2),y=H(c)+(i%2?0:H(e)*.06);return figure(x,y-H(e)*(.92+.08*(i%3)),y,f);}).join('');
    if(name==='face'){const x=W(a),y=H(b),r=H(c)/2;return `<ellipse cx="${x}" cy="${y}" rx="${r*.68}" ry="${r}" fill="${f}"/>${[-1,1].map(s=>`<ellipse cx="${x+s*r*.27}" cy="${y-r*.08}" rx="${r*.13}" ry="${r*.07}" fill="${ink}"/>`).join('')}<path d="M${x-r*.2} ${y+r*.45}H${x+r*.2}" stroke="${ink}" stroke-width="${r*.06}"/>`;}
    if(name==='ring') return Array.from({length:d},(_,i)=>{const q=i/d*2*Math.PI,r=W(c)/2;return `<circle cx="${W(a)+Math.cos(q)*r}" cy="${H(b)+Math.sin(q)*r}" r="${r*Math.min(.24,2.2/d)}" fill="${f}"/>`;}).join('');
    if(name==='tree'){const h=H(c)-H(b),x=W(a);return `<g fill="${f}"><path d="M${x-h*.05} ${H(b)+h*.3}L${x-h*.09} ${H(c)}H${x+h*.09}L${x+h*.05} ${H(b)+h*.3}Z"/><ellipse cx="${x}" cy="${H(b)+h*.22}" rx="${h*.24}" ry="${h*.22}"/></g>`;}
    if(name==='disc') return `<circle cx="${W(a)}" cy="${H(b)}" r="${W(c)/2}" fill="${f}"/>`;
    if(name==='box') return `<rect x="${W(a)}" y="${H(b)}" width="${W(c)}" height="${H(d)}" fill="${f}"/>`;
    return `<path d="M${W(a)} ${H(b)}L${W(c)} ${H(d)}" stroke="${f}" stroke-width="${W(e)}" stroke-linecap="round"/>`;};
  return `<svg viewBox="0 0 1080 1920" style="background:#e3e0da"><g transform="rotate(${tilt} 540 960)">${shapes.map(draw).join('')}</g><rect x="110" y="1330" width="860" height="125" rx="12" fill="#ffffffb0" stroke="#c0392b" stroke-width="4" stroke-dasharray="16 12"/></svg>`;
}

const safe=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
export async function saveSketch(scenes,file) {
  const html=`<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:1300px;padding:36px;background:#fff;color:#222;font:20px/1.4 Georgia,serif}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:26px 20px}svg{width:100%;display:block;overflow:hidden}p{margin-top:8px}.shot{color:#666;font-size:17px;margin-top:2px}.key{margin:0 0 20px;color:#666}</style>
<p class="key">Rough layouts. The dashed box is where the caption goes.</p><div class="grid">${scenes.map((s,i)=>`<section>${drawSketch(s)}<p>${i+1}. ${safe(s.words)}</p><p class="shot">${Object.values(s.shot).join(', ')}</p></section>`).join('')}</div>`;
  const browser=await launchHeadlessBrowser();
  try{const page=await browser.newPage({viewport:{width:1300,height:900}});await page.setContent(html,{waitUntil:'load'});await page.screenshot({path:file,fullPage:true});}finally{await browser.close();}
}
