import "server-only";

import { deleteCloudinaryAsset, uploadCloudinaryImage } from "@/lib/cloudinary";

const MAX_PRODUCT_UPLOAD_SIZE = 25 * 1024 * 1024;
const MAX_CATEGORY_UPLOAD_SIZE = 5 * 1024 * 1024;

export async function readProductSaveRequest(request: Request): Promise<{ body: unknown; files: Map<number, File> } | { error: string; status: number }> {
  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    try { return { body: await request.json(), files: new Map() }; }
    catch { return { error: "Request body must be valid JSON or multipart form data.", status: 400 }; }
  }
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_PRODUCT_UPLOAD_SIZE + 1024 * 1024) {
    return { error: "Product gallery uploads must be 25 MB or smaller in total.", status: 413 };
  }
  let data: FormData;
  try { data = await request.formData(); }
  catch { return { error: "Could not read product form data.", status: 400 }; }
  const rawBody = data.get("product");
  if (typeof rawBody !== "string") return { error: "Product data is missing from the request.", status: 400 };
  let body: unknown;
  try { body = JSON.parse(rawBody) as unknown; }
  catch { return { error: "Product data must be valid JSON.", status: 400 }; }
  const files = new Map<number, File>();
  let totalBytes = 0;
  for (const [key, value] of data.entries()) {
    if (!key.startsWith("image-") || typeof value === "string") continue;
    const index = Number(key.slice("image-".length));
    if (!Number.isSafeInteger(index) || index < 0 || index > 9 || files.has(index)) return { error: "Product gallery file reference is invalid.", status: 400 };
    if (value.size > 5 * 1024 * 1024) return { error: "Each gallery image must be 5 MB or smaller.", status: 413 };
    totalBytes += value.size;
    files.set(index, value);
  }
  if (totalBytes > MAX_PRODUCT_UPLOAD_SIZE) return { error: "Product gallery uploads must be 25 MB or smaller in total.", status: 413 };
  return { body, files };
}

export async function readCategorySaveRequest(request: Request): Promise<{ body: unknown; imageFile: File | null } | { error: string; status: number }> {
  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    try { return { body: await request.json(), imageFile: null }; }
    catch { return { error: "Request body must be valid JSON or multipart form data.", status: 400 }; }
  }
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_CATEGORY_UPLOAD_SIZE + 512 * 1024) return { error: "Category image must be 5 MB or smaller.", status: 413 };
  let data: FormData;
  try { data = await request.formData(); }
  catch { return { error: "Could not read category form data.", status: 400 }; }
  const rawBody = data.get("category");
  if (typeof rawBody !== "string") return { error: "Category data is missing from the request.", status: 400 };
  let body: unknown;
  try { body = JSON.parse(rawBody) as unknown; }
  catch { return { error: "Category data must be valid JSON.", status: 400 }; }
  const rawFile = data.get("image");
  if (rawFile === null || rawFile === "") return { body, imageFile: null };
  if (typeof rawFile === "string") return { error: "Category image upload is invalid.", status: 400 };
  if (rawFile.size > MAX_CATEGORY_UPLOAD_SIZE) return { error: "Category image must be 5 MB or smaller.", status: 413 };
  return { body, imageFile: rawFile.size > 0 ? rawFile : null };
}

type PendingProductImage = { url?: string; uploadIndex?: number; altText?: string | null; caption?: string | null };
type PreparedProductImage = { url: string; altText?: string | null; caption?: string | null };

export async function prepareProductImages(
  images: PendingProductImage[],
  files: Map<number, File>,
): Promise<{ images: PreparedProductImage[]; uploadedPublicIds: string[] } | { error: string; status: number; uploadedPublicIds: string[] }> {
  const prepared: PreparedProductImage[] = [];
  const uploadedPublicIds: string[] = [];
  for (const image of images) {
    if (image.uploadIndex === undefined) {
      if (!image.url) return { error: "Each gallery image needs either an image URL or an uploaded file.", status: 400, uploadedPublicIds };
      prepared.push({ url: image.url, altText: image.altText, caption: image.caption });
      continue;
    }
    const file = files.get(image.uploadIndex);
    if (!file) return { error: "An uploaded product image is missing from the request.", status: 400, uploadedPublicIds };
    try {
      const uploaded = await uploadCloudinaryImage(file, "simak/products");
      uploadedPublicIds.push(uploaded.publicId);
      prepared.push({ url: uploaded.url, altText: image.altText, caption: image.caption });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const status = message.includes("not configured") ? 503 : message.includes("Cover images") || message.includes("Use a JPEG") ? 400 : 502;
      await cleanupProductImages(uploadedPublicIds);
      return {
        error: status === 503 ? "Cloudinary is not configured on the server." : status === 400 ? message : "Cloudinary could not upload a product image.",
        status,
        uploadedPublicIds: [],
      };
    }
  }
  return { images: prepared, uploadedPublicIds };
}

export async function cleanupProductImages(publicIds: string[]): Promise<void> {
  await Promise.allSettled(publicIds.map((publicId) => deleteCloudinaryAsset(publicId)));
}
