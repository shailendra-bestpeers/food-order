import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import Addon from "@/models/Addon";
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
      { status: 400 }
    );

  const categories = await Category.find();
  const subcategories = await SubCategory.find();
  const addons = await Addon.find({ restaurantId: restaurant._id });

  return NextResponse.json({ categories, subcategories, addons });
}
