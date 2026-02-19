/**
 * Client-side image compression utility
 * Compresses images before upload to save storage space and bandwidth.
 * Uses Canvas API for resizing and quality reduction.
 */

export interface CompressionOptions {
  /** Maximum width in pixels (default: 1920) */
  maxWidth?: number;
  /** Maximum height in pixels (default: 1920) */
  maxHeight?: number;
  /** JPEG quality 0-1 (default: 0.8) */
  quality?: number;
  /** Maximum file size in bytes before compression triggers (default: 500KB) */
  maxSizeBeforeCompress?: number;
  /** Output format (default: same as input, falls back to jpeg) */
  outputFormat?: "image/jpeg" | "image/png" | "image/webp";
}

const DEFAULT_OPTIONS: Required<CompressionOptions> = {
  maxWidth: 1920,
  maxHeight: 1920,
  quality: 0.8,
  maxSizeBeforeCompress: 500 * 1024, // 500KB
  outputFormat: "image/jpeg",
};

/**
 * Check if a file is an image that can be compressed
 */
export function isCompressibleImage(file: File): boolean {
  return /^image\/(jpeg|jpg|png|webp|bmp)$/i.test(file.type);
}

/**
 * Compress an image file using Canvas API
 * Returns the compressed file, or the original if compression isn't needed/possible
 */
export async function compressImage(
  file: File,
  options?: CompressionOptions
): Promise<{ file: File; compressed: boolean; originalSize: number; compressedSize: number }> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const originalSize = file.size;

  // Skip if not a compressible image
  if (!isCompressibleImage(file)) {
    return { file, compressed: false, originalSize, compressedSize: originalSize };
  }

  // Skip if already small enough
  if (file.size <= opts.maxSizeBeforeCompress) {
    return { file, compressed: false, originalSize, compressedSize: originalSize };
  }

  try {
    // Load image
    const img = await loadImage(file);

    // Calculate new dimensions maintaining aspect ratio
    let { width, height } = img;
    if (width > opts.maxWidth || height > opts.maxHeight) {
      const ratio = Math.min(opts.maxWidth / width, opts.maxHeight / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    // Draw to canvas
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { file, compressed: false, originalSize, compressedSize: originalSize };
    }

    // Use high-quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    // Determine output format
    let outputFormat = opts.outputFormat;
    if (file.type === "image/png" && !options?.outputFormat) {
      // Keep PNG for transparency, but still resize
      outputFormat = "image/png";
    }

    // Convert to blob
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, outputFormat, opts.quality);
    });

    if (!blob || blob.size >= originalSize) {
      // Compression didn't help, return original
      return { file, compressed: false, originalSize, compressedSize: originalSize };
    }

    // Create new File with same name
    const ext = outputFormat === "image/png" ? ".png" : outputFormat === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const compressedFile = new File([blob], `${baseName}${ext}`, {
      type: outputFormat,
      lastModified: Date.now(),
    });

    return {
      file: compressedFile,
      compressed: true,
      originalSize,
      compressedSize: compressedFile.size,
    };
  } catch (error) {
    console.warn("[ImageCompression] Failed to compress:", error);
    return { file, compressed: false, originalSize, compressedSize: originalSize };
  }
}

/**
 * Load a File as an HTMLImageElement
 */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
