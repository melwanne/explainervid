import assert from 'node:assert/strict';
import { isPublishedVideo, orderVideos } from '../studio/video-library.mjs';

const projects = [
  { id: 'letter246-manga', mp4s: [{mtime: 900}] },
  { id: 'failed-retry', studioProject: true, updatedAt: 800, mp4s: [{mtime: 100}] },
  { id: 'cli', mp4s: [{mtime: 200}] },
  { id: 'latest', studioProject: true, mp4s: [{mtime: 300}] },
  { id: 'demo', example: true, mp4s: [{mtime: 500}] },
  { id: 'in-progress', activeJobId: '123', updatedAt: 700, mp4s: [] },
  { id: 'draft', mp4s: [] },
];
assert.deepEqual(orderVideos(projects).map(p => p.id), ['latest', 'cli', 'failed-retry', 'in-progress']);
assert.equal(orderVideos(projects, true).length, projects.length);
assert.equal(orderVideos([{...projects[0], studioProject:true}]).length, 1);
assert.ok(isPublishedVideo('master.mp4', 1234));
assert.ok(!isPublishedVideo('master.mp4', 0));
for (const name of ['master.mp4.pending.mp4', 'master.mp4.pending.mp4.silent.mp4', 'audio.wav']) {
  assert.ok(!isPublishedVideo(name, 1234));
}
console.log('Videos: published order, examples, CLI, active jobs and partial outputs passed');