import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { saveUploadedFile, sanitizeFolder } from "@/lib/uploads";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder");
    const folder = sanitizeFolder(
      typeof folderRaw === "string" ? folderRaw : "general"
    );

    if (
      (folder === "destinations" || folder === "cms") &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { error: "Forbidden: hanya Admin yang dapat mengunggah media ini." },
        { status: 403 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File tidak ditemukan dalam request." },
        { status: 400 }
      );
    }

    const saved = await saveUploadedFile(file, folder);
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mengunggah file.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
