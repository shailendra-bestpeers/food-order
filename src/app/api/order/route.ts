import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  await dbConnect();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  const user = token ? verifyToken(token) : null;

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const orders = await Order.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .populate("items.menuItemId", "name image price")
    .populate("restaurantId", "name");

  return NextResponse.json({ orders });
}
