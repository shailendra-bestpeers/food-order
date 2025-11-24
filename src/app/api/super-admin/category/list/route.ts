import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";

export async function GET() {
  await dbConnect();

  const categories = await Category.find();
  const subcategories = await SubCategory.find();

  return NextResponse.json({ categories, subcategories });
}
