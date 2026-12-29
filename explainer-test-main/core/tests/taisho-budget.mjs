import assert from 'node:assert/strict';
import {createBrace} from '../runtime/taisho-brace.js';

{
  const brace=createBrace({impact:3}), mirror=createBrace({impact:3,facing:-1});
  const contact=brace(3), recoil=brace(3.14);
  assert.ok(brace(1.7).gazeX>0 && brace(1.7).turn<0);
  assert.ok(brace(2.69).weight<0 && contact.weight>0 && recoil.weight<0);
  assert.deepEqual(contact.targets.leftFoot,recoil.targets.leftFoot);
  assert.deepEqual(contact.targets.rightFoot,recoil.targets.rightFoot);
  assert.ok(contact.targets.rightHand.x>recoil.targets.rightHand.x);
  assert.equal(contact.targets.rightHand.x,-mirror(3).targets.rightHand.x);
  assert.deepEqual(brace(3),contact);
  assert.throws(()=>createBrace({impact:1,tempo:0}),RangeError);
}
import {createRenderQueue} from '../studio/render-queue.mjs';
import {createCast,handJoints,handoff} from '../runtime/taisho-cast.js';

const errors=[];
const samples=[];
const queue=createRenderQueue((job,e)=>errors.push(e.message),()=>213, sample=>samples.push(sample));
let release;
const lock=new Promise(resolve=>{release=resolve});
const make=()=>({});
const first=queue(make,async ()=>{await lock;throw new Error('simulated failure')});
const second=queue(make,async j=>{assert.equal(first.status,'error');j.status='done'});
assert.equal(first.status,'running');
assert.equal(second.status,'queued');
assert.equal(queue(make,async()=>{}),null);
release();await new Promise(resolve=>setImmediate(resolve));
assert.equal(second.status,'done');assert.equal(second.sampledPeakMiB,213);
assert.equal(samples[0].stage,'Starting...');
assert.equal(samples[0].currentMiB,213);
assert.equal(samples[0].sampledPeakMiB,213);
assert.deepEqual(errors,['simulated failure']);
assert.throws(()=>createCast({unknown:{role:'observer'}}));
const cast=createCast({pilot:{role:'pilot',purpose:'Carry the lantern'}});
assert.ok(Object.isFrozen(cast.pilot.anatomy));
const fingers=handJoints().digits;
assert.equal(fingers.flat().length,20);
assert.ok(fingers.every(f=>f.at(-1)[0]<=fingers[2].at(-1)[0]));
assert.notDeepEqual(handJoints(1).digits,fingers);
const contact={x:50,y:10};
const transfer=handoff(0.5,{x:10,y:20},contact,{x:90,y:30});
assert.deepEqual(transfer.giver,contact);assert.deepEqual(transfer.receiver,contact);
assert.equal(transfer.giverGrip,1);assert.equal(transfer.receiverGrip,1);
console.log('Queue saturation, recovery, sampling, cast, fingers and handoff passed');