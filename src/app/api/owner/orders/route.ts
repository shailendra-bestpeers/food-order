import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  await dbConnect();

  try {
    // Get token
    const token =
      req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
    const user = token ? verifyToken(token) : null;

    if (!user || user.role !== "owner") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Find restaurant owned by user
    const restaurant = await Restaurant.findOne({ ownerId: user.id });

    if (!restaurant) {
      return NextResponse.json(
        { error: "No restaurant found for this owner" },
        { status: 404 }
      );
    }

    // Get orders of this restaurant
    const orders = await Order.find({
      restaurantId: restaurant._id,
    })
      .populate("userId")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, orders });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Failed to fetch owner orders" },
      { status: 500 }
    );
  }
}
