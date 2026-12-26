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

export const getCatalog = cache(() => {
  const entries: CatalogEntry[] = getPostsWithContent().map((post) => ({
    href: `/blog/${post.slug}`,
    title: post.title,
    section: "博客",
    tags: [post.category, ...post.tags],
    text: post.summary + " " + post.content,
  }));

  for (const group of getProjectGroups()) {
    const project = getProjectGroup(group.slug);
    project?.articles.forEach(({ slug }, index) => {
      const article = getProjectArticle(group.slug, slug);
      if (!article) return;
      const base = `/projects/${group.slug}`;
      entries.push({
        href: index === 0 ? base : `${base}/${slug}`,
        title: article.title,
        section: group.title,
        tags: parseTags(article.tags),
        text: article.summary + " " + article.content,
      });
    });
  }

  for (const entry of getAllInterviews()) {
    entries.push({
      href: `/interview/${entry.slug}`,
      title: [entry.company, entry.role].filter(Boolean).join(" · "),
      section: "面试经历",
      tags: [entry.outcome].filter(Boolean),
      text: getInterviewBySlug(entry.slug)?.content ?? "",
    });
  }

  const about = getAbout();
  if (about) entries.push({ href: "/about", title: "关于车专", section: "关于", tags: [], text: about.content });
  return entries;
});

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
