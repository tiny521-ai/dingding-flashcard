import { auth } from "@/auth";
import { NextResponse } from "next/server";

// Regex matching static file extensions that should bypass auth entirely.
// This replaces config.matcher (which Turbopack silently drops) so static
// PWA assets (manifest, sw, icons, fonts) skip the auth() wrapper overhead.
const STATIC_EXT = /\.(?:svg|png|jpg|jpeg|gif|ico|webp|avif|json|js|css|txt|html|xml|webmanifest|woff2?|ttf|eot|pdf|mp4|webm|map|wasm)$/;

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // Skip auth entirely for static files, Next.js internals, and health checks
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname === "/favicon.ico" ||
    pathname === "/api/ping" ||
    STATIC_EXT.test(pathname)
  ) {
    return NextResponse.next();
  }

  const session = req.auth;

  // Public routes
  if (
    pathname === "/" ||
    pathname.startsWith("/teacher/login") ||
    pathname.startsWith("/student/join") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/classes/validate-join")
  ) {
    return NextResponse.next();
  }

  // Protected: require login
  if (!session?.user) {
    const signInUrl = new URL("/teacher/login", req.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  const role = session.user.role;

  // Teacher routes
  if (pathname.startsWith("/teacher") || pathname.startsWith("/class/manage")) {
    if (role !== "teacher" && role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Student routes
  if (pathname.startsWith("/student") || pathname.startsWith("/study")) {
    if (role !== "student") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
});
