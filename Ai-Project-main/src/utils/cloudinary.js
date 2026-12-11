export const cloudinaryConfig = {
  cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
  apiKey: import.meta.env.VITE_CLOUDINARY_API_KEY,
  uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'mypreset',
};

/**
 * Compresses an image File/Blob to JPEG using an offscreen canvas
 * and uploads it to Cloudinary using the unsigned upload preset shared with the Android app.
 */
export async function uploadImageToCloudinary(fileOrBlob, quality = 0.65) {
  const { cloudName, uploadPreset } = cloudinaryConfig;

  if (!cloudName) {
    throw new Error(
      'Missing required environment variable: VITE_CLOUDINARY_CLOUD_NAME'
    );
  }
  if (!uploadPreset) {
    throw new Error(
      'Missing required environment variable: VITE_CLOUDINARY_UPLOAD_PRESET'
    );
  }

  const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const compressedBlob = await compressToJpeg(fileOrBlob, quality);

  const formData = new FormData();
  formData.append('file', compressedBlob, `krishi_${Date.now()}.jpg`);
  formData.append('upload_preset', uploadPreset);

  const res = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Upload error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  if (!data.secure_url) {
    throw new Error('Image URL not found');
  }

  return data.secure_url;
}

function compressToJpeg(fileOrBlob, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(fileOrBlob);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to compress image'));
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Invalid image file'));
    };

    img.src = objectUrl;
  });
}
