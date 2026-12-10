import "server-only";

import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

const MAX_COVER_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.");
  }
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return cloudinary;
}

export async function uploadCloudinaryImage(file: File, folder: string): Promise<{ url: string; publicId: string }> {
  if (file.size <= 0 || file.size > MAX_COVER_SIZE) throw new Error("Cover images must be 5 MB or smaller.");
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) throw new Error("Use a JPEG, PNG, WebP or AVIF cover image.");

  const client = configureCloudinary();
  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = client.uploader.upload_stream({
      folder,
      public_id: randomUUID(),
      resource_type: "image",
      overwrite: false,
      allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
    }, (error, uploadResult) => {
      if (error) reject(error);
      else if (!uploadResult?.secure_url || !uploadResult.public_id) reject(new Error("Cloudinary returned an incomplete upload result."));
      else resolve({ secure_url: uploadResult.secure_url, public_id: uploadResult.public_id });
    });
    stream.end(buffer);
  });
  return { url: result.secure_url, publicId: result.public_id };
}

export async function uploadNewsCover(file: File): Promise<{ url: string; publicId: string }> {
  return uploadCloudinaryImage(file, "simak/news/covers");
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  await configureCloudinary().uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}
