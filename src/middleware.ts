import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Same secret as in session.ts
const secretKey = process.env.SESSION_SECRET || "default-secret-key-change-me";
const encodedKey = new TextEncoder().encode(secretKey);

export async function middleware(request: NextRequest) {
  // Prevent public access to admin routes
  if (request.nextUrl.pathname.startsWith("/admin")) {
      // Allow access to admin login page
      if (request.nextUrl.pathname === "/admin/login") {
           return NextResponse.redirect(new URL("/login", request.url));
      }

      const session = request.cookies.get("session")?.value;
      
      if (!session) {
          return NextResponse.redirect(new URL("/login", request.url));
      }

      try {
          // Verify session is valid 
          await jwtVerify(session, encodedKey, {
             algorithms: ["HS256"],
          });
          return NextResponse.next();
      } catch (error) {
          // Invalid session
          return NextResponse.redirect(new URL("/login", request.url));
      }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
