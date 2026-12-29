import fs from 'node:fs';
import path from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {REPO_ROOT, isDirectCliRun} from '../render/server.mjs';
import {runReadcheck} from '../render/readcheck.mjs';
import {buildQaContactSheet} from '../render/qa-sheet.mjs';
import {renderExplainer} from '../render/render-video.mjs';
import {audio, verifyMaster} from './short-audio.mjs';

const usage=`npm run short -- prepare <episode> [--edge]
npm run short -- review <episode>
npm run short -- approve <episode> <review-id>
npm run short -- render <episode>
npm run short -- verify <episode>
Only use --edge after script/storyboard approval. Inspect the sheet before approving.`;
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
function save(file,value) {
  const tmp=file+'.'+randomUUID();
  fs.writeFileSync(tmp,JSON.stringify(value,null,2)+'\n');
  fs.renameSync(tmp,file);
}
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');

export function paths(id,root=REPO_ROOT) {
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(id||'')) throw Error('Expected a project slug');
  const dir=path.join(root,'projects',id), out=path.join(dir,'out');
  const reports=path.join(root,'out','short-runner',id);
  return {id,root,dir,out,reports,script:path.join(dir,'narration.txt'),target:path.join(dir,'index.html'),
    master:path.join(out,'short-9x16.mp4'),poster:path.join(out,'poster.webp'),
    review:path.join(reports,'review.json'),approval:path.join(reports,'approval.json')};
}

// Conservative dependency set: shared packs may be imported dynamically.
export function revision(p,{speech=true}={}) {
  const hash=createHash('sha256');
  function visit(file) {
    if (fs.lstatSync(file).isSymbolicLink()) throw Error(`Unsupported linked input: ${file}`);
    if (fs.statSync(file).isDirectory()) {
      for (const name of fs.readdirSync(file).sort()) {
        const child=path.join(file,name);
        // Studio keeps a project's title and status in meta.json. It never changes the picture.
        if (child!==p.out && child!==path.join(p.dir,'meta.json')) visit(child);
      }
    } else hash.update(JSON.stringify([path.relative(p.root,file),digest(file)]));
  }
  visit(p.dir);
  for (const name of ['runtime','characters','environments','render']) visit(path.join(p.root,'core',name));
  if (speech) for (const name of ['voice.wav','mix.wav','captions.json','captions.srt']) {
    const file=path.join(p.out,name);
    if (name!=='captions.srt'||fs.existsSync(file)) visit(file);
  }
  return hash.digest('hex');
}

const pictures=['sheet.png','qa_shot1.png','phone.png'];
export function proof(p,r) {
  const images=pictures.map(name=>digest(path.join(p.reports,name)));
  return createHash('sha256').update(JSON.stringify([p.id,r.source,r.run,r.check,r.qa,images])).digest('hex').slice(0,16);
}
function requirePacing(r) {
  if (r.qa.audioTelemetry?.deadAirWarning !== false)
    throw Error('Resolve missing audio telemetry or unplanned silence before approval or render');
}
export function current(p,approved=false) {
  if (!fs.existsSync(p.review)) throw Error('Run review first');
  const r=read(p.review);
  if (!r.check.passed || !r.qa.ok || r.source!==revision(p) || r.id!==proof(p,r))
    throw Error('Inputs or previews changed. Repeat review and approval.');
  if (approved) requirePacing(r);
  if (approved && (!fs.existsSync(p.approval)||read(p.approval).id!==r.id))
    throw Error('Current sheet requires explicit approval');
  return r;
}

async function review(p,speech) {
  if (fs.existsSync(p.review)) {
    try { return current(p); } catch { /* stale review */ }
  }
  const source=revision(p), target=p.target;
  const check=await runReadcheck({target});
  save(path.join(p.reports,'readcheck.json'),check);
  if (!check.passed) throw Error(Object.values(check.aspects).flatMap(a=>a.issues).join('; '));
  const duration=check.aspects['9:16'].duration;
  if (Math.abs(duration-speech.data.duration)>0.04) throw Error('Align scene duration to narration before review');
  const qa=await buildQaContactSheet({target,samples:16,outPath:path.join(p.reports,'sheet.png')});
  await buildQaContactSheet({target,samples:16,scale:1/3,showShortsUi:false,captureShot1:false,
    outPath:path.join(p.reports,'phone.png')});
  if (source!==revision(p)) throw Error('Files changed during review. Retry.');
  const r={source,run:randomUUID(),check,qa};
  r.id=proof(p,r);
  save(p.review,r);
  return r;
}

export function approve(p,id) {
  const r=current(p);
  if (id!==r.id) throw Error('Use the ID of the current reviewed sheet');
  requirePacing(r);
  save(p.approval,{id,date:new Date().toISOString()});
}

export function protect(p) {
  for (const file of [p.master,p.poster]) if (fs.existsSync(file))
    throw Error(`Protected output: ${file}. Archive it manually before a new render.`);
}
async function render(p,speech) {
  const r=current(p,true);
  protect(p);
  const work=fs.mkdtempSync(path.join(p.reports,'render-'));
  const outMp4=path.join(work,'master.mp4'), outPoster=path.join(work,'poster.webp');
  await renderExplainer({target:p.target,aspect:'9:16',fps:30,scale:1,economy:false,
    audioPath:path.join(p.out,'mix.wav'),outMp4,outPoster});
  const result=verifyMaster(outMp4,speech,r.check.aspects['9:16'].duration);
  if (current(p,true).id!==r.id) throw Error('Review changed during render');
  protect(p);
  // Publish without replacing any existing file, even in a race with another exporter.
  fs.linkSync(outPoster,p.poster);
  fs.linkSync(outMp4,p.master);
  fs.unlinkSync(outPoster); fs.unlinkSync(outMp4); fs.rmdirSync(work);
  return {...result,review:r.id,master:p.master};
}

export async function run(args) {
  const [stage,id,option,...extra]=args;
  if (!stage||stage==='--help') return console.log(usage);
  if (!['prepare','review','approve','render','verify'].includes(stage)||!id||extra.length||
      (option!==undefined && stage!=='approve' && !(stage==='prepare' && option==='--edge'))) throw Error(usage);
  const p=paths(id);
  if (!fs.statSync(p.script,{throwIfNoEntry:false})?.isFile()) throw Error(`Missing ${p.script}`);
  fs.mkdirSync(p.reports,{recursive:true});
  if (stage==='prepare') fs.mkdirSync(p.out,{recursive:true});
  const speech=audio(p,stage==='prepare',option==='--edge');
  const {words,cues,duration}=speech.data;
  let result={stage,id,duration,words:words.length,cues:cues.length,voiceCorrelation:speech.voiceCorrelation};
  if (stage==='review') {
    const r=await review(p,speech);
    const {hookStaticWarning,hookHoldWarning,audioTelemetry}=r.qa;
    console.dir({hookStaticWarning,hookHoldWarning,audioTelemetry},{depth:null});
    console.log(`Both aspects passed. Inspect ${pictures.map(n=>path.join(p.reports,n)).join('\n')}`);
    if (audioTelemetry?.deadAirWarning !== false) console.log('Blocked: missing audio telemetry or unplanned silence');
    else console.log(`Only if approved: npm run short -- approve ${id} ${r.id}`);
    return;
  }
  if (stage==='approve') { approve(p,option); return console.log('Approved review',option); }
  if (stage==='render') result={...result,...await render(p,speech)};
  if (stage==='verify') result={...result,...verifyMaster(p.master,speech),master:p.master};
  result.checked=new Date().toISOString();
  save(path.join(p.reports,stage+'.json'),result);
  console.log(result);
}
if (isDirectCliRun(import.meta.url)) run(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});