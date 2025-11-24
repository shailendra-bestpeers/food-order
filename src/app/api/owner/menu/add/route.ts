import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import MenuItem from "@/models/MenuItem";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import Addon from "@/models/Addon";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const token =
      req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
    const user = token ? verifyToken(token) : null;

    if (!user || user.role !== "owner") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const {
      name,
      description,
      price,
      type,
      categoryId,
      subcategoryId,
      addons,
      image,
    } = body;

    // Find owner's restaurant
    const restaurant = await Restaurant.findOne({ ownerId: user.id });

    if (!restaurant) {
      return NextResponse.json(
        { error: "Owner has no restaurant" },
        { status: 400 }
      );
    }

    const item = await MenuItem.create({
      name,
      description,
      price,
      type,
      categoryId,
      subcategoryId,
      addons,
      image,
      restaurantId: restaurant._id,
    });

    return NextResponse.json({ success: true, item });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Failed to add menu item" },
      { status: 500 }
    );
  }
}
