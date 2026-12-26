/**
 * Client-side image compression via canvas.
 * Resizes to max 1920px longest edge, encodes JPEG, strips EXIF/GPS.
 */

export interface CompressImageResult {
  file: File;
  originalSize: number;
  newSize: number;
  wasCompressed: boolean;
}

async function loadImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    // don't revoke yet — caller uses the img.src in drawImage before revoking
  }
}

/**
 * Compress an image file to be ≤ maxBytes.
 * If already ≤ maxBytes → returns original untouched.
 */
export async function compressImage(
  file: File,
  maxBytes: number
): Promise<CompressImageResult> {
  const originalSize = file.size;

  if (originalSize <= maxBytes) {
    return { file, originalSize, newSize: originalSize, wasCompressed: false };
  }

  const url = URL.createObjectURL(file);
  let img: HTMLImageElement;
  try {
    img = new Image();
    img.src = url;
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('Could not read the image');
  }

  // Downscale so longest edge ≤ 1920
  const MAX_EDGE = 1920;
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  if (Math.max(w, h) > MAX_EDGE) {
    const ratio = MAX_EDGE / Math.max(w, h);
    w = Math.round(w * ratio);
    h = Math.round(h * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    URL.revokeObjectURL(url);
    throw new Error('Canvas context unavailable');
  }
  ctx.drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(url);

  // Iterative quality search — try high → lower until ≤ maxBytes
  const qualities = [0.85, 0.75, 0.65, 0.55, 0.45, 0.35];

  const toBlob = (q: number): Promise<Blob> =>
    new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('toBlob failed'))),
        'image/jpeg',
        q
      );
    });

  let outBlob: Blob | null = null;
  for (const q of qualities) {
    const b = await toBlob(q);
    if (b.size <= maxBytes) {
      outBlob = b;
      break;
    }
    outBlob = b; // keep the last attempt as fallback
  }

  // If still too big at lowest quality → shrink further and retry
  if (outBlob && outBlob.size > maxBytes) {
    const shrinkCanvas = document.createElement('canvas');
    shrinkCanvas.width = Math.round(w * 0.75);
    shrinkCanvas.height = Math.round(h * 0.75);
    const sctx = shrinkCanvas.getContext('2d');
    if (sctx) {
      const tmp = new Image();
      const outUrl = URL.createObjectURL(outBlob);
      tmp.src = outUrl;
      await tmp.decode();
      sctx.drawImage(tmp, 0, 0, shrinkCanvas.width, shrinkCanvas.height);
      URL.revokeObjectURL(outUrl);
      outBlob = await new Promise<Blob>((resolve, reject) => {
        shrinkCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('toBlob failed'))),
          'image/jpeg',
          0.6
        );
      });
    }
  }

  if (!outBlob) {
    throw new Error('Image compression failed');
  }

  const newFile = new File(
    [outBlob],
    file.name.replace(/\.[^.]+$/, '') + '.jpg',
    { type: 'image/jpeg' }
  );

  return {
    file: newFile,
    originalSize,
    newSize: newFile.size,
    wasCompressed: true,
  };
}