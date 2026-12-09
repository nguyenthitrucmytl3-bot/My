export interface UploadedWardrobeImage {
  dataUrl: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileName: string;
}

const MAX_DIMENSION = 1024;

export async function processWardrobeImageFile(
  file: File
): Promise<UploadedWardrobeImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh (JPG, PNG hoặc WebP).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Không thể đọc ảnh đã chọn.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const imageEl = new Image();
    imageEl.onload = () => resolve(imageEl);
    imageEl.onerror = () => reject(new Error('Ảnh không hợp lệ hoặc bị hỏng.'));
    imageEl.src = rawDataUrl;
  });

  let { width, height } = img;
  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const scale = MAX_DIMENSION / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ xử lý hình ảnh.');
  }

  ctx.drawImage(img, 0, 0, width, height);
  const outputMime: 'image/jpeg' = 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(outputMime, 0.84);
  const base64 = compressedDataUrl.split(',')[1] ?? '';

  return {
    dataUrl: compressedDataUrl,
    base64,
    mimeType: outputMime,
    fileName: file.name,
  };
}
