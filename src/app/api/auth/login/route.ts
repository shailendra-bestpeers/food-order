import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/auth";
import { serializeTokenCookie } from "@/lib/cookies";

export async function POST(req: Request) {
  await dbConnect();

  const { email, password } = await req.json();

  // find user
  const user = await User.findOne({ email });
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // compare password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // create typed JWT payload
  const payload = {
    id: user._id.toString(),
    role: user.role,
  };

  // create token
  const token = signToken(payload);

  // set cookie in response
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
