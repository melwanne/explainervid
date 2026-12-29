import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {REPO_ROOT} from '../render/server.mjs';
import {readSketch,tooAlike,habits,drawSketch,SHAPES} from '../scripts/story-sketch.mjs';
import {changes} from '../scripts/story-motion.mjs';

test('the starter sketch reads cleanly and has no repeated composition',()=>{
  const {scenes,problems}=readSketch(fs.readFileSync(path.join(REPO_ROOT,'core','stories','sketch-starter.txt'),'utf8'));
  assert.deepEqual(problems,[]);assert.equal(scenes.length,2);assert.deepEqual(tooAlike(scenes),[]);
});
test('every shape can be drawn, and mistakes are named by line',()=>{
  for(const [name,[wants]] of Object.entries(SHAPES)){
    const {scenes,problems}=readSketch(`Scene 1: One.\nShot: floor, fills, left, level\n${name} ${wants.map((_,i)=>10+i*10).join(' ')} mid`);
    assert.deepEqual(problems,[],name);assert.doesNotMatch(drawSketch(scenes[0]),/NaN|undefined/,name);
  }
  const bad=text=>readSketch(text).problems.join('\n');
  assert.match(bad('Scene 1: One.\nShot: moon, fills, left, level\nground 80'),/Line 2: Shot needs.*camera: floor/);
  assert.match(bad('Scene 1: One.\nShot: floor, fills, left, level\nfigure 50 10'),/Line 3: figure needs x, top, bottom/);
  assert.match(bad('Scene 1: One.\nShot: floor, fills, left, level\ndragon 1 2'),/don't know "dragon"/);
  assert.match(bad('Scene 1: One.\nShot: floor, fills, left, level\nground 80 pink'),/"pink" isn't a tone/);
  assert.match(bad('Scene 2: One.\nground 80'),/should be Scene 1[^]*no Shot line/);
  assert.match(bad(''),/no scenes/);
});
test('compositions that are too alike are found',()=>{
  const scenes=['low, half, left, level','low, half, left, rising','floor, tiny, right, framed','low, half, left, level'].map(shot=>readSketch(`Scene 1: One.\nShot: ${shot}\nground 80`).scenes[0]);
  const found=tooAlike(scenes);assert.equal(found.length,2);assert.match(found[0],/1 and 2 follow each other/);assert.match(found[1],/1 and 4 have the same/);
});
test('a still scene scores nothing, a moving one does, and captions and cuts are left out',()=>{
  const W=90,H=160,frames=Array.from({length:40},(_,f)=>{const b=new Uint8Array(W*H);if(f>=20) for(let i=0;i<W*100;i++) b[i]=(i+f*9)%200;for(let i=W*110;i<W*122;i++) b[i]=f*6;return b;});
  const [still,moving]=changes(frames,[{start:0,length:2},{start:2,length:2}]);assert.equal(still,0);assert.ok(moving>3,String(moving));
});
test('openings, endings and runs repeated from an earlier short are named',()=>{
  const A=['floor','fills','centre','upright'],B=['low','half','left','falling'],C=['behind','small','right','winding'],D=['high','tiny','top','level'],E=['own eyes','fills','bottom','framed'];
  const old=[{name:'old',shots:[A,B,C,D]}],names=shots=>habits(shots,old).join('\n');
  assert.equal(names([E,A,D,B,E]),'');assert.equal(habits([A,B],[]).length,0);
  assert.match(names([A,D,E]),/opens like "old"/);assert.match(names([E,A,D]),/ends like "old"/);assert.match(names([E,A,B,C,E]),/Scenes 2 to 4 follow/);
});
