/**
 * Browser-side video trim + compress — Mediabunny 1.66.x.
 *
 * - getVideoInfo(file) → duration + audio + dimensions
 * - trimAndCompressVideo(file, { startSec, endSec, maxBytes, onProgress }) → Blob
 * - compressVideo(file, maxBytes, onProgress) → Blob
 *
 * Runs in Chrome / Edge / Safari via WebCodecs.
 */

import {
  Input,
  Output,
  Conversion,
  BufferTarget,
  BlobSource,
  ALL_FORMATS,
  Mp4OutputFormat,
} from 'mediabunny';

export interface VideoInfo {
  durationSec: number;
  hasAudio: boolean;
  width: number;
  height: number;
}

/** Read duration + audio presence + dimensions without decoding the full video. */
export async function getVideoInfo(file: File): Promise<VideoInfo> {
  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });

  const durationSec = await input.computeDuration();
  const videoTrack = await input.getPrimaryVideoTrack();
  const audioTrack = await input.getPrimaryAudioTrack();

  const width = videoTrack ? await videoTrack.getDisplayWidth() : 0;
  const height = videoTrack ? await videoTrack.getDisplayHeight() : 0;

  return {
    durationSec: isFinite(durationSec) ? durationSec : 0,
    hasAudio: !!audioTrack,
    width,
    height,
  };
}

/**
 * Trim [startSec, endSec] and re-encode so the result is ≤ maxBytes.
 * Output: MP4 (H.264 video + AAC audio), scaled down to 1280×720 max.
 */
export async function trimAndCompressVideo(
  file: File,
  opts: {
    startSec: number;
    endSec: number;
    maxBytes: number;
    onProgress?: (pct: number) => void;
  }
): Promise<{ blob: Blob; durationSec: number; mimeType: string }> {
  const { startSec, endSec, maxBytes, onProgress } = opts;
  const durationSec = Math.max(0.1, endSec - startSec);

  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });

  const target = new BufferTarget();

  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target,
  });

  // Target bitrate (bits/s) so the output lands under maxBytes.
  // ~85% to video, rest to audio.
  const totalBits = maxBytes * 8;
  const audioBitrate = 64_000;
  const videoBitrate = Math.max(
    300_000,
    Math.floor((totalBits / durationSec) * 0.85)
  );

  const conversion = await Conversion.init({
    input,
    output,
    trim: { start: startSec, end: endSec },
    video: {
      codec: 'avc',
      bitrate: videoBitrate,
      width: 1280,
      height: 720,
      fit: 'contain',
      forceTranscode: true,
    },
    audio: {
      codec: 'aac',
      bitrate: audioBitrate,
    },
    copy: false, // never stream-copy — always re-encode at target bitrate
  });

  if (!conversion.isValid) {
    throw new Error(
      'Video conversion failed: ' +
        (conversion.discardedTracks.map((t) => t.reason).join(', ') || 'unknown reason')
    );
  }

  conversion.onProgress = (progress) => {
    onProgress?.(Math.round(progress * 100));
  };

  await conversion.execute();

  if (!target.buffer) {
    throw new Error('Video conversion produced no output');
  }

  const blob = new Blob([target.buffer], { type: 'video/mp4' });
  return { blob, durationSec, mimeType: 'video/mp4' };
}

/**
 * Compress without trimming — for videos already ≤ 15s that are just too big.
 */
export async function compressVideo(
  file: File,
  maxBytes: number,
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; mimeType: string }> {
  const info = await getVideoInfo(file);
  const { blob, mimeType } = await trimAndCompressVideo(file, {
    startSec: 0,
    endSec: info.durationSec,
    maxBytes,
    onProgress,
  });
  return { blob, mimeType };
}