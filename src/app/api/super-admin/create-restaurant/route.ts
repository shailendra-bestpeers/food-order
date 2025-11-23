import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Restaurant from "@/models/Restaurant";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const token =
      req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];

    const admin = token ? verifyToken(token) : null;

    if (!admin || admin.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, ownerId, address, image, description } = body;

    if (!name || !ownerId || !address) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const ownerExists = await User.findById(ownerId);

    if (!ownerExists || ownerExists.role !== "owner") {
      return NextResponse.json(
        { error: "Invalid owner" },
        { status: 400 }
      );
    }

    const restaurant = await Restaurant.create({
      name,
      ownerId,
      address,
      image,
      description,
    });

    return NextResponse.json({ success: true, restaurant });
  } catch (err) {
    console.log(err);
    return NextResponse.json(
      { error: "Failed to create restaurant" },
      { status: 500 }
    );
  }
}
