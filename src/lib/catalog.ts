import { cache } from "react";
import { getPostsWithContent } from "./posts";
import { getAllInterviews, getInterviewBySlug } from "./interviews";
import { getProjectArticle, getProjectGroup, getProjectGroups } from "./projects";
import { getAbout } from "./about";
import { parseTags } from "./reading";

export interface CatalogEntry {
  href: string;
  section: string;
  title: string;
  tags: string[];
  text: string;
}

interface CatalogDocument extends Omit<CatalogEntry, "text"> {
  content: string;
  summary?: string;
  module?: string;
  source?: "技术博客" | "生活随笔" | "项目专栏" | "面试复盘";
  date?: string;
}

export const getCatalogDocuments = cache(() => {
  const entries: CatalogDocument[] = getPostsWithContent().filter((post) => !post.preview).map((post) => ({
    href: `/blog/${post.slug}`,
    title: post.title,
    section: "博客",
    module: post.module,
    tags: [...new Set([post.topic, post.module, post.category, ...post.tags].filter(Boolean))],
    source: post.category === "生活" ? "生活随笔" : "技术博客",
    date: post.updated || post.date,
    summary: post.summary,
    content: post.content,
  }));

  for (const group of getProjectGroups()) {
    const project = getProjectGroup(group.slug);
    const base = `/projects/${group.slug}`;
    if (project?.overview) {
      entries.push({
        href: base,
        title: group.title,
        section: "项目总览",
        tags: parseTags(group.tags),
        content: [
          group.summary,
          project.overview.introduction,
          project.overview.role,
          project.overview.contribution,
        ].join(" "),
      });
    }
    project?.articles.forEach(({ slug }) => {
      const article = getProjectArticle(group.slug, slug);
      if (!article) return;
      entries.push({
        href: `${base}/${slug}`,
        title: article.title,
        section: group.title,
        tags: parseTags(article.tags),
        source: "项目专栏",
        date: article.date,
        summary: article.summary,
        content: article.content,
      });
    });
  }

  for (const entry of getAllInterviews()) {
    entries.push({
      href: `/interview/${entry.slug}`,
      title: [entry.company, entry.role].filter(Boolean).join(" · "),
      section: "面试经历",
      tags: [entry.outcome].filter(Boolean),
      source: "面试复盘",
      date: entry.date.split(" / ").sort().pop(),
      content: getInterviewBySlug(entry.slug)?.content ?? "",
    });
  }

  const about = getAbout();
  if (about) entries.push({ href: "/about", title: "关于车专", section: "关于", tags: [], content: about.content });
  return entries;
});

export const getCatalog = cache((): CatalogEntry[] =>
  getCatalogDocuments().map(({ href, title, section, tags, summary, content }) => ({
    href, title, section, tags,
    text: summary ? summary + " " + content : content,
  }))
);

export function relatedArticles(href: string, tags: string[]) {
  if (!tags.length) return [];
  return getCatalog()
    .filter((item) => item.href !== href)
    .map((item) => ({
      href: item.href,
      title: item.title,
      section: item.section,
      matches: tags.filter((tag) => item.tags.includes(tag)).length,
    }))
    .filter((item) => item.matches > 0)
    .sort((a, b) => b.matches - a.matches)
    .slice(0, 3);
}
