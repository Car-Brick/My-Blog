import { createHash, randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  incrementSiteViews,
  updateSiteLike,
} from "@/lib/site-stats";

export const dynamic = "force-dynamic";

const VISITOR_COOKIE = "blog_visitor";
const VISITOR_MAX_AGE = 60 * 60 * 24 * 365;

function hashVisitorId(visitorId: string) {
  return createHash("sha256").update(visitorId).digest("hex");
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    let visitorId = cookieStore.get(VISITOR_COOKIE)?.value;
    const isNewVisitor = !visitorId;
    visitorId ??= randomUUID();

    const stats = await incrementSiteViews(hashVisitorId(visitorId));
    const response = NextResponse.json(stats, {
      headers: { "Cache-Control": "no-store" },
    });

    if (isNewVisitor) {
      response.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: VISITOR_MAX_AGE,
        path: "/",
      });
    }

    return response;
  } catch (error) {
    console.error("Failed to update site views:", error);
    return NextResponse.json({ views: 0, likes: 0 }, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { liked?: unknown };

    if (typeof body.liked !== "boolean") {
      return NextResponse.json(
        { error: "A boolean liked value is required." },
        { status: 400 },
      );
    }

    const stats = await updateSiteLike(body.liked);
    return NextResponse.json(stats, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Failed to update site likes:", error);
    return NextResponse.json(
      { error: "Unable to update likes right now." },
      { status: 503 },
    );
  }
}
