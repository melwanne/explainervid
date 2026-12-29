// The caller has already sought to the frame. Retry capture only, before
// advancing the timeline or writing any bytes to the encoder.
export async function captureFrame(page, options, label) {
  const configured = Number(process.env.RENDER_SCREENSHOT_TIMEOUT_MS);
  const timeout = Number.isInteger(configured) && configured >= 1000 && configured <= 300000
    ? configured : 60000;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await page.screenshot({ ...options, timeout });
    } catch (error) {
      if (error.name !== 'TimeoutError' || page.isClosed()) throw error;
      if (attempt === 2) {
        throw new Error(`Screenshot failed at ${label} after two ${timeout}ms attempts: ${error.message}`, { cause: error });
      }
      console.warn(`Screenshot timed out at ${label} after ${timeout}ms; retrying the same frame once.`);
    }
  }
}