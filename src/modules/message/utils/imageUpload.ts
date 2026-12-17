// Server chat chỉ lưu được tin nhắn dài ~1500 ký tự nên không thể gửi ảnh dưới
// dạng base64 (ảnh luôn lớn hơn rất nhiều). Vì vậy ảnh được tải trước lên
// Cloudinary, sau đó chỉ gửi URL ngắn (~100 ký tự) qua khung chat.
// Cần cấu hình VITE_CLOUDINARY_CLOUD_NAME và VITE_CLOUDINARY_UPLOAD_PRESET
// (upload preset phải ở chế độ "Unsigned" mới tải được trực tiếp từ trình duyệt).
const CLOUDINARY_API_BASE = 'https://api.cloudinary.com/v1_1';

export const CLOUDINARY_IMAGE_URL_PREFIX = 'https://res.cloudinary.com/';

interface CloudinaryUploadResponse {
  secure_url?: unknown;
  error?: { message?: unknown };
}

function readConfigValue(value: unknown): string {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : '';
}

export async function uploadImageToCloudinary(
  imageDataUrl: string,
): Promise<string> {
  const cloudName = readConfigValue(
    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
  );
  const uploadPreset = readConfigValue(
    import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
  );
  if (cloudName === '' || uploadPreset === '') {
    throw new Error(
      'Chưa cấu hình Cloudinary (VITE_CLOUDINARY_CLOUD_NAME, VITE_CLOUDINARY_UPLOAD_PRESET).',
    );
  }

  const formData = new FormData();
  formData.append('file', imageDataUrl);
  formData.append('upload_preset', uploadPreset);

  let response: Response;
  try {
    response = await fetch(`${CLOUDINARY_API_BASE}/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });
  } catch {
    throw new Error('Không kết nối được Cloudinary, vui lòng kiểm tra mạng.');
  }

  const payload = (await response
    .json()
    .catch(() => null)) as CloudinaryUploadResponse | null;
  if (payload === null) {
    throw new Error('Cloudinary trả về dữ liệu không hợp lệ.');
  }

  const secureUrl = payload.secure_url;
  if (!response.ok || typeof secureUrl !== 'string') {
    throw new Error(
      typeof payload.error?.message === 'string'
        ? payload.error.message
        : 'Tải ảnh lên Cloudinary thất bại.',
    );
  }

  return secureUrl;
}
