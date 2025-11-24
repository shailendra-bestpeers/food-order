import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import MenuItem from "@/models/MenuItem";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  const token =
    req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
  const user = token ? verifyToken(token) : null;

  if (!user || user.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { id } = body;

  const restaurant = await Restaurant.findOne({ ownerId: user.id });
  if (!restaurant)
    return NextResponse.json(
      { error: "Restaurant not found" },
      { status: 404 }
    );

  const item = await MenuItem.findOne({
    _id: id,
    restaurantId: restaurant._id,
  });

  if (!item)
    return NextResponse.json({ error: "Item not found" }, { status: 404 });

  await item.deleteOne();

  return NextResponse.json({ success: true });
}
