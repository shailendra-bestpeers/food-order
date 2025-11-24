import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const body = await req.json();
    const { items, address, total, paymentMethod } = body;

    // Get token from cookies
    const token =
      req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];

    const user = token ? verifyToken(token) : null;

    if (!user) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 }
      );
    }

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "No items in cart" },
        { status: 400 }
      );
    }

    // Auto detect restaurant from first item
    const restaurantId = items[0].restaurantId;
    if (!restaurantId) {
      return NextResponse.json(
        { error: "Restaurant ID missing in items" },
        { status: 400 }
      );
    }

    // Format items for Order Schema
    const formattedItems = items.map((item: any) => ({
      menuItemId: item.id,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      selectedAddons: item.addons.map((a: any) => ({
        addonId: a.addonId || null,
        name: a.name,
        price: a.price,
      })),
    }));

    // Create order
    const order = await Order.create({
      userId: user.id,
      restaurantId,
      items: formattedItems,
      address,
      total,
      paymentMethod: paymentMethod || "COD",
      status: "pending",
    });

    return NextResponse.json({ success: true, orderId: order._id });
  } catch (err) {
    console.error("Order Error:", err);
    return NextResponse.json(
      { error: "Server error while creating order" },
      { status: 500 }
    );
  }
}
