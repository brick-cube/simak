import { getApiAdmin } from "@/lib/auth/api";
import { deleteCloudinaryAsset, uploadCloudinaryImage } from "@/lib/cloudinary";
import { db } from "@/prisma/db";

const categories = new Set(["GENERAL", "BANNER", "PRODUCT", "NEWS", "CERTIFICATE", "BROCHURE", "FACILITY", "SUSTAINABILITY", "CAREERS"]);

export async function GET() {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const assets = await db.orm.public.MediaAsset.where({ mediaType: "IMAGE" })
    .orderBy((asset) => asset.createdAt.desc())
    .all();
  return Response.json({ assets });
}

export async function POST(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 5.5 * 1024 * 1024) {
    return Response.json({ error: "Images must be 5 MB or smaller." }, { status: 413 });
  }

  let data: FormData;
  try { data = await request.formData(); }
  catch { return Response.json({ error: "Could not read the uploaded image." }, { status: 400 }); }
  const file = data.get("file");
  const category = data.get("category");
  const titleValue = data.get("title");
  const altValue = data.get("altText");
  if (!file || typeof file === "string" || file.size === 0) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (typeof category !== "string" || !categories.has(category)) {
    return Response.json({ error: "Choose a valid media category." }, { status: 400 });
  }
  const title = typeof titleValue === "string" && titleValue.trim() ? titleValue.trim().slice(0, 160) : file.name.slice(0, 160);
  const altText = typeof altValue === "string" && altValue.trim() ? altValue.trim().slice(0, 250) : null;

  let uploaded: { url: string; publicId: string };
  try { uploaded = await uploadCloudinaryImage(file, "simak/media"); }
  catch (error) {
    const message = error instanceof Error ? error.message : "";
    console.error("Cloudinary media image upload failed:", message || "Unknown provider error.");
    const status = message.includes("not configured") ? 503 : message.includes("Cover images") || message.includes("Use a JPEG") ? 400 : 502;
    return Response.json({ error: status === 503 ? "Cloudinary is not configured on the server." : status === 400 ? message : "Cloudinary could not upload this image." }, { status });
  }

  try {
    const asset = await db.orm.public.MediaAsset.create({
      title,
      originalName: file.name,
      fileName: uploaded.publicId.split("/").at(-1) || file.name,
      url: uploaded.url,
      storageKey: uploaded.publicId,
      mimeType: file.type,
      mediaType: "IMAGE",
      category: category as "GENERAL" | "BANNER" | "PRODUCT" | "NEWS" | "CERTIFICATE" | "BROCHURE" | "FACILITY" | "SUSTAINABILITY" | "CAREERS",
      sizeBytes: file.size,
      altText,
      uploadedById: auth.admin.id,
    });
    return Response.json({ asset }, { status: 201 });
  } catch {
    try { await deleteCloudinaryAsset(uploaded.publicId); } catch { /* Keep the database error as the useful response. */ }
    return Response.json({ error: "The image uploaded, but its library record could not be saved." }, { status: 409 });
  }
}

