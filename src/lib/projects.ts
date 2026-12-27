import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { cache } from "react";
import { parseTags } from "./reading";

const projectsDirectory = path.join(process.cwd(), "content/projects");

// ── Types ──────────────────────────────────────────────

export interface ProjectGroupMeta {
  slug: string;
  title: string;
  tags: string;
  summary: string;
  articleCount: number;
}

export interface ProjectArticleMeta {
  section?: string;
  slug: string;
  title: string;
  summary: string;
}

export interface ProjectGroup extends ProjectGroupMeta {
  articles: ProjectArticleMeta[];
}

export interface ProjectArticle extends ProjectArticleMeta {
  tags: string;
  content: string;
}

interface Frontmatter {
  section?: string;
  order?: number;
  title?: string;
  tags?: string | string[];
  summary?: string;
}

function formatTags(tags: Frontmatter["tags"]) {
  return parseTags(tags).join(" · ");
}

interface ArticleEntry {
  meta: Frontmatter;
  slug: string;
  filePath: string;
}

interface ProjectEntry {
  slug: string;
  title: string;
  tags: string;
  summary: string;
  articles: ArticleEntry[];
}

// ── Slug helper ───────────────────────────────────────

function segmentToSlug(segment: string): string {
  return segment
    .replace(/\.md$/, "")
    .replace(/[\u3000-\u303f\uff00-\uffef]/g, "-")
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function readEntry(filePath: string): ArticleEntry {
  const slug = segmentToSlug(path.basename(filePath));
  try {
    const { data } = matter(fs.readFileSync(filePath, "utf-8"));
    return { slug, filePath, meta: data as Frontmatter };
  } catch {
    return { slug, filePath, meta: {} };
  }
}

function articleOrder(entry: ArticleEntry) {
  return typeof entry.meta.order === "number" ? entry.meta.order : Number.MAX_SAFE_INTEGER;
}

// ── Internal: build project map ───────────────────────

const buildProjectMap = cache((): Map<string, ProjectEntry> => {
  const map = new Map<string, ProjectEntry>();
  if (!fs.existsSync(projectsDirectory)) return map;

  for (const entry of fs.readdirSync(projectsDirectory, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;

    if (entry.isDirectory()) {
      const projectSlug = segmentToSlug(entry.name);
      const articles: ArticleEntry[] = [];
      const dirPath = path.join(projectsDirectory, entry.name);

      for (const file of fs.readdirSync(dirPath)) {
        if (file.endsWith(".md")) articles.push(readEntry(path.join(dirPath, file)));
      }

      articles.sort((a, b) => articleOrder(a) - articleOrder(b));
      const title = entry.name;
      const tags = formatTags(articles[0]?.meta.tags);
      const summary = articles[0]?.meta.summary ?? "";
      map.set(projectSlug, { slug: projectSlug, title, tags, summary, articles });
    } else if (entry.name.endsWith(".md")) {
      const projectSlug = segmentToSlug(entry.name);
      const article = readEntry(path.join(projectsDirectory, entry.name));
      map.set(projectSlug, {
        slug: projectSlug,
        title: article.meta.title ?? projectSlug,
        tags: formatTags(article.meta.tags),
        summary: article.meta.summary ?? "",
        articles: [article],
      });
    }
  }

  return map;
});

function readArticleMeta({ slug, meta }: ArticleEntry): ProjectArticleMeta {
  return {
    slug,
    title: meta.title ?? slug,
    summary: meta.summary ?? "",
    section: meta.section,
  };
}

function projectSummary(project: ProjectEntry) {
  if (project.summary || project.articles.length < 2) return project.summary;
  return project.articles.slice(0, 2).map((item) => readArticleMeta(item).title).join(" · ");
}

// ── Public API ─────────────────────────────────────────

export function getProjectGroups(): ProjectGroupMeta[] {
  const map = buildProjectMap();
  return Array.from(map.values()).map((p) => ({
    slug: p.slug,
    title: p.title,
    tags: p.tags,
    summary: projectSummary(p),
    articleCount: p.articles.length,
  }));
}

export function getProjectGroup(slug: string): ProjectGroup | null {
  const map = buildProjectMap();
  const entry = map.get(slug);
  if (!entry) return null;

  const articles = entry.articles.map(readArticleMeta);

  return {
    slug: entry.slug,
    title: entry.title,
    tags: entry.tags,
    summary: entry.summary,
    articleCount: articles.length,
    articles,
  };
}

export function getProjectArticle(
  projectSlug: string,
  articleSlug: string,
): ProjectArticle | null {
  const map = buildProjectMap();
  const entry = map.get(projectSlug);
  if (!entry) return null;

  const article = entry.articles.find((a) => a.slug === articleSlug);
  if (!article) return null;

  try {
    const { content } = matter(fs.readFileSync(article.filePath, "utf-8"));
    return {
      ...readArticleMeta(article),
      tags: formatTags(article.meta.tags),
      content,
    };
  } catch {
    return null;
  }
}

export function getAllProjectArticleParams(): { project: string; article: string }[] {
  const map = buildProjectMap();
  const params: { project: string; article: string }[] = [];
  for (const [projectSlug, entry] of map) {
    for (const article of entry.articles) {
      params.push({ project: projectSlug, article: article.slug });
    }
  }
  return params;
}
