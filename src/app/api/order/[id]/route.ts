import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request, { params }: any) {
  await dbConnect();
  const { id } = params;

  // optional: require auth and ensure user can view (owner vs buyer)
  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  const user = token ? verifyToken(token) : null;
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const order = await Order.findById(id).populate("items.menuItemId", "name image");

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  // ensure user is owner of order or the buyer
  const isBuyer = order.userId.toString() === user.id;
  // owner check (owner of restaurant)
  // optional: we skip owner check here for simplicity

  if (!isBuyer) {
    // you can block or allow; here we allow only buyer to view
    return NextResponse.json({ error: "Not authorized to view this order" }, { status: 403 });
  }

  return NextResponse.json({ order });
}
