import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getCatalogDocuments } from "./catalog";
import { getProjectGroups } from "./projects";
import { getAllPosts } from "./posts";
import { readingStats } from "./reading";

interface HomeSettings {
  featured?: string[];
  excludeModulesFromWordCount?: string[];
  now?: { label: string; text: string; href?: string }[];
}

function readSettings(): HomeSettings {
  const file = path.join(process.cwd(), "content/home.md");
  if (!fs.existsSync(file)) return {};
  return matter.read(file).data;
}

export async function getHomeData() {
  const { featured = [], now = [], excludeModulesFromWordCount = [] } = readSettings();
  const projects = getProjectGroups().filter((project) => project.articleCount > 0);
  let wordCount = 0;
  const updates = getCatalogDocuments(await getAllPosts()).flatMap((document) => {
    const { source, title, href, section, tags, date = "", content = "", summary } = document;
    if (!source) return [];
    const { count, minutes } = document.stats ?? readingStats(content);
    if (!count) return [];
    if (!document.module || !excludeModulesFromWordCount.includes(document.module)) wordCount += count;
    const topic = source === "项目专栏" ? section : tags[0];
    return [{ source, title, href, topic, date, minutes, summary, featured: featured.includes(href) }];
  });

  updates.sort((a, b) => b.date.localeCompare(a.date));
  const picks = featured.flatMap((href) => updates.filter((item) => item.href === href));
  // Keep the newest entry from each other column visible alongside the editor's picks.
  const firstBySource = new Map<string, (typeof updates)[number]>();
  for (const item of [...picks, ...updates]) {
    if (!firstBySource.has(item.source)) firstBySource.set(item.source, item);
  }

  return {
    projects,
    now,
    updates: Array.from(new Set([...picks, ...firstBySource.values(), ...updates])),
    stats: {
      projects: projects.length,
      articles: updates.filter((entry) => entry.source === "项目专栏").length,
      interviews: updates.filter((entry) => entry.source === "面试复盘").length,
      wordCount,
    },
  };
}

export type HomeData = Awaited<ReturnType<typeof getHomeData>>;
