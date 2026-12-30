import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = url && token ? new Redis({
  url, token, cache: "no-store", retry: false,
  signal: () => AbortSignal.timeout(8000),
}) : null;
