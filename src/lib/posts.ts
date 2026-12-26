import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { normalizeDate, parseTags, readingStats, type MarkdownDate } from "./reading";

const postsDirectory = path.join(process.cwd(), "content/blog");

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  summary: string;
  category: string;
  tags: string[];
  minutes: number;
}

export interface Post extends PostMeta {
  content: string;
}

interface Frontmatter {
  title?: string;
  date?: MarkdownDate;
  summary?: string;
  category?: string;
  tags?: string | string[];
}

function toUrlSlug(filename: string): string {
  const stem = filename.replace(/\.md$/, "");
  const legacy = stem
    .replace(/[\u3000-\u303f\uff00-\uffef]/g, "-")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "");
  return legacy || stem.trim().replace(/\s+/g, "-");
}

function buildSlugMap() {
  const map = new Map<string, string>();
  if (!fs.existsSync(postsDirectory)) return map;
  for (const filename of fs.readdirSync(postsDirectory)) {
    if (!filename.endsWith(".md")) continue;
    let slug = toUrlSlug(filename);
    if (map.has(slug)) slug = filename.slice(0, -3);
    map.set(slug, filename);
  }
  return map;
}

function readPost(slug: string, filename: string): Post {
  const raw = fs.readFileSync(path.join(postsDirectory, filename), "utf-8");
  const { data, content } = matter(raw);
  const fm = data as Frontmatter;
  return {
    slug,
    title: fm.title ?? slug,
    date: normalizeDate(fm.date),
    summary: fm.summary ?? "",
    category: fm.category?.trim() || "未分类",
    tags: parseTags(fm.tags),
    minutes: readingStats(content).minutes,
    content,
  };
}

export function getPostsWithContent(): Post[] {
  return Array.from(buildSlugMap(), ([slug, filename]) => readPost(slug, filename))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getAllPosts(): PostMeta[] {
  return getPostsWithContent().map((post) => ({
    title: post.title, date: post.date, slug: post.slug, summary: post.summary,
    tags: post.tags, category: post.category, minutes: post.minutes,
  }));
}

export function getPostBySlug(slug: string): Post | null {
  const filename = buildSlugMap().get(slug);
  if (!filename) return null;
  try {
    return readPost(slug, filename);
  } catch {
    return null;
  }
}
