// app/api/upload/route.ts
import { NextResponse } from "next/server";
import { upload, runMulter } from "@/lib/multerHandler";

export const runtime = "nodejs";  // IMPORTANT for multer to work

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as unknown as Blob;

  if (!file) {
    return NextResponse.json({ error: "No file found" }, { status: 400 });
  }

  // Convert Blob → Node readable stream
  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = `${Date.now()}-${(file as any).name}`;

  const fs = require("fs");
  const path = require("path");
  const uploadPath = path.join(process.cwd(), "public/uploads", filename);

  fs.writeFileSync(uploadPath, buffer);

  return NextResponse.json({
    success: true,
    url: `/uploads/${filename}`
  });
}
