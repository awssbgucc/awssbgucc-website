import type { UploadFolder } from './rules';

export type ImageTarget = { maxDimension: number; quality: number };

/**
 * Target bounds for client-side resizing before uploading straight to S3.
 * Keeps uploads compact WebP files so the site can serve images directly without runtime image transformations.
 */
export const UPLOAD_IMAGE_TARGETS: Record<UploadFolder, ImageTarget> = {
  events: { maxDimension: 1600, quality: 0.82 },
  posts: { maxDimension: 1600, quality: 0.82 },
  projects: { maxDimension: 1600, quality: 0.82 },
  team: { maxDimension: 960, quality: 0.82 },
  speakers: { maxDimension: 960, quality: 0.82 },
  partners: { maxDimension: 640, quality: 0.9 },
};

/** Scales dimensions down proportionally to fit within maxDimension, without ever upscaling. */
export function fitDimensions(width: number, height: number, maxDimension: number) {
  if (width <= 0 || height <= 0 || maxDimension <= 0) {
    return { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)), resized: false };
  }
  const longest = Math.max(width, height);
  if (longest <= maxDimension) {
    return { width: Math.round(width), height: Math.round(height), resized: false };
  }
  const scale = maxDimension / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    resized: true,
  };
}

export function webpFileName(name: string) {
  const base = name.replace(/\.(jpe?g|png|webp)$/i, '');
  return `${base || 'upload'}.webp`;
}

/**
 * Accepts the re-encoded WebP when the browser genuinely produced WebP and either
 * the image shrank in dimensions or the encoded file is smaller than the original.
 */
export function shouldUseOptimized(
  original: { type: string; size: number },
  optimized: { type: string; size: number },
  resized: boolean,
) {
  if (optimized.type !== 'image/webp' || optimized.size <= 0) return false;
  if (resized) return true;
  return optimized.size < original.size;
}

type DecodedSource = { source: CanvasImageSource; width: number; height: number; release: () => void };

async function decodeImage(file: File): Promise<DecodedSource> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new window.Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Could not decode image'));
      element.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      release: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}

function canvasToWebp(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/webp', quality);
  });
}

/**
 * Resizes and converts an image to WebP in the browser before uploading to S3.
 * Drawing to a canvas also strips EXIF/GPS metadata. Falls back safely to the original file
 * if canvas/WebP encoding is unavailable or does not improve the image.
 */
export async function optimizeImageForUpload(file: File, folder: UploadFolder): Promise<File> {
  if (typeof document === 'undefined' || typeof window === 'undefined') return file;
  const target = UPLOAD_IMAGE_TARGETS[folder];
  let decoded: DecodedSource | null = null;
  try {
    decoded = await decodeImage(file);
    const { width, height, resized } = fitDimensions(decoded.width, decoded.height, target.maxDimension);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(decoded.source, 0, 0, width, height);
    const blob = await canvasToWebp(canvas, target.quality);
    if (!blob || !shouldUseOptimized(file, blob, resized)) return file;
    return new File([blob], webpFileName(file.name), { type: 'image/webp', lastModified: file.lastModified });
  } catch {
    return file;
  } finally {
    decoded?.release();
  }
}
