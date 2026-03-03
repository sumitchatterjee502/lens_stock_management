import { NextRequest, NextResponse } from "next/server";

// Use require to bypass TypeScript import checking for getToken
const { getToken } = require("next-auth/jwt") as { getToken: (options: { req: NextRequest; secret?: string }) => Promise<any> };

const PROTECTED_PATHS = [
  "/dashboard",
  "/admin-managements",
  "/categories",
  "/products",
  "/orders",
  "/analytics",
  "/payments",
  "/reports",
];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PATHS.some((path) => pathname.startsWith(path));

  if (isProtected) {
    const token = await (getToken as any)({
      req: request,
      secret: process.env.NEXTAUTH_SECRET
    });
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin-managements/:path*",
    "/categories/:path*",
    "/products/:path*",
    "/orders/:path*",
    "/analytics/:path*",
    "/payments/:path*",
    "/reports/:path*",
  ],
};
