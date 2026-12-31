import "server-only";

import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

const MAX_COVER_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const IMAGE_TYPES_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

function getSupportedImageType(file: File): string | null {
  const reportedType = file.type.toLowerCase();
  if (ALLOWED_IMAGE_TYPES.has(reportedType)) return reportedType;
  const extension = file.name.split(".").at(-1)?.toLowerCase() ?? "";
  return IMAGE_TYPES_BY_EXTENSION[extension] ?? null;
}

function cloudinaryErrorMessage(value: unknown): string {
  if (value instanceof Error) return value.message;
  if (typeof value === "string") return value;
  if (typeof value !== "object" || value === null) return "";

  if ("message" in value && typeof value.message === "string" && value.message) {
    return value.message;
  }
  if ("error" in value) return cloudinaryErrorMessage(value.error);

  const details = value as Record<string, unknown>;
  if (typeof details.http_code === "number") {
    return `Cloudinary request failed with HTTP ${details.http_code}.`;
  }
  return "";
}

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
  if (!getSupportedImageType(file)) throw new Error("Use a JPEG, PNG, WebP or AVIF cover image.");

  const client = configureCloudinary();
  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const uploadStream = client.uploader.upload_stream as unknown as (
      options: {
        folder: string;
        public_id: string;
        resource_type: "image";
        overwrite: boolean;
        allowed_formats: string[];
      },
      callback: (error?: unknown, result?: { secure_url: string; public_id: string }) => void,
    ) => NodeJS.WritableStream;
    const stream = uploadStream({
      folder,
      public_id: randomUUID(),
      resource_type: "image",
      overwrite: false,
      allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
    }, (error, uploadResult) => {
      if (error) {
        reject(
          new Error(
            cloudinaryErrorMessage(error) ||
              "Cloudinary returned an unknown upload error.",
          ),
        );
      } else if (!uploadResult?.secure_url || !uploadResult.public_id) {
        reject(new Error("Cloudinary returned an incomplete upload result."));
      } else {
        resolve({ secure_url: uploadResult.secure_url, public_id: uploadResult.public_id });
      }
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
