import assert from 'node:assert/strict';
import { DEFAULT_STYLE, checkTaishoScene } from '../studio/taisho-style.mjs';
import { studioPhrases, drawStudioSubtitles } from '../studio/taisho-captions.js';

assert.equal(DEFAULT_STYLE, 'teded-editorial-cutout');
const source = `import {drawActor} from '/core/runtime/taisho-rig.js';
import {drawStudioSubtitles} from '/core/studio/taisho-captions.js';
drawActor(ctx, actor); drawStudioSubtitles(st, t, captionData);`;
checkTaishoScene(source);
assert.throws(() => checkTaishoScene(source.replace('drawActor(ctx, actor);', '')), /artwork/);
assert.throws(() => checkTaishoScene(source.replace('drawStudioSubtitles(st,', 'st.drawCaptions(')), /Subtitles/);
const data = {cues: [{words: 'one two three four five six seven'.split(' ').map((text, start) => ({text, start}))}]};
assert.deepEqual(studioPhrases(data), [[0, 'one two three\nfour five six'], [6, 'seven']]);
assert.deepEqual(studioPhrases({cues:[{start:2,text:'last phrase'}]}), [[2,'last phrase']]);
const colors = [];
const ctx = {save(){}, restore(){}, translate(){}, measureText(){return {width:90}}, fillText(){colors.push(this.fillStyle)}};
for (const t of [0,6]) drawStudioSubtitles({ctx,W:1080,H:1920,isPortrait:true}, t, data);
assert.deepEqual(colors, ['#fff6e2','#ed795d','#ffca74']);
console.log('Studio Taisho: preset, drawing guard, aligned phrases and payoff colors passed');