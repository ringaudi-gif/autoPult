/**
 * Client-side image compression and EXIF-safe resizing for mobile gallery/camera uploads.
 * Keeps photos crisp (up to 1280px) while compressing to ~60-160 KB so localStorage
 * stays fast and well within browser storage quotas offline.
 */

export interface ProcessedImageResult {
  dataUrl: string;
  approxKb: number;
  width: number;
  height: number;
}

export async function processPickedImageFile(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<ProcessedImageResult> {
  const { maxDimension = 1280, quality = 0.82 } = options;

  if (!file) {
    throw new Error('Файл не выбран.');
  }

  // Some mobile browsers leave file.type empty for HEIC/raw camera picks; check extension too
  const looksLikeImage =
    file.type.startsWith('image/') ||
    /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i.test(file.name);

  if (!looksLikeImage) {
    throw new Error('Выберите изображение (JPG, PNG, WebP или фото с камеры).');
  }

  let sourceWidth = 0;
  let sourceHeight = 0;
  let drawSource: CanvasImageSource | null = null;
  let cleanup: (() => void) | null = null;

  try {
    // Prefer createImageBitmap because modern Android/iOS browsers auto-apply EXIF orientation
    if (typeof createImageBitmap === 'function') {
      try {
        const bitmap = await createImageBitmap(file);
        sourceWidth = bitmap.width;
        sourceHeight = bitmap.height;
        drawSource = bitmap;
        cleanup = () => bitmap.close();
      } catch {
        // Fallback to HTMLImageElement below
      }
    }

    if (!drawSource) {
      const objectUrl = URL.createObjectURL(file);
      cleanup = () => URL.revokeObjectURL(objectUrl);

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Не удалось прочитать изображение.'));
        image.src = objectUrl;
      });

      sourceWidth = img.naturalWidth || img.width;
      sourceHeight = img.naturalHeight || img.height;
      drawSource = img;
    }

    if (!sourceWidth || !sourceHeight) {
      throw new Error('Некорректные размеры изображения.');
    }

    const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight));
    const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
    const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Браузер не поддерживает обработку изображения.');
    }

    // Fill white background before JPEG export so transparent PNGs don't turn black
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const approxKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));

    return {
      dataUrl,
      approxKb,
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    cleanup?.();
  }
}

export function estimateDataUrlKb(src?: string): number | null {
  if (!src || !src.startsWith('data:image/')) return null;
  const commaIdx = src.indexOf(',');
  const base64Len = commaIdx >= 0 ? src.length - commaIdx - 1 : src.length;
  return Math.max(1, Math.round((base64Len * 3) / 4 / 1024));
}
