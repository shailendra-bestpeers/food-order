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
    const { id } = body;
    if (!id) return NextResponse.json({ error: "Address id required" }, { status: 400 });

    const addr = await Address.findById(id);
    if (!addr) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (addr.userId.toString() !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await addr.deleteOne();
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete address" }, { status: 500 });
  }
}
