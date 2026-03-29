import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

export default auth((request) => {
  const pathname = request.nextUrl.pathname;

  if (pathname === "/login" && request.auth?.user) {
    return NextResponse.redirect(new URL("/employees", request.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
