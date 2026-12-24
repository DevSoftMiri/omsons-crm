import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIES = ["omsons_access_token", "omsons_refresh_token"];

// The cookie body is a JWT. We cannot verify its signature here (the secret
// lives in the API), but we can read its expiry, which is all this middleware
// needs: a cookie holding an expired token must count as signed out. Treating
// any cookie as proof of a session used to trap the browser in a redirect loop
// between "/" and "/dashboard" once the token aged out, with no way to reach
// the login page short of clearing cookies by hand.
const isLive = (token?: string) => {
  if (!token) return false;
  const [, payload] = token.split(".");
  if (!payload) return false;
  try {
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };
    if (typeof decoded.exp !== "number") return true;
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

const dropSession = (response: NextResponse) => {
  for (const name of SESSION_COOKIES)
    response.cookies.set(name, "", { path: "/", maxAge: 0 });
  return response;
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("omsons_access_token")?.value;
  const refreshToken = request.cookies.get("omsons_refresh_token")?.value;
  // The access token may be expired while the refresh token still works, so a
  // live refresh token is enough to let the page load and renew it.
  const authenticated = isLive(accessToken) || isLive(refreshToken);
  const stale = !authenticated && Boolean(accessToken || refreshToken);

  if (pathname === "/") {
    // "signedout" is set by the app when it has just torn a dead session down.
    // Honour it even if cookie clearing has not landed yet, so the login page
    // is always reachable.
    if (authenticated && !request.nextUrl.searchParams.has("signedout"))
      return NextResponse.redirect(new URL("/dashboard", request.url));
    return stale ? dropSession(NextResponse.next()) : NextResponse.next();
  }

  if (!authenticated) {
    const login = new URL("/", request.url);
    if (stale) login.searchParams.set("signedout", "1");
    const response = NextResponse.redirect(login);
    return stale ? dropSession(response) : response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp)$).*)",
  ],
};
