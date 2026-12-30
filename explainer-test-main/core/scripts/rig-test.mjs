/* Quick still of the toon rig: node core/scripts/rig-test.mjs <module-under-projects-or-core> <exportName> [t] -> /tmp/rig/out.png */
import fs from 'node:fs';
import {startStaticServer} from '../render/server.mjs';
import {launchHeadlessBrowser} from '../render/browser.mjs';
const [mod, fn='demo', t='0.4', out='/tmp/rig/out.png', W='540', H='960'] = process.argv.slice(2);
const srv = await startStaticServer(); const b = await launchHeadlessBrowser();
const page = await b.newPage({viewport:{width:+W,height:+H}});
page.on('pageerror', e => console.log('PAGEERR', e.message)); page.on('console', m => { if (m.type()==='error') console.log('CONSOLE', m.text()); });
await page.goto(srv.baseUrl + '/core/scripts/blank.html');
const url = srv.baseUrl + '/' + mod;
const data = await page.evaluate(async ({url, fn, t, W, H}) => {
  const m = await import(url); const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; document.body.appendChild(cv);
  const c = cv.getContext('2d'); m[fn](c, {t: +t, length: 2.4, W: 1080, H: 1920}); return cv.toDataURL('image/png');
}, {url, fn, t, W, H});
fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
await b.close(); srv.close?.(); console.log('wrote', out);
process.exit(0);
