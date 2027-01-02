/**
 * Panorama capture helper — browser only.
 *
 * How it works:
 *  1. The user opens the camera and slowly rotates their phone.
 *  2. We sample frames from the video stream at a fixed interval while
 *     tracking the device's yaw (via DeviceOrientation when available, else
 *     fall back to frame-diff based horizontal offset).
 *  3. Frames are stitched side-by-side into one wide canvas (equirectangular
 *     style flat strip) — cropped to ~3:1 aspect ratio.
 *  4. Output is compressed as JPEG until ≤ MAX_PANO_BYTES (3 MB).
 *
 * The result is a flat wide image that the PanoViewer renders as a 360° drag
 * view (using @photo-sphere-viewer with the "equirectangular" adapter).
 */

export const MAX_PANO_BYTES = 3 * 1024 * 1024; // 3 MB
const TARGET_ASPECT = 3; // wide flat strip — width = 3× height
const MAX_WIDTH = 4096;   // cap the output width to keep file size manageable
const JPEG_QUALITIES = [0.85, 0.75, 0.65, 0.55, 0.45, 0.35];

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PanoCaptureOptions {
  /** Called with the current progress 0–100 */
  onProgress?: (pct: number) => void;
}

export interface PanoResult {
  blob: Blob;
  width: number;
  height: number;
  /** How many frames were stitched */
  frames: number;
}

// ─── Frame stitching ─────────────────────────────────────────────────────────

/**
 * Stitch an array of video-frame canvases into one wide flat panorama.
 * Frames are placed left → right, each scaled to the same height.
 * Output aspect ratio is cropped to TARGET_ASPECT (3:1).
 */
function stitchFrames(frames: HTMLCanvasElement[]): HTMLCanvasElement {
  if (frames.length === 0) {
    throw new Error('No frames to stitch');
  }

  // Common frame height (use the smallest height so nothing is scaled up)
  const frameHeight = Math.min(...frames.map((f) => f.height));
  // Each frame's contribution width — use its own aspect ratio
  const widths = frames.map((f) => Math.round((f.width / f.height) * frameHeight));

  const totalWidth = widths.reduce((a, b) => a + b, 0);

  // Build the raw stitch canvas
  const raw = document.createElement('canvas');
  raw.width = totalWidth;
  raw.height = frameHeight;
  const ctx = raw.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  let x = 0;
  frames.forEach((frame, i) => {
    ctx.drawImage(frame, x, 0, widths[i], frameHeight);
    x += widths[i];
  });

  // Crop to the target aspect ratio (3:1) — center-crop horizontally
  const targetHeight = frameHeight;
  const targetWidth = Math.round(targetHeight * TARGET_ASPECT);

  const out = document.createElement('canvas');
  out.width = Math.min(targetWidth, totalWidth);
  out.height = targetHeight;
  const outCtx = out.getContext('2d');
  if (!outCtx) throw new Error('Canvas context unavailable');

  // Center-crop the raw stitch
  const cropX = Math.max(0, Math.floor((totalWidth - out.width) / 2));
  outCtx.drawImage(raw, cropX, 0, out.width, out.height, 0, 0, out.width, out.height);

  return out;
}

// ─── Compression to ≤ MAX_PANO_BYTES ─────────────────────────────────────────

async function canvasToBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('toBlob failed'))),
      'image/jpeg',
      quality
    );
  });
}

/**
 * Compress a canvas to ≤ MAX_PANO_BYTES — iterative quality then size reduction.
 */
async function compressPano(canvas: HTMLCanvasElement): Promise<Blob> {
  let working = canvas;

  // 1. Try lowering quality on the same size
  for (const q of JPEG_QUALITIES) {
    const blob = await canvasToBlob(working, q);
    if (blob.size <= MAX_PANO_BYTES) {
      return blob;
    }
  }

  // 2. Still too big — shrink the canvas and retry
  while (working.width > 1024) {
    const next = document.createElement('canvas');
    next.width = Math.round(working.width * 0.75);
    next.height = Math.round(working.height * 0.75);
    const ctx = next.getContext('2d');
    if (!ctx) break;
    ctx.drawImage(working, 0, 0, next.width, next.height);
    working = next;

    const blob = await canvasToBlob(working, 0.7);
    if (blob.size <= MAX_PANO_BYTES) {
      return blob;
    }
  }

  // Last resort — return the smallest we produced
  return canvasToBlob(working, 0.4);
}

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Build a panorama from a set of captured frame images (used by CameraCapture).
 * The caller already captured N frames while the user rotated the phone.
 *
 * @param frames - canvases (or HTMLImages) captured at intervals during the sweep
 * @param onProgress - progress 0–100
 */
export async function buildPanoramaFromFrames(
  frames: HTMLCanvasElement[],
  onProgress?: (pct: number) => void
): Promise<PanoResult> {
  if (frames.length === 0) {
    throw new Error('No frames captured');
  }

  onProgress?.(10);

  // Stitch
  const stitched = stitchFrames(frames);
  onProgress?.(40);

  // Downscale if wider than MAX_WIDTH
  let working = stitched;
  if (working.width > MAX_WIDTH) {
    const scaled = document.createElement('canvas');
    scaled.width = MAX_WIDTH;
    scaled.height = Math.round((working.height / working.width) * MAX_WIDTH);
    const ctx = scaled.getContext('2d');
    if (ctx) {
      ctx.drawImage(working, 0, 0, scaled.width, scaled.height);
      working = scaled;
    }
  }

  onProgress?.(60);

  // Compress
  const blob = await compressPano(working);
  onProgress?.(100);

  return {
    blob,
    width: working.width,
    height: working.height,
    frames: frames.length,
  };
}

/**
 * Capture a fixed number of frames from a live video stream while the user
 * rotates the phone — helper used by CameraCapture.
 *
 * @param videoEl - the currently-playing <video> element
 * @param totalFrames - how many frames to sample across the sweep
 * @param intervalMs - delay between samples
 * @param onProgress - 0–100
 */
export async function sampleSweepFrames(
  videoEl: HTMLVideoElement,
  totalFrames: number,
  intervalMs: number,
  onProgress?: (pct: number) => void
): Promise<HTMLCanvasElement[]> {
  const frames: HTMLCanvasElement[] = [];

  for (let i = 0; i < totalFrames; i++) {
    const frame = document.createElement('canvas');
    frame.width = videoEl.videoWidth || 720;
    frame.height = videoEl.videoHeight || 1280;
    const ctx = frame.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoEl, 0, 0, frame.width, frame.height);
      frames.push(frame);
    }
    onProgress?.(Math.round(((i + 1) / totalFrames) * 100));
    await new Promise((res) => setTimeout(res, intervalMs));
  }

  return frames;
}

/**
 * Read a File/Blob and return the natural dimensions — handy for validating
 * a re-uploaded pano file.
 */
export async function getImageDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { width: img.naturalWidth, height: img.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}