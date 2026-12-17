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
