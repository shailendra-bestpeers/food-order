import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import SubCategory from "@/models/SubCategory";
import Category from "@/models/Category";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();
  const body = await req.json();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = verifyToken(token as string) as any;
  if (!user || user.role !== "owner")
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const { name, categoryId } = body;

  // Check category exists
  const cat = await Category.findById(categoryId);
  if (!cat) return NextResponse.json({ error: "Invalid category" }, { status: 400 });

  // Create subcategory
  const sub = await SubCategory.create({
    name,
    categoryId,
    createdBy: user.id,
  });

  return NextResponse.json({ success: true, sub });
}

export async function GET() {
  await dbConnect();
  const subcategories = await SubCategory.find()
    .populate("categoryId", "name")
    .sort({ createdAt: -1 });

  return NextResponse.json({ subcategories });
}
