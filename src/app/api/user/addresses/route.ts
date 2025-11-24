import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Address from "@/models/Address";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  await dbConnect();

  try {
    const token =
      req.headers.get("cookie")?.split("token=")?.[1]?.split(";")[0];
    const user = token ? verifyToken(token) : null;

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const addresses = await Address.find({ userId: user.id }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, addresses });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch addresses" }, { status: 500 });
  }
}
