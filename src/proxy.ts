import NextAuth from "next-auth";
import type { NextRequest } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

// Next.js 16 requires a function export named `proxy` or as default export.
const authMiddleware = auth as unknown as (
  request: NextRequest
) => Response | Promise<Response | undefined> | undefined;

export function proxy(request: NextRequest) {
  return authMiddleware(request);
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
