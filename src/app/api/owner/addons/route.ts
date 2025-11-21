import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Addon from "@/models/Addon";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();
  const body = await req.json();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = verifyToken(token as string) as any;
  if (!user || user.role !== "owner")
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const { name, price } = body;

  // Find restaurant of this owner
  const restaurant = await Restaurant.findOne({ ownerId: user.id });
  if (!restaurant)
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });

  // Create addon
  const addon = await Addon.create({
    restaurantId: restaurant._id,
    name,
    price,
  });

  return NextResponse.json({ success: true, addon });
}

export async function GET(req: Request) {
  await dbConnect();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  const user = token ? (verifyToken(token) as any) : null;

  if (!user || user.role !== "owner")
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const restaurant = await Restaurant.findOne({ ownerId: user.id });
  const addons = await Addon.find({ restaurantId: restaurant._id }).sort({ createdAt: -1 });

  return NextResponse.json({ addons });
}
