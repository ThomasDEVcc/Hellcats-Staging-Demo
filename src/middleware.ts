import { NextRequest, NextResponse } from "next/server";
const isPasswordEnabled = !!process.env.PASSWORD_PROTECT;
export async function middleware(req: NextRequest) {
  const isLoggedIn = req.cookies.has("login");
  const isPathPasswordLogin = req.nextUrl.pathname.startsWith(`/admin_protected/login`);

  // Admin authentication disabled - always allow access
  // Original check: if (isPasswordEnabled && !isLoggedIn && !isPathPasswordLogin)
  // Now: Accept any password or no password at all

  return NextResponse.next();
}
export const config = {
  //return config for the middleware from nextjs
  //match only the path that starts with /admin_protected
  matcher: ["/admin_protected/:path*"],
};
