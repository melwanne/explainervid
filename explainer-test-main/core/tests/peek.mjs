import assert from 'node:assert/strict';
import {wanted,peek,MOMENTS} from '../scripts/peek.mjs';
assert.deepEqual(wanted([],2),[{n:1,at:MOMENTS},{n:2,at:MOMENTS}]);
assert.deepEqual(wanted(['8:57,60.5','3'],9),[{n:8,at:[57,60.5]},{n:3,at:MOMENTS}]);
for(const bad of ['0','10','8:','8:101','x','8:5,,6']) assert.throws(()=>wanted([bad],9),/can't use/,bad);
await assert.rejects(peek('.','../core',[]),/Which short/);
await assert.rejects(peek('.','no-such-short',[]),/Make the sheet once first/);
console.log('peek: scenes and moments are read, and mistakes are named');
