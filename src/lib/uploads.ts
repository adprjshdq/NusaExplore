import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".pdf",
  ".mp4",
]);

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".mp4": "video/mp4",
};

export function sanitizeFolder(folder: string | null | undefined): string {
  const clean = (folder ?? "general")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "");
  if (
    clean === "destinations" ||
    clean === "payments" ||
    clean === "avatars" ||
    clean === "cms"
  ) {
    return clean;
  }
  return "general";
}

export async function saveUploadedFile(
  file: File,
  folderInput?: string | null
): Promise<{ url: string; filename: string; size: number; mime: string }> {
  const originalName = file.name || "upload.jpg";
  const ext = path.extname(originalName).toLowerCase() || ".jpg";

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(
      "Format file tidak didukung. Gunakan JPG, PNG, WEBP, GIF, PDF, atau MP4."
    );
  }

  const maxBytes = ext === ".mp4" ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error(
      ext === ".mp4"
        ? "Ukuran video maksimal 50 MB."
        : "Ukuran file maksimal 10 MB."
    );
  }

  const folder = sanitizeFolder(folderInput);
  const targetDir = path.join(UPLOAD_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });

  const baseName = path
    .basename(originalName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .slice(0, 40);
  const uniqueName = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}-${baseName || "file"}${ext}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const fullPath = path.join(targetDir, uniqueName);
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/api/uploads/${folder}/${uniqueName}`,
    filename: uniqueName,
    size: file.size,
    mime: MIME_BY_EXT[ext] ?? "application/octet-stream",
  };
}

export async function readUploadedFile(
  segments: string[]
): Promise<{ data: Buffer; mime: string } | null> {
  if (!segments || segments.length === 0) return null;

  const normalizedSegments = segments.map((s) => path.basename(s));
  const targetPath = path.resolve(UPLOAD_ROOT, ...normalizedSegments);
  const rootResolved = path.resolve(UPLOAD_ROOT);

  if (!targetPath.startsWith(rootResolved + path.sep)) {
    return null;
  }

  try {
    const data = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    return {
      data,
      mime: MIME_BY_EXT[ext] ?? "application/octet-stream",
    };
  } catch {
    return null;
  }
}
