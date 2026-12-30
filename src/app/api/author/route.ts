import { NextRequest, NextResponse } from "next/server";
import {
  authorCookie, createAuthorSession, hasAuthorSession, sameOrigin, secureSession, sessionSeconds,
} from "@/lib/author";

export function GET(request: NextRequest) {
  const active = hasAuthorSession(request.cookies.get(authorCookie)?.value);
  return new Response(null, { status: active ? 204 : 401, headers: { "Cache-Control": "no-store" } });
}

function redirect(location: string) {
  return new NextResponse(null, {
    status: 303, headers: { Location: location, "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  const headers = request.headers;
  if (!sameOrigin(headers.get("origin"), headers.get("host")) ||
    headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return new Response(null, { status: 403 });
  }
  const form = await request.formData();
  const logout = form.get("action") === "logout";
  let token = "";
  if (!logout) {
    const key = form.get("key");
    const html = headers.get("accept")?.includes("text/html");
    let session;
    try {
      session = await createAuthorSession(typeof key === "string" ? key : "", headers);
    } catch {
      if (html) return redirect("/write?error=unavailable");
      return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    if (session.delay > 0) {
      if (html) return redirect("/write");
      return new Response(null, {
        status: 429, headers: { "Retry-After": String(session.delay), "Cache-Control": "no-store" },
      });
    }
    if (!session.token) return redirect("/write?error=login");
    token = session.token;
  }
  const response = redirect(logout ? "/blog" : "/write");
  response.cookies.set(authorCookie, token, {
    httpOnly: true, sameSite: "strict", secure: secureSession,
    path: "/", maxAge: logout ? 0 : sessionSeconds,
  });
  return response;
}
