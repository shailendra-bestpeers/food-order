import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { serializeTokenCookie } from "@/lib/cookies";

export async function POST(req: Request) {
  await dbConnect();

  const { name, email, password, role } = await req.json();

  // check if exists
  const exists = await User.findOne({ email });
  if (exists) {
    return NextResponse.json({ error: "User already exists" }, { status: 400 });
  }

  // hash password
  const hashed = await bcrypt.hash(password, 10);

  // create user
  const user = await User.create({
    name,
    email,
    password: hashed,
    role: role || "user",
  });

  // typed payload
  const payload = {
    id: user._id.toString(),
    role: user.role,
  };

  // token
  const token = signToken(payload);

  // response
  const res = NextResponse.json({
    success: true,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });

  res.headers.set("Set-Cookie", serializeTokenCookie(token));

  return res;
}
