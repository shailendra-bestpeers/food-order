import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Addon from "@/models/Addon";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  await dbConnect();

  const token =
    req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];

  const admin = token ? verifyToken(token) : null;

  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const addons = await Addon.find().populate("restaurantId");

  return NextResponse.json({ addons });
}
