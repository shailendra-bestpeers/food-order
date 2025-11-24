import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Restaurant from "@/models/Restaurant";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import MenuItem from "@/models/MenuItem";
import Addon from "@/models/Addon";

export async function GET(req: Request, { params }: any) {
  await dbConnect();

  const id = params.id;

  const restaurant = await Restaurant.findById(id);
  if (!restaurant)
    return NextResponse.json({ error: "Restaurant Not Found" }, { status: 404 });

  // ⭐ Only fetch categories of this restaurant
  const categories = await Category.find({ restaurantId: id });

  // ⭐ Only fetch subcategories of this restaurant
  const subcategories = await SubCategory.find({ restaurantId: id });

  // ⭐ All addons for this restaurant
  const addons = await Addon.find({ restaurantId: id });

  // ⭐ All menu items for this restaurant
  const items = await MenuItem.find({ restaurantId: id })
    .populate("categoryId")
    .populate("subcategoryId")
    .populate("addons");

  return NextResponse.json({
    restaurant,
    categories,
    subcategories,
    addons,
    items,
  });
}
