import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Restaurant from "@/models/Restaurant";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const body = await req.json();
    const { name, email, password, restaurantName } = body;

    // Check if owner already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "Owner with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create owner user
    const owner = await User.create({
      name,
      email,
      password: hashed,
      role: "owner",
    });

    // Create restaurant assigned to this owner
    const restaurant = await Restaurant.create({
      ownerId: owner._id,
      name: restaurantName,
      status: "pending", // admin can approve later
    });

    return NextResponse.json({
      success: true,
      owner: {
        id: owner._id,
        name: owner.name,
        email: owner.email,
        role: owner.role,
      },
      restaurant,
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Something went wrong", details: err.message },
      { status: 500 }
    );
  }
}
