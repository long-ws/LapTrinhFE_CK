import { CLOUDINARY_IMAGE_URL_PREFIX } from './imageUpload';

const MAX_IMAGE_DIMENSION = 1280;
const IMAGE_QUALITY = 0.8;
const IMAGE_MIME_TYPE = 'image/jpeg';

export const IMAGE_DATA_URL_PREFIX = 'data:image/';

export function isImageMessageContent(content: string): boolean {
  return (
    content.startsWith(IMAGE_DATA_URL_PREFIX) ||
    content.startsWith(CLOUDINARY_IMAGE_URL_PREFIX)
  );
}

// Nén ảnh trước khi xem trước và tải lên Cloudinary để tiết kiệm băng thông.
export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Tệp được chọn không phải là ảnh.');
  }

  const image = await loadImage(file);
  const scale = Math.min(
    1,
    MAX_IMAGE_DIMENSION / Math.max(image.width, image.height),
  );
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (context === null) {
    throw new Error('Không thể xử lý ảnh trên trình duyệt này.');
  }

  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL(IMAGE_MIME_TYPE, IMAGE_QUALITY);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Không đọc được nội dung ảnh.'));
      image.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
    reader.readAsDataURL(file);
  });
}
