export interface CompressedImageResult {
  blob: Blob;
  fileName: string;
  mimeType: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  previewUrl: string;
}

const MAX_DIMENSION = 1600;
const QUALITY = 0.84;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode selected image file.'));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Resizes and compresses a photo client-side before uploading so mobile
 * camera photos (often 4–12 MB) load fast on customer smartphones.
 */
export async function compressImageFile(file: File): Promise<CompressedImageResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);

    let targetWidth = img.naturalWidth;
    let targetHeight = img.naturalHeight;

    if (targetWidth > MAX_DIMENSION || targetHeight > MAX_DIMENSION) {
      if (targetWidth >= targetHeight) {
        targetHeight = Math.round((targetHeight / targetWidth) * MAX_DIMENSION);
        targetWidth = MAX_DIMENSION;
      } else {
        targetWidth = Math.round((targetWidth / targetHeight) * MAX_DIMENSION);
        targetHeight = MAX_DIMENSION;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize image compression canvas.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    // Prefer WebP when supported; fall back gracefully to JPEG
    let mimeType = 'image/webp';
    let ext = 'webp';
    let blob = await canvasToBlob(canvas, mimeType, QUALITY);

    if (!blob || blob.type !== 'image/webp') {
      mimeType = 'image/jpeg';
      ext = 'jpg';
      blob = await canvasToBlob(canvas, mimeType, QUALITY);
    }

    if (!blob) {
      throw new Error('Failed to encode compressed image.');
    }

    // Strip original extension and sanitize base name
    const baseName = file.name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'event-photo';

    const fileName = `${baseName}.${ext}`;
    const previewUrl = URL.createObjectURL(blob);

    return {
      blob,
      fileName,
      mimeType,
      originalSize: file.size,
      compressedSize: blob.size,
      width: targetWidth,
      height: targetHeight,
      previewUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
