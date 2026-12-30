import type { NextRequest } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { authorCookie, hasAuthorSession, sameOrigin } from "@/lib/author";
import { writingArchive } from "@/lib/backup";
import { writingEnvironment } from "@/lib/publishing";

export const maxDuration = 60;
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const issuer = "https://token.actions.githubusercontent.com";
const keys = createRemoteJWKSet(new URL(issuer + "/.well-known/jwks"));
const repository = "Car-Brick/My-Blog-Backup";
const branch = "refs/heads/main";
const endpoint = "https://www.codeche.top/api/backup";

async function isBackupJob(request: NextRequest) {
  const auth = request.headers.get("authorization");
  if (writingEnvironment !== "production" || request.headers.get("host") !== "www.codeche.top" ||
      !auth?.startsWith("Bearer ")) return false;
  try {
    const { payload } = await jwtVerify(auth.slice(7), keys, {
      issuer, audience: endpoint, algorithms: ["RS256"], maxTokenAge: "5m", requiredClaims: ["exp"],
    });
    // Pin both IDs so renaming, transferring or recreating the repository
    // cannot give another account access to private drafts.
    return payload.repository_id === "1517592804" && payload.repository_owner_id === "230075659" &&
      payload.repository === repository && payload.repository_visibility === "private" &&
      payload.ref === branch && payload.workflow_ref === repository + "/.github/workflows/backup.yml@" + branch &&
      (payload.event_name === "schedule" || payload.event_name === "workflow_dispatch");
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (request.headers.has("authorization")) {
    if (!await isBackupJob(request)) return new Response(null, { status: 403, headers });
  } else {
    if (!hasAuthorSession(request.cookies.get(authorCookie)?.value)) {
      return new Response(null, { status: 401, headers });
    }
    if (!sameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
      return new Response(null, { status: 403, headers });
    }
  }
  try {
    const archive = await writingArchive(request.signal);
    return new Response(archive.stream(), {
      headers: {
        ...headers,
        "Content-Type": archive.type,
        "Content-Disposition": 'attachment; filename="blog-backup.zip"',
      },
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
