import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { cache } from "react";
import { normalizeDate, parseTags, readingStats } from "./reading";
import { postMetadata, publishedArticle, publishedArticles, publishedIndex, publishedMoments } from "./publishing";
import type { Draft } from "./writing";

const contentRoot = path.join(process.cwd(), "content");

function markdownFiles(folder: string): string[] {
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith(".") || entry.name.startsWith("_")) return [];
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) return markdownFiles(file);
    return entry.isFile() && entry.name.endsWith(".md") ? [file] : [];
  });
}

function readPublished(file: string) {
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  if (data.draft || !content.trim()) return;
  if (data.preview && process.env.NODE_ENV !== "development") return;
  return { data, content: content.trim() };
}

function slugify(name: string) {
  return name.trim().replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-|-$/g, "");
}

function legacySlug(stem: string) {
  return stem.replace(/[\u3000-\u303f\uff00-\uffef]/g, "-")
    .replace(/[^a-zA-Z0-9\s-]/g, "").trim().replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "") || stem.trim().replace(/\s+/g, "-");
}

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  updated?: string;
  summary: string;
  category: "技术" | "生活";
  module: string;
  topic: string;
  tags: string[];
  minutes: number;
  count: number;
  order?: number;
  cover?: string;
  featured: boolean;
  pinned: boolean;
  preview: boolean;
  projects: string[];
}

export interface Post extends PostMeta {
  content: string;
  unlisted: boolean;
}

export interface BlogModule {
  name: string;
  title: string;
  summary: string;
  cover?: string;
  introduction: string;
}

const blogRoot = path.join(contentRoot, "blog");
const library = cache(() => {
  const posts = new Map<string, Post>();
  const modules = new Map<string, BlogModule>();
  // Reserve existing flat URLs before deriving names for nested files.
  const files = markdownFiles(blogRoot).sort((a, b) =>
    Number(path.dirname(a) !== blogRoot) - Number(path.dirname(b) !== blogRoot)
  );
  for (const file of files) {
    const document = readPublished(file);
    if (!document) continue;
    const { data, content } = document;
    const stem = path.basename(file, ".md");
    const folders = path.relative(blogRoot, file).split(path.sep).slice(0, -1);
    const category = (folders[0] || data.category) === "生活" ? "生活" : "技术";
    const legacyCategory = ["技术", "生活"].includes(data.category) ? "" : data.category;
    const moduleName = category === "技术" ? data.module || folders[1] || legacyCategory || "技术随笔" : "";
    const topic = data.topic || folders[category === "技术" ? 2 : 1]?.replace(/^\d+[-、]/, "") || moduleName || "随笔小记";
    let slug = data.slug ? slugify(data.slug) : folders.length ? slugify(stem) : legacySlug(stem);
    if (!data.slug && posts.has(slug)) slug = folders.length ? slugify([...folders, stem].join("-")) : stem;
    if (!slug || slug === "moments" || posts.has(slug)) {
      throw new Error(`请在 ${file} 中设置独立的 slug，当前地址为 /blog/${slug}`);
    }

    const post: Post = {
      slug, category, topic, content, module: moduleName,
      title: data.title || stem,
      summary: data.summary || "",
      date: normalizeDate(data.date),
      updated: normalizeDate(data.updated),
      tags: parseTags(data.tags),
      cover: data.cover,
      order: typeof data.order === "number" ? data.order : undefined,
      featured: data.featured === true,
      pinned: data.pinned === true,
      preview: data.preview === true,
      unlisted: data.unlisted === true,
      projects: parseTags(data.projects),
      ...readingStats(content),
    };
    posts.set(slug, post);
    if (post.unlisted || !moduleName || modules.has(moduleName)) continue;
    const overview = path.join(blogRoot, "技术", folders[1] || moduleName, "_overview.md");
    const info = fs.existsSync(overview) ? matter(fs.readFileSync(overview, "utf8")) : undefined;
    modules.set(moduleName, {
      name: moduleName,
      title: info?.data.title || moduleName,
      summary: info?.data.summary || "",
      cover: info?.data.cover,
      introduction: info?.content.trim() || "",
    });
  }
  return { posts, modules };
});

export const getBlogModules = cache(async () => {
  const modules = new Map(library().modules);
  for (const { module: name } of await getAllPosts()) {
    if (name && !modules.has(name)) modules.set(name, { name, title: name, summary: "", introduction: "" });
  }
  return Array.from(modules.values());
});

function byDate(a: PostMeta, b: PostMeta) {
  return (b.updated || b.date).localeCompare(a.updated || a.date);
}

export function getFilePosts() {
  return Array.from(library().posts.values()).filter((post) => !post.unlisted).sort(byDate);
}

function asPost(draft: Draft): Post {
  return { ...postMetadata(draft), content: draft.content.trim(), unlisted: false };
}

export const getPostsWithContent = cache(async () => {
  const online = await publishedArticles();
  return [...online.map(asPost), ...getFilePosts()].sort(byDate);
});

export const getAllPosts = cache(async (): Promise<PostMeta[]> => {
  return [...await publishedIndex(), ...getFilePosts()].sort(byDate);
});

export const getPostBySlug = cache(async (slug: string) => {
  const file = library().posts.get(slug);
  if (file || !slug.startsWith("note-")) return file ?? null;
  const draft = await publishedArticle(slug.slice(5));
  return draft ? asPost(draft) : null;
});

export function readingOrder(posts: PostMeta[]) {
  return [...posts].sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity)
    || a.slug.localeCompare(b.slug, "zh-CN", { numeric: true }));
}

export function moduleHref(name: string) {
  return "/blog?category=技术&module=" + encodeURIComponent(name);
}

export const getMoments = cache(async () => {
  const items = markdownFiles(path.join(contentRoot, "moments")).flatMap((file) => {
    const document = readPublished(file);
    if (!document) return [];
    const { data, content } = document;
    const raw = data.date instanceof Date ? data.date.toISOString() : String(data.date || "");
    const date = raw.replace("T", " ").slice(0, 16);
    if (!/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2})?$/.test(date)) {
      throw new Error(`${file} 需要日期 YYYY-MM-DD 或 YYYY-MM-DD HH:mm`);
    }
    return [{
      id: slugify(path.relative(contentRoot, file).slice(0, -3)),
      date, content, tags: parseTags(data.tags), preview: data.preview === true,
    }];
  });
  for (const draft of await publishedMoments()) {
    items.unshift({
      id: "note-" + draft.id, date: draft.date.replace("T", " "),
      content: draft.content.trim(), tags: parseTags(draft.tags), preview: false,
    });
  }
  return items.sort((a, b) => b.date.localeCompare(a.date));
});

export type Moment = Awaited<ReturnType<typeof getMoments>>[number];
