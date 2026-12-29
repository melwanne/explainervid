/* A quick look at a short while it is being drawn, before any critic sees it.
 *   npm run peek -- <name>                 every scene: six moments with captions, and the same six small and grey
 *   npm run peek -- <name> 8:57,60,63 3    only these scenes; 57,60,63 are the moments, in percent of the scene
 * Writes projects/<name>/out/peek-1.png and on, three scenes to a page. It uses no voice and no credits, and changes nothing in the short. */
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';

export const MOMENTS=[3,20,40,60,80,97];
const PAGE=3;
/** Turns "8:57,60" and "3" into [{n:8,at:[57,60]},{n:3,at:MOMENTS}]; with no words, every one of the count scenes. */
export function wanted(words,count) {
  if(!words.length) return Array.from({length:count},(_,i)=>({n:i+1,at:MOMENTS}));
  return words.map(word=>{
    const m=/^(\d+)(?::(\d+(?:\.\d+)?(?:,\d+(?:\.\d+)?)*))?$/.exec(word),n=m?+m[1]:0,at=m?.[2]?m[2].split(',').map(Number):MOMENTS;
    if(!m||n<1||n>count||at.some(v=>v>100)) throw Error(`I can't use "${word}". Write a scene from 1 to ${count}, or a scene with its moments in percent, like: 8:57,60,63`);
    return {n,at};
  });
}
const plain=s=>s.replace(/[&<>]/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[v]);

export async function peek(root,name,words,log=console.log) {
  if(!/^[a-z0-9][a-z0-9-]*$/.test(name??'')) throw Error('Which short? Try: npm run peek -- my-short');
  const dir=path.join(root,'projects',name);
  if(!fs.existsSync(path.join(dir,'index.html'))) throw Error(`Make the sheet once first: npm run story -- sheet ${name}`);
  const srv=await startStaticServer();let browser;
  try{
    browser=await launchHeadlessBrowser();
    const view=await browser.newPage({viewport:{width:540,height:960}}),errors=[];view.on('pageerror',e=>errors.push(e.message));
    await view.goto(`${srv.baseUrl}/projects/${name}/index.html?capture=1&aspect=9:16`);
    await view.waitForFunction(()=>window.READY||document.querySelector('main'),null,{timeout:60000}).catch(()=>{});
    if(!await view.evaluate(()=>window.READY)) throw Error(`The story didn't load:\n${errors.join('\n')}`);
    const scenes=await view.evaluate(()=>window.STAGE.story.scenes.map(s=>({start:s.start,length:s.length,words:s.words??''}))),rows=wanted(words,scenes.length);
    const shots=await view.evaluate(({rows,scenes})=>rows.map(({n,at})=>at.map(v=>{const s=scenes[n-1];window.seekTo(s.start+s.length*Math.min(.995,v/100));
      const copy=(w,h,look)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d',{willReadFrequently:true});c.imageSmoothingQuality='high';c.drawImage(window.STAGE.canvas,0,0,w,h);
        // Three greys: what is left of the picture when colour and detail are gone
        if(look){const d=c.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const l=p[i]*.3+p[i+1]*.59+p[i+2]*.11;p[i]=p[i+1]=p[i+2]=l<62?20:l<138?120:235;}c.putImageData(d,0,0);}return a.toDataURL('image/jpeg',.9);};
      return {big:copy(300,533),small:copy(108,192,true)};})),{rows,scenes});
    if(errors.length) throw Error(errors.join('\n'));await view.close();
    const width=Math.max(...rows.map(r=>r.at.length))*306+24,paper=await browser.newPage({viewport:{width,height:800}});
    const out=path.join(dir,'out'),files=[];fs.mkdirSync(out,{recursive:true});
    for(const old of fs.readdirSync(out)) if(/^peek-\d+\.png$/.test(old)) fs.rmSync(path.join(out,old));
    for(let from=0;from<rows.length;from+=PAGE){
    await paper.setContent(`<!doctype html><meta charset="utf-8"><style>body{margin:12px;background:#17141c;color:#eee;font:19px/1.3 Georgia,serif}p{margin:14px 0 5px}.r{display:flex;gap:6px}figure{margin:0;width:300px}img{display:block}figcaption{font-size:14px;color:#bbb;display:flex;gap:10px;align-items:flex-start;margin-top:4px}</style>`
      +rows.slice(from,from+PAGE).map(({n,at},j0)=>{const i=from+j0,s=scenes[n-1];return `<p>Scene ${n} · ${s.length.toFixed(1)} s · ${plain(String(s.words))}</p><div class="r">${at.map((v,j)=>`<figure><img src="${shots[i][j].big}"><figcaption><img src="${shots[i][j].small}">${v}%<br>${(s.length*v/100).toFixed(2)} s</figcaption></figure>`).join('')}</div>`;}).join(''),{waitUntil:'load'});
    const file=path.join(out,`peek-${files.length+1}.png`);await paper.screenshot({path:file,fullPage:true});files.push(file);}
    log(`Quick look:\n${files.join('\n')}`);return files;
  }finally{await browser?.close();await srv.close();}
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
  peek(root,process.argv[2],process.argv.slice(3)).catch(e=>{console.error(e.message);process.exitCode=1;});
}
