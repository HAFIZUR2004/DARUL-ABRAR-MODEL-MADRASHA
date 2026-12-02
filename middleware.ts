import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyTokenEdge } from "@/lib/auth-edge";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isStudentRoute = pathname.startsWith("/student");
  const isAdminRoute = pathname.startsWith("/admin");

  if (!isStudentRoute && !isAdminRoute) {
    return NextResponse.next();
  }

  const token = req.cookies.get("auth_token")?.value;

  if (!token) {
    console.log("❌ No token, redirect to login");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const payload = await verifyTokenEdge(token);

  if (!payload) {
    console.log("❌ Invalid token, redirect to login");
    return NextResponse.redirect(new URL("/login", req.url));
  }

  console.log("✅ Valid token, role:", payload.role);

  if (isAdminRoute && payload.role !== "admin") {
    return NextResponse.redirect(new URL("/student", req.url));
  }

  if (isStudentRoute && payload.role !== "student") {
    return NextResponse.redirect(new URL("/admin/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/admin/:path*"],
};