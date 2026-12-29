/** Shows how a short moves: a row of close frames for every scene, and how much each scene changes. */
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import {launchHeadlessBrowser} from '../render/browser.mjs';

const W=90,H=160,FPS=10,ROW_FPS=30;
/** Average change between frames a tenth of a second apart, per scene, leaving out the caption and the cuts. */
export function changes(frames,scenes) {
  const y1=Math.round(H*.68),y2=Math.round(H*.77);
  return scenes.map(({start,length})=>{
    const from=Math.ceil((start+.12)*FPS),to=Math.min(frames.length-1,Math.floor((start+length-.12)*FPS)),all=[];
    for(let f=from+1;f<=to;f++){let sum=0,n=0;for(let i=0;i<W*H;i++){const y=(i/W)|0;if(y>=y1&&y<y2) continue;sum+=Math.abs(frames[f][i]-frames[f-1][i]);n++;}all.push(sum/n);}
    // The middle value: one flash or impact doesn't make a stiff scene lively.
    all.sort((a,b)=>a-b);return all.length?all[all.length>>1]:0;
  });
}
export function measure(video,scenes) {
  const raw=execFileSync('ffmpeg',['-nostdin','-v','error','-i',video,'-vf',`fps=${FPS},scale=${W}:${H},format=gray`,'-f','rawvideo','pipe:1'],{maxBuffer:256*1024*1024,windowsHide:true});
  return changes(Array.from({length:Math.floor(raw.length/(W*H))},(_,i)=>raw.subarray(i*W*H,(i+1)*W*H)),scenes);
}
/** Ten moments of a scene, first to last, at uneven steps. Even ones can hit the same point of every stride, and a running figure
 * then looks frozen. The same scene always gets the same moments. */
export function moments(start,length,count=10) {
  const step=(length-.12)/(count-1);
  return Array.from({length:count},(_,k)=>start+.05+step*(k+(k&&k<count-1?((k*.618034)%1-.5)*.7:0)));
}
/** One row per scene: ten frames from its start to its end, each with its own time. */
export async function saveMotion(video,scenes,file) {
  const dir=fs.mkdtempSync(path.join(path.dirname(file),'.motion-'));
  try{
    // One pass over the video; a moment past its last frame shows the last frame
    execFileSync('ffmpeg',['-nostdin','-v','error','-i',video,'-vf',`fps=${ROW_FPS},scale=200:-2,format=yuvj420p`,'-q:v','3',path.join(dir,'%05d.jpg')],{windowsHide:true});
    const count=fs.readdirSync(dir).length;
    const rows=scenes.map(({start,length,words},i)=>{
      const shots=moments(start,length).map(t=>{const n=Math.min(count,1+Math.round(t*ROW_FPS));
        return `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir,`${String(n).padStart(5,'0')}.jpg`)).toString('base64')}"><figcaption>${(t-start).toFixed(2)} s</figcaption></figure>`;}).join('');
      return `<p>Scene ${i+1} · ${start.toFixed(1)}s to ${(start+length).toFixed(1)}s · ten frames at uneven times, counted from the scene's start · ${(words??'').replace(/[&<>]/g,'')}</p><div>${shots}</div>`;}).join('');
    const browser=await launchHeadlessBrowser();
    try{const page=await browser.newPage({viewport:{width:2030,height:900}});await page.setContent(`<!doctype html><meta charset="utf-8"><style>*{margin:0}body{padding:10px;background:#17111c;color:#fff6e2;font:20px Georgia,serif}div{display:flex;gap:2px}img{width:199px;display:block}figcaption{font-size:16px;text-align:center;opacity:.75}p{margin:12px 0 5px}</style>${rows}`,{waitUntil:'load'});await page.screenshot({path:file,fullPage:true});}finally{await browser.close();}
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
