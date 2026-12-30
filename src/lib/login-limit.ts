import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { redis } from "./redis";

const limit = 5;
const windowSeconds = 15 * 60;

// The list contains at most five timestamps. Once full, its expiry is the
// lock deadline. Blocked requests, including correct passwords, cannot reset it.
const loginScript = `
local key = KEYS[1]
local action = ARGV[1]
local limit = tonumber(ARGV[2])
local window = tonumber(ARGV[3])
if redis.call("LLEN", key) >= limit then
  return math.max(1, math.ceil(redis.call("PTTL", key) / 1000))
end
if action == "status" then return 0 end
if action == "success" then
  redis.call("DEL", key)
  return 0
end

local clock = redis.call("TIME")
local now = tonumber(clock[1]) * 1000 + math.floor(tonumber(clock[2]) / 1000)
local cutoff = now - window * 1000
local first = redis.call("LINDEX", key, 0)
while first and tonumber(first) <= cutoff do
  redis.call("LPOP", key)
  first = redis.call("LINDEX", key, 0)
end
local count = redis.call("RPUSH", key, now)
redis.call("EXPIRE", key, window)
if count >= limit then return window end
return 0
`;

export async function loginDelay(
  headers: Pick<Headers, "get">,
  action: "status" | "failure" | "success",
): Promise<number> {
  const secret = process.env.BLOG_WRITE_KEY;
  if (!redis || !secret) throw new Error("Login protection unavailable");

  // Only trust the client address supplied by the Vercel edge.
  let address = "local";
  if (process.env.VERCEL === "1") {
    const ip = headers.get("x-vercel-forwarded-for") ?? headers.get("x-forwarded-for");
    if (!ip || !isIP(ip)) throw new Error("Missing client address");
    address = ip;
  }
  const id = createHmac("sha256", secret).update("login-limit:" + address).digest("hex");
  const key = "blog:login:" + (process.env.VERCEL_ENV ?? "development") + ":" + id;
  const delay = await redis.eval(loginScript, [key], [action, limit, windowSeconds]);
  if (typeof delay !== "number" || !Number.isInteger(delay) || delay < 0) {
    throw new Error("Invalid login protection response");
  }
  return delay;
}
