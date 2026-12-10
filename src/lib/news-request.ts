import "server-only";

export async function readNewsSaveRequest(request: Request): Promise<{ body: unknown; coverFile: File | null } | { error: string; status: number }> {
  if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
    try { return { body: await request.json(), coverFile: null }; }
    catch { return { error: "Request body must be valid JSON or multipart form data.", status: 400 }; }
  }
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 6 * 1024 * 1024) return { error: "Article uploads must be 6 MB or smaller.", status: 413 };
  let data: FormData;
  try { data = await request.formData(); }
  catch { return { error: "Could not read the article form data.", status: 400 }; }
  const rawArticle = data.get("article");
  if (typeof rawArticle !== "string") return { error: "Article data is missing from the request.", status: 400 };
  let body: unknown;
  try { body = JSON.parse(rawArticle) as unknown; }
  catch { return { error: "Article data must be valid JSON.", status: 400 }; }
  const rawFile = data.get("coverImage");
  if (rawFile === null || rawFile === "") return { body, coverFile: null };
  if (typeof rawFile === "string") return { error: "Cover image upload is invalid.", status: 400 };
  if (rawFile.size > 5 * 1024 * 1024) return { error: "Cover images must be 5 MB or smaller.", status: 413 };
  return { body, coverFile: rawFile.size > 0 ? rawFile : null };
}
