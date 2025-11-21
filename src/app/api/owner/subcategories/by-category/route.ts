import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import SubCategory from "@/models/SubCategory";

export async function GET(req: Request) {
  await dbConnect();

  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get("categoryId");

  if (!categoryId)
    return NextResponse.json({ error: "categoryId required" }, { status: 400 });

  const subs = await SubCategory.find({ categoryId }).sort({ createdAt: -1 });

  return NextResponse.json({ subs });
}
