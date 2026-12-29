import fs from 'node:fs';

// cgroup usage includes the browser, encoder and other processes in the container.
export function containerMiB() {
  for (const file of ['/sys/fs/cgroup/memory.current','/sys/fs/cgroup/memory/memory.usage_in_bytes']) {
    try {
      const bytes = Number(fs.readFileSync(file, 'utf8'));
      if (Number.isFinite(bytes)) return Math.ceil(bytes/1048576);
    } catch { /* Not a Linux container, or no readable controller. */ }
  }
  return null;
}

// Single Studio process. Reserve capacity synchronously after request parsing.
export function createRenderQueue(onError, measure = containerMiB, report = null) {
  let active = false;
  const waiting = [];
  async function drain() {
    if (active) return;
    active = true;
    try {
      while (waiting.length) {
        const {job,run} = waiting.shift();
        job.status = 'running';
        job.step = 'Starting...';
        let lastStage, lastBucket;
        const sample = () => {
          const value = measure();
          if (value == null) return;
          job.sampledPeakMiB = Math.max(job.sampledPeakMiB || 0,value);
          const stage = job.step.split(' (')[0];
          const bucket = Math.floor(job.sampledPeakMiB / 16);
          if (report && (stage !== lastStage || bucket !== lastBucket)) {
            lastStage = stage;
            lastBucket = bucket;
            report({job:job.id, stage, currentMiB:value, sampledPeakMiB:job.sampledPeakMiB});
          }
        };
        sample();
        const timer = setInterval(sample,1000);
        try {
          await run(job);
        } catch (err) {
          job.status = 'error';
          job.error = err.message;
          job.finishedAt = Date.now();
          try { onError(job,err); } catch (e) { console.error('Job reporting failed:',e.message); }
        } finally {
          clearInterval(timer);
          sample();
        }
      }
    } finally { active = false; }
  }
  return (makeJob,run) => {
    if (waiting.length) return null;
    const job = makeJob();
    job.status = 'queued';
    job.step = 'Waiting for previous render';
    waiting.push({job,run});
    void drain();
    return job;
  };
}