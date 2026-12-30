import { createHash } from "node:crypto";
import { redis } from "./redis";
import { articleFields, draftId, preparePublication, validateDraft } from "./writing";
import type { Draft, WritingAction, WritingEntry } from "./writing";
import type { PostMeta } from "./posts";
import { readingStats } from "./reading";

export const writingEnvironment = process.env.VERCEL === "1"
  ? process.env.VERCEL_ENV || "preview" : "development";

const prefix = "blog:writing:v1:" + writingEnvironment + ":";
const entries = prefix + "entries";
const drafts = prefix + "drafts";
const articles = prefix + "articles";
const moments = prefix + "moments";
const index = prefix + "index";

function database() {
  if (!redis) throw new Error("Missing Redis configuration");
  return redis;
}

// Only these public hashes are used on reader pages.
async function publicValues<T>(key: string): Promise<T[]> {
  if (!redis) return [];
  try {
    return Object.values(await redis.hgetall<Record<string, T>>(key) ?? {});
  } catch {
    console.error("无法读取在线内容", key);
    return [];
  }
}

export const publishedIndex = () => publicValues<PostMeta>(index);
export const publishedArticles = () => publicValues<Draft>(articles);
export const publishedMoments = () => publicValues<Draft>(moments);

export async function publishedArticle(id: string) {
  if (!redis || !draftId.test(id)) return null;
  return redis.hget<Draft>(articles, id);
}

export function postMetadata(draft: Draft): PostMeta {
  return {
    ...articleFields(draft), ...readingStats(draft.content.trim()),
    projects: [], featured: false, pinned: false, preview: false,
  };
}

export async function listWriting() {
  const all = await database().hgetall<Record<string, WritingEntry>>(entries);
  return Object.values(all ?? {}).sort((a, b) => b.savedAt - a.savedAt);
}

export async function* writingSnapshot() {
  const db = database();
  const [catalog, privateCount, articleCount, momentCount] = await db.multi()
    .hgetall(entries).hlen(drafts).hlen(articles).hlen(moments)
    .exec<[Record<string, WritingEntry> | null, number, number, number]>();
  const items = Object.values(catalog ?? {}).sort((a, b) => a.id.localeCompare(b.id));
  if (items.filter(item => item.hasDraft).length !== privateCount ||
      items.filter(item => item.href).length !== articleCount + momentCount) {
    throw new Error("Incomplete writing catalog");
  }

  // Bound each Redis response even when a post and its draft are both 512 KiB.
  // Check the original revisions inside the same transaction as the texts.
  for (let start = 0; start < items.length; start += 3) {
    const batch = items.slice(start, start + 3);
    const request = db.multi();
    for (const { id } of batch) {
      request.hget(entries, id).hget(drafts, id).hget(articles, id).hget(moments, id);
    }
    const rows = await request.exec<(WritingEntry | Draft | null)[]>();
    for (const [i, entry] of batch.entries()) {
      const [current, draft, article, moment] = rows.slice(i * 4, i * 4 + 4) as
        [WritingEntry | null, Draft | null, Draft | null, Draft | null];
      const published = article ?? moment;
      if (!current || current.revision !== entry.revision || current.id !== entry.id ||
          (article && moment) || (!published && !draft) ||
          Boolean(published) !== Boolean(entry.href) || Boolean(draft) !== entry.hasDraft) {
        throw new Error("Writing changed during export");
      }
      for (const copy of [published, draft]) {
        if (!copy) continue;
        validateDraft(copy);
        if (copy.id !== entry.id) throw new Error("Invalid writing ID");
      }
      yield { entry, published, draft };
    }
  }
}

export async function openWriting(id: string) {
  // Fetch the revision and its matching editable text in the same snapshot.
  const [entry, privateCopy, article, moment] = await database().multi()
    .hget(entries, id).hget(drafts, id).hget(articles, id).hget(moments, id)
    .exec<[WritingEntry | null, Draft | null, Draft | null, Draft | null]>();
  const draft = privateCopy ?? article ?? moment;
  return entry && draft ? { entry, draft } : null;
}

export function parseChange(body: { action: WritingAction; id: string; revision: string; draft?: Draft }) {
  if (!body || typeof body.id !== "string" || !draftId.test(body.id) ||
      typeof body.revision !== "string" || !/^(?:[a-f0-9]{64})?$/.test(body.revision) ||
      !["draft", "publish", "withdraw", "delete"].includes(body.action)) {
    throw new Error("请求无效，请刷新写作页。");
  }
  const { id, action, revision } = body;
  if (action === "delete" || action === "withdraw") {
    if (!revision) throw new Error("请选择云端内容。");
    return { id, action, revision };
  }
  const draft = body.draft;
  if (!draft || draft.id !== id) throw new Error("草稿编号不一致。");
  validateDraft(draft);
  const { title, summary, category, content, date, tags, topic, module } = draft;
  const href = action === "publish" ? preparePublication(draft).href : "";
  return {
    id, action, revision, href,
    draft: { id, title, summary, category, content, date, tags, topic, module },
  };
}

// One atomic transition keeps the public index and text in sync. Saving a
// private revision never changes the public copy. A retry returns its receipt.
const changeScript = `
local entries, drafts, articles, moments, idx = unpack(KEYS)
local id, action, revision, nextRevision, info, text, meta = unpack(ARGV)
local previous = redis.call("HGET", entries, id)
local old = previous and cjson.decode(previous) or {revision="", href=""}
if old.revision == nextRevision then return previous end
if not previous and action == "delete" then return "deleted" end
if old.revision ~= revision then return "conflict" end

if action == "delete" then
  for _, key in ipairs(KEYS) do redis.call("HDEL", key, id) end
  return "deleted"
end

local entry = cjson.decode(info)
if action == "withdraw" then
  if old.href == "" then return "conflict" end
  if not old.hasDraft then
    local copy = redis.call("HGET", articles, id) or redis.call("HGET", moments, id)
    if not copy then return "conflict" end
    redis.call("HSET", drafts, id, copy)
  end
  entry.label = old.label
  entry.category = old.category
  redis.call("HDEL", articles, id)
  redis.call("HDEL", moments, id)
  redis.call("HDEL", idx, id)
elseif action == "draft" then
  entry.href = old.href
  redis.call("HSET", drafts, id, text)
else
  if meta == "" then
    redis.call("HSET", moments, id, text)
    redis.call("HDEL", articles, id)
    redis.call("HDEL", idx, id)
  else
    redis.call("HSET", articles, id, text)
    redis.call("HSET", idx, id, meta)
    redis.call("HDEL", moments, id)
  end
  redis.call("HDEL", drafts, id)
end
local result = cjson.encode(entry)
redis.call("HSET", entries, id, result)
return result
`;

export async function changeWriting(change: ReturnType<typeof parseChange>) {
  const { id, action, revision, draft, href } = change;
  const nextRevision = createHash("sha256").update(JSON.stringify(change)).digest("hex");
  const entry = {
    id, revision: nextRevision, savedAt: Date.now(), href: href ?? "",
    category: draft?.category, hasDraft: action !== "publish",
    label: (draft?.category !== "片刻" && draft?.title.trim()) ||
      Array.from(draft?.content.trim().slice(0, 80) ?? "").slice(0, 40).join("") || "无标题草稿",
  };
  const meta = action === "publish" && draft && draft.category !== "片刻" ? postMetadata(draft) : "";
  const keys = [entries, drafts, articles, moments, index];
  const args = [id, action, revision, nextRevision, entry, draft ?? "", meta];
  return database().eval<typeof args, WritingEntry | "deleted" | "conflict">(changeScript, keys, args);
}
