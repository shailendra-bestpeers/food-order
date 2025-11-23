import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  const token = req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
  const admin = token ? verifyToken(token) : null;

  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { name } = body;

  if (!name)
    return NextResponse.json({ error: "Name required" }, { status: 400 });

  const exists = await Category.findOne({ name });
  if (exists)
    return NextResponse.json(
      { error: "Category already exists" },
      { status: 400 }
    );

  const category = await Category.create({ name });

  return NextResponse.json({ success: true, category });
}
