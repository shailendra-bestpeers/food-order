import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();
  const body = await req.json();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = verifyToken(token as string) as any;

  // Only owner can add categories
  if (!user || user.role !== "owner")
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const { name } = body;

  // Create category
  const category = await Category.create({
    name,
    createdBy: user.id,
  });

  return NextResponse.json({ success: true, category });
}

export async function GET(req: Request) {
  await dbConnect();
  const categories = await Category.find().sort({ createdAt: -1 });
  return NextResponse.json({ categories });
}
