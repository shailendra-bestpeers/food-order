import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Restaurant from "@/models/Restaurant";

export async function GET() {
  await dbConnect();

  const restaurants = await Restaurant.find()
    .select("name image address status")
    .sort({ createdAt: -1 });

  return NextResponse.json({ restaurants });
}
