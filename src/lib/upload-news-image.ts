type SignedUpload = {
  cloudName: string;
  apiKey: string;
  params: Record<string, string | number>;
  signature: string;
  error?: string;
};

export async function uploadNewsImage(file: Blob, kind: "cover" | "inline", filename = "image") {
  if (file.size <= 0 || file.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.");
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
    throw new Error("Use a JPEG, PNG, WebP or AVIF image.");
  }
  const signedResponse = await fetch("/api/admin/news/upload-signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind }),
  });
  const signed = await signedResponse.json() as SignedUpload;
  if (!signedResponse.ok) throw new Error(signed.error ?? "Could not authorize image upload.");
  const data = new FormData();
  data.set("file", file, filename);
  data.set("api_key", signed.apiKey);
  data.set("signature", signed.signature);
  for (const [key, value] of Object.entries(signed.params)) data.set(key, String(value));
  let response: Response;
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`, {
      method: "POST", body: data,
    });
  } catch {
    throw new Error("Your browser could not reach Cloudinary. Check your internet connection or network restrictions.");
  }
  const result = await response.json() as { secure_url?: string; error?: { message?: string } };
  if (!response.ok || !result.secure_url) throw new Error(result.error?.message ?? "Cloudinary image upload failed.");
  return result.secure_url;
}
