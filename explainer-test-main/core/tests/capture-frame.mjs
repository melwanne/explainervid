import assert from 'node:assert/strict';
import { errors } from 'playwright-core';
import { captureFrame } from '../render/capture-frame.mjs';

const label = 'MP4 frame 12/60 at 0.367s';
const jpeg = { type: 'jpeg', quality: 92 };
const timeout = new errors.TimeoutError('page.screenshot: Timeout exceeded');
const calls = [];
const page = {
  isClosed: () => false,
  async screenshot(options) {
    calls.push(options);
    if (calls.length === 1) throw timeout;
    return Buffer.from('frame');
  },
};
const key = 'RENDER_SCREENSHOT_TIMEOUT_MS';
const original = process.env[key];
try {
  delete process.env[key];
  const result = await captureFrame(page, jpeg, label);
  assert.equal(result.toString(), 'frame');
  assert.deepEqual(calls, [1, 2].map(() => ({ ...jpeg, timeout: 60000 })));
  for (const value of ['0', 'NaN', '300001', '12345']) {
    process.env[key] = value;
    await captureFrame(page, {type:'png'}, label);
    assert.equal(calls.at(-1).timeout, value === '12345' ? 12345 : 60000);
  }
  let attempts = 0;
  page.screenshot = async () => { attempts++; throw timeout; };
  await assert.rejects(captureFrame(page, jpeg, label), /frame 12\/60 at 0.367s after two 12345ms/);
  assert.equal(attempts, 2);
  page.isClosed = () => true;
  await assert.rejects(captureFrame(page, jpeg, label), error => error === timeout);
  assert.equal(attempts, 3);
  page.isClosed = () => false;
  page.screenshot = async () => { attempts++; throw new Error('Browser crashed'); };
  await assert.rejects(captureFrame(page, jpeg, label), /Browser crashed/);
  assert.equal(attempts, 4);
  console.log('Screenshot retry, timeout limits, options and fail-fast checks passed');
} finally {
  if (original === undefined) delete process.env[key];
  else process.env[key] = original;
}