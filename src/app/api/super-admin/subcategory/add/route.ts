import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import SubCategory from "@/models/SubCategory";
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
  const { name, categoryId } = body;

  if (!name || !categoryId)
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const category = await Category.findById(categoryId);
  if (!category)
    return NextResponse.json(
      { error: "Category does not exist" },
      { status: 404 }
    );

  const subcat = await SubCategory.create({ name, categoryId });

  return NextResponse.json({ success: true, subcat });
}
