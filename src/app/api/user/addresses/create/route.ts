import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Address from "@/models/Address";
import { verifyToken } from "@/lib/auth";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const token =
      req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
    const user = token ? verifyToken(token) : null;
    if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const body = await req.json();
    const { fullName, phone, email, house, street, city, state, pincode, landmark, instructions } = body;

    if (!fullName || !phone || !house || !city || !pincode) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    const address = await Address.create({
      userId: user.id,
      fullName,
      phone,
      email,
      house,
      street,
      city,
      state,
      pincode,
      landmark,
      instructions,
    });

    return NextResponse.json({ success: true, address });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create address" }, { status: 500 });
  }
}
