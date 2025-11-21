import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Restaurant from "@/models/Restaurant";
import { verifyToken } from "@/lib/auth";

export async function GET(req: Request) {
  await dbConnect();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const user = verifyToken(token as string) as any;
  if (!user) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

  const restaurant = await Restaurant.findOne({ ownerId: user.id });
  return NextResponse.json({ restaurant });
}
