import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  await dbConnect();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = verifyToken(token as string) as any;
  if (!user || user.role !== "owner")
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const restaurant = await Restaurant.findOne({ ownerId: user.id });
  if (!restaurant)
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });

  const orders = await Order.find({ restaurantId: restaurant._id })
    .populate("items.menuItemId", "name price image")
    .sort({ createdAt: -1 });

  return NextResponse.json({ orders });
}
