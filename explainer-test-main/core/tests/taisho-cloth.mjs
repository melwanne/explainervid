import assert from 'node:assert/strict';
import { startStaticServer } from '../render/server.mjs';
import { launchHeadlessBrowser } from '../render/browser.mjs';

const srv=await startStaticServer();
let browser;
try {
  browser=await launchHeadlessBrowser();
  const page=await browser.newPage();
  await page.goto(`${srv.baseUrl}/core/examples/pop.html?capture=1`);
  await page.waitForFunction(()=>window.READY);
  const r=await page.evaluate(async()=>{
    const {drawClothFolds,drawLayerShadow}=await import('/core/runtime/taisho-cloth.js');
    const {drawSamWardrobe}=await import('/core/characters/lotr.js');
    const {drawCoatArmBack}=await import('/core/runtime/taisho-arm.js');
    const make=draw=>{
      const canvas=document.createElement('canvas');canvas.width=canvas.height=400;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});draw(ctx);
      return {url:canvas.toDataURL(),clean:ctx.globalCompositeOperation==='source-over' && ctx.globalAlpha===1,
        at:(x,y)=>[...ctx.getImageData(x,y,1,1).data]};
    };
    const box=new Path2D('M100 100H300V300H100Z'), fold=[[200,120,200,200,200,280,8]];
    const cloth=(options,folds=fold)=>make(c=>{c.fillStyle='#808080';c.fill(box);drawClothFolds(c,box,{x:100,w:200},folds,options);});
    const flat=cloth({depth:0}), right=cloth({depth:1,angle:0}), left=cloth({depth:1,angle:Math.PI});
    const wide=cloth({depth:1,angle:0},[[60,200,60,200,340,200,20]]);
    const layer=make(c=>{c.fillStyle='#808080';c.fill(box);drawLayerShadow(c,box,new Path2D('M250 150H350V200H250Z'),{dx:0,dy:0,depth:1});});
    const wear=(...rest)=>make(c=>drawSamWardrobe(c,{chest:{x:200},head:{y:-60}},1.4,...rest));
    const blended=make(c=>drawCoatArmBack(c,{shoulder:{x:200,y:80},elbow:{x:200,y:320},wrist:{x:200,y:120},width:30,blend:true}));
    return {flat:flat.at(130,200)[0]===128 && flat.at(200,200)[0]===128, right:[right.at(110,200)[0],right.at(290,200)[0]],
      left:[left.at(110,200)[0],left.at(290,200)[0]], crease:right.at(200,200)[0], beside:right.at(240,200)[0],
      outside:wide.at(80,200)[3]+wide.at(320,200)[3], layerIn:layer.at(275,175)[0], layerOut:layer.at(320,175)[3],
      same:wear().url===wear(1,{}).url, opt:wear().url!==wear(1,{cloth:{depth:.7}}).url,
      repeat:wear(1,{cloth:{depth:.7}}).url===wear(1,{cloth:{depth:.7}}).url,
      clean:right.clean && layer.clean && wear(-1,{cloth:{depth:.7}}).clean, shoulder:blended.at(200,52)[3], sleeve:blended.at(200,260)[3]};
  });
  assert.ok(r.flat,'depth 0 leaves the cloth flat');
  assert.ok(r.right[0]<r.right[1]-25 && r.left[1]<r.left[0]-25,'shadow falls away from the light');
  assert.ok(r.crease<r.beside-40,'fold has a dark crease');
  assert.equal(r.outside,0,'folds stay inside the garment');
  assert.ok(r.layerIn<110 && r.layerOut===0,'layer shadow lands only on the cloth below');
  assert.ok(r.same && r.opt,'wardrobe changes only when cloth is passed');
  assert.ok(r.repeat && r.clean,'repeatable, and restores the drawing state');
  assert.ok(r.shoulder<40 && r.sleeve===255,'blend fades in the shoulder only');
  console.log('Cloth light side, creases, clipping, layer shadow, wardrobe option and shoulder blend passed');
} finally {
  await browser?.close();
  await srv.close();
}
