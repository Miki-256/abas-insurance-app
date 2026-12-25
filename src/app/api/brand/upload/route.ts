import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { updateBrandSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const kind = String(formData.get("kind") || "");
    const file = formData.get("file");

    if (kind !== "logo" && kind !== "stamp") {
      return NextResponse.json({ error: "Invalid asset kind" }, { status: 400 });
    }
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }
    const allowed = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
    if (!allowed.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload PNG, JPG, WEBP, or SVG." },
        { status: 400 }
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File exceeds 5MB limit." }, { status: 400 });
    }

    const ext =
      file.type === "image/png"
        ? ".png"
        : file.type === "image/svg+xml"
        ? ".svg"
        : file.type === "image/webp"
        ? ".webp"
        : ".jpg";

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadsDir, { recursive: true });
    const filename = `${kind}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    const targetPath = path.join(uploadsDir, filename);
    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(targetPath, bytes);

    const publicUrl = `/uploads/${filename}`;
    const updated =
      kind === "logo"
        ? updateBrandSettings({ logoUrl: publicUrl })
        : updateBrandSettings({ stampUrl: publicUrl });

    return NextResponse.json({ url: publicUrl, brand: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
