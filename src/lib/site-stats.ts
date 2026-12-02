import { redis } from "./redis";

export const SITE_STATS_KEY = "site:home";

export type SiteStats = {
  views: number;
  likes: number;
};

export async function getSiteStats(): Promise<SiteStats> {
  if (!redis) {
    return { views: 0, likes: 0 };
  }

  const [views, likes] = await redis.mget<(number | null)[]>(
    `${SITE_STATS_KEY}:views`,
    `${SITE_STATS_KEY}:likes`,
  );

  return { views: views ?? 0, likes: likes ?? 0 };
}

export async function incrementSiteViews(visitorId: string) {
  if (!redis) {
    return getSiteStats();
  }

  const isNewVisitor = await redis.set(
    `${SITE_STATS_KEY}:visitor:${visitorId}`,
    1,
    { nx: true, ex: 60 * 60 * 24 },
  );

  if (isNewVisitor) {
    await redis.incr(`${SITE_STATS_KEY}:views`);
  }

  return getSiteStats();
}

export async function updateSiteLike(liked: boolean) {
  if (!redis) {
    throw new Error("Site statistics storage is not configured.");
  }

  if (liked) {
    await redis.incr(`${SITE_STATS_KEY}:likes`);
  } else {
    await redis.eval(
      `local value = tonumber(redis.call('GET', KEYS[1]) or '0')
if value > 0 then
  return redis.call('DECR', KEYS[1])
end
return value`,
      [`${SITE_STATS_KEY}:likes`],
      [],
    );
  }

  return getSiteStats();
}
