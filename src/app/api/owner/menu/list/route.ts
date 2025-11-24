import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import MenuItem from "@/models/MenuItem";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  await dbConnect();

  const token =
    req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
  const user = token ? verifyToken(token) : null;

  if (!user || user.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const restaurant = await Restaurant.findOne({ ownerId: user.id });

  if (!restaurant)
    return NextResponse.json(
      { error: "Restaurant not found" },
      { status: 404 }
    );

  const items = await MenuItem.find({
    restaurantId: restaurant._id,
  }).populate("categoryId subcategoryId addons");

  return NextResponse.json({ success: true, items });
}
