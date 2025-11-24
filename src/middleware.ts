import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";


export function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // ALL protected routes
  const userProtected = [
    "/cart",
    "/checkout",
    "/orders",
    "/order-success",
  ];

  const ownerProtected = ["/owner"];
  const adminProtected = ["/admin"];

  const token = req.cookies.get("token")?.value;
  const user = token ? verifyToken(token) : null;

  // ========== USER PROTECTION ==========
  if (userProtected.some((route) => pathname.startsWith(route))) {
    if (!user) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // ========== OWNER PROTECTION ==========
  if (ownerProtected.some((route) => pathname.startsWith(route))) {
    if (!user || user.role !== "owner") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // ========== ADMIN PROTECTION (optional) ==========
  if (adminProtected.some((route) => pathname.startsWith(route))) {
    if (!user || user.role !== "admin") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

// Middleware matchers
export const config = {
  matcher: [
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/order-success/:path*",
    "/owner/:path*",
    "/admin/:path*",
    "/super-admin/:path*"
  ],
};
