import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  const body = await req.json();
  const { orderId, status } = body;

  const allowed = ["pending", "preparing", "out_for_delivery", "delivered"];
  if (!allowed.includes(status))
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  const user = token ? verifyToken(token as string) : null;

  if (!user || user.role !== "owner")
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  const order = await Order.findById(orderId);
  if (!order)
    return NextResponse.json({ error: "Order not found" }, { status: 404 });

  order.status = status;
  await order.save();

  return NextResponse.json({ success: true, order });
}
