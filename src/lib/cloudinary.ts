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
  if (typeof details.code === "string") return `Cloudinary connection error: ${details.code}.`;
  if (typeof details.http_code === "number") {
    return `Cloudinary request failed with HTTP ${details.http_code}.`;
  }
  return "";
}

export function signNewsImageUpload(kind: "cover" | "inline") {
  const client = configureCloudinary();
  const params = {
    allowed_formats: "jpg,jpeg,png,webp,avif",
    folder: kind === "cover" ? "simak/news/covers" : "simak/news/inline",
    public_id: randomUUID(),
    timestamp: Math.floor(Date.now() / 1000),
  };
  const signature = client.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!);
  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    apiKey: process.env.CLOUDINARY_API_KEY!,
    params,
    signature,
  };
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
  const imageType = getSupportedImageType(file);
  if (!imageType) throw new Error("Use a JPEG, PNG, WebP or AVIF cover image.");

  const client = configureCloudinary();
  const buffer = Buffer.from(await file.arrayBuffer());
  let result;
  try {
    result = await client.uploader.upload(`data:${imageType};base64,${buffer.toString("base64")}`, {
      folder,
      public_id: randomUUID(),
      resource_type: "image",
      overwrite: false,
      allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
    });
  } catch (error) {
    throw new Error(cloudinaryErrorMessage(error) || "Cloudinary returned an unknown upload error.");
  }
  if (!result?.secure_url || !result.public_id) throw new Error("Cloudinary returned an incomplete upload result.");
  return { url: result.secure_url, publicId: result.public_id };
}

export async function uploadNewsCover(file: File): Promise<{ url: string; publicId: string }> {
  return uploadCloudinaryImage(file, "simak/news/covers");
}

export function imageUploadFailure(error: unknown): { error: string; status: number } {
  const message = error instanceof Error ? error.message : "";
  if (message.includes("not configured")) return { error: "Cloudinary is not configured on the server.", status: 503 };
  if (message.includes("Cover images") || message.includes("Use a JPEG")) return { error: message, status: 400 };
  if (/invalid.*(api|signature)|unauthori[sz]ed|authentication|http 401/i.test(message)) {
    return { error: "Cloudinary rejected the server credentials. Check the cloud name, API key and secret.", status: 502 };
  }
  if (/timeout|timed out|enotfound|econn|network|socket/i.test(message)) {
    return { error: "The server could not reach Cloudinary. Please try again.", status: 502 };
  }
  return { error: "Cloudinary could not upload the image. Check the server logs for details.", status: 502 };
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  await configureCloudinary().uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}
