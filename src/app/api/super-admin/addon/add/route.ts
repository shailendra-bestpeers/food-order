import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Addon from "@/models/Addon";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  const token =
    req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
  const admin = token ? verifyToken(token) : null;

  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { name, price, restaurantId } = body;

  if (!name || !price || !restaurantId) {
    return NextResponse.json(
      { error: "Missing fields" },
      { status: 400 }
    );
  }

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant)
    return NextResponse.json(
      { error: "Invalid restaurant" },
      { status: 404 }
    );

  const addon = await Addon.create({ name, price, restaurantId });

  return NextResponse.json({ success: true, addon });
}
