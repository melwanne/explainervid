import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { startStaticServer } from '../render/server.mjs';
import { launchHeadlessBrowser } from '../render/browser.mjs';

const root = new URL('../../', import.meta.url);
const read = path => readFileSync(new URL(path,root),'utf8');
const manifest = JSON.parse(read('docs/taisho-capabilities.json'));
const {guide, skill, gallery, capabilities, examples, characters} = manifest;
assert.equal(manifest.schemaVersion,1);
for (const file of ['AGENTS.md','CLAUDE.md','GEMINI.md','.clinerules/taisho.md',
  '.github/copilot-instructions.md','.cursor/rules/taisho.mdc','skills/explainer-video/SKILL.md','docs/CHATGPT_INTEGRATION.md']) {
  const links = [...read(file).matchAll(/\]\(([^)]+)\)/g)].map(m=>new URL(m[1],new URL(file,root)).href);
  for (const target of [guide,skill,'docs/SHORT_RUNNER.md']) assert.ok(links.includes(new URL(target,root).href),`${file} missing link to ${target}`);
}
const standard = new URL('docs/SHORT_RUNNER.md',root);
for (const file of [guide,skill,'skills/viral-scriptwriter/SKILL.md','skills/2d-animation-cinematography/SKILL.md']) {
  assert.ok([...read(file).matchAll(/\]\(([^)]+)\)/g)].some(m=>new URL(m[1],new URL(file,root)).href===standard.href),`${file} missing series standard`);
}
const workflow=read('docs/SHORT_RUNNER.md');
for (const file of ['AGENTS.md',guide,skill,'skills/explainer-video/SKILL.md']) {
  assert.ok(read(file).includes('LEAN_SHORTS.md#portable-asset-contract'),`${file}: missing all-series asset rule`);
}
const runner=read('core/scripts/produce-short.mjs');
for (const stage of ['prepare','review','approve','render','verify']) {
  for (const text of [workflow,runner]) assert.ok(text.includes(`npm run short -- ${stage} `),`Missing runner command: ${stage}`);
}
for (const setting of ['en-AU-WilliamMultilingualNeural','-5%']) {
  assert.ok(workflow.includes(setting) && read('core/scripts/short-audio.mjs').includes(setting),`Check narration default: ${setting}`);
}
assert.ok(read(guide).includes('taisho-capabilities.json'));
assert.match(read(skill),/^---\r?\nname: taisho-animation/);
assert.ok(JSON.parse(read('.cursor-plugin/plugin.json')).skills.includes('./skills/taisho-animation'));
assert.equal(new Set(examples.map(e=>e.path)).size, examples.length);
for (const {path} of examples) assert.ok(statSync(new URL(path,root)).isFile());
assert.ok(statSync(new URL(characters.index,root)).isFile(), 'missing character pack index');
const assetIds=new Set();
function register(id) {
  assert.match(id,/^[a-z][a-zA-Z0-9-]*\.[a-z][a-zA-Z0-9-]*$/);
  assert.ok(!assetIds.has(id),`duplicate catalog id: ${id}`);
  assetIds.add(id);
}
for (const pack of characters.packs) {
  assert.ok(!['env','prop','fx'].includes(pack.id),`reserved asset namespace: ${pack.id}`);
  assert.ok(pack.module.startsWith('core/characters/'));
  assert.ok(read(characters.index).includes(pack.module.split('/').pop()),`missing pack index: ${pack.id}`);
  assert.ok(pack.cast.length);
  for(const actor of pack.cast) register(`${pack.id}.${actor}`);
  const api=await import(new URL(pack.module,root));
  assert.equal(typeof api[pack.factory],'function',pack.id);
  const cast=api[pack.factory](), standalone=pack.standalone??{};
  for(const draw of Object.values(standalone)) assert.equal(typeof api[draw],'function',draw);
  assert.deepEqual([...Object.keys(cast),...Object.keys(standalone)].sort(),[...pack.cast].sort());
  for(const actor of Object.values(cast)) assert.ok(Object.isFrozen(actor) && actor.role && actor.purpose);
  for (const key of ['module','tpose','portraits']) {
    assert.ok(pack[key] && statSync(new URL(pack[key],root)).isFile(), `${pack.id}: missing ${key}`);
  }
}
for (const [prefix,assets] of [['env',manifest.environments],['prop',manifest.props],['fx',manifest.effects]]) {
  for (const asset of assets) {
    const id=`${prefix}.${asset.id}`;
    register(id);
    assert.match(asset.module,/^core\/(runtime|environments)\/[\w-]+\.js$/);
    assert.ok(asset.tags && asset.controls && examples.some(e=>e.path===asset.preview),id);
    assert.ok(Object.values(capabilities).some(c=>c.module===asset.module && c.exports.includes(asset.draw)),id);
    assert.equal(typeof (await import(new URL(asset.module,root)))[asset.draw],'function',id);
    assert.ok(read(asset.preview).includes(asset.draw+'('),`example does not call ${asset.draw}`);
  }
}
console.log(`Verified ${assetIds.size} portable asset IDs`);
for (const {module,exports} of Object.values(capabilities)) {
  const api = await import(new URL(module,root));
  for (const name of exports) assert.equal(typeof api[name],'function',`${module}: ${name}`);
}
const srv = await startStaticServer();
let browser;
try {
  browser = await launchHeadlessBrowser();
  const page = await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(`${srv.baseUrl}/${gallery}`);
  await page.waitForSelector('main a');
  const links = await page.$$eval('main a',nodes=>nodes.map(n=>n.getAttribute('href')));
  assert.deepEqual(links,examples.flatMap(({path})=>['9:16','16:9'].map(a=>`/${path}?aspect=${a}`)));
  for (const link of links) {
    await page.goto(`${srv.baseUrl}${link}&capture=1`);
    await page.waitForFunction(()=>window.READY);
    const replay = await page.evaluate(()=>{
      const frame = t=>{ window.seekTo(t); return window.STAGE.canvas.toDataURL(); };
      const first=frame(.6), second=frame(2.5), last=frame(4.9);
      return new Set([first,second,last]).size===3 && first===frame(.6);
    });
    assert.ok(replay,link);
    assert.deepEqual(errors,[],link);
  }
  console.log(`Verified agent links, ${Object.keys(capabilities).length} capability groups and ${links.length} gallery replays`);
} finally {
  await browser?.close();
  await srv.close();
}