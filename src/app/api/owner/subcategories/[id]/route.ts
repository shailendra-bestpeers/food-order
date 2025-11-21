import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import SubCategory from "@/models/SubCategory";
import { verifyToken } from "@/lib/auth";

export async function DELETE(req: Request, { params }: any) {
  await dbConnect();

  const token = req.headers.get("cookie")?.split("token=")[1]?.split(";")[0];
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = verifyToken(token as string) as any;
  if (user.role !== "owner")
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

  await SubCategory.findByIdAndDelete(params.id);

  return NextResponse.json({ success: true });
}
