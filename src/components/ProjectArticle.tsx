import { notFound } from "next/navigation";
import { getProjectArticle, getProjectGroup } from "@/lib/projects";
import Article from "./Article";
import { parseTags } from "@/lib/reading";

export default function ProjectArticle({ project, slug }: { project: string; slug?: string }) {
  const group = getProjectGroup(project);
  if (!group?.articles.length) notFound();
  const index = slug ? group.articles.findIndex((item) => item.slug === slug) : 0;
  if (index < 0) notFound();
  const data = getProjectArticle(project, group.articles[index].slug);
  if (!data) notFound();

  function link(position: number) {
    const item = group?.articles[position];
    if (!item) return;
    return {
      title: item.title,
      href: `/projects/${project}/${item.slug}`,
    };
  }

  return (
    <Article
      title={data.title}
      href={link(index)?.href}
      tags={parseTags(data.tags)}
      summary={data.summary}
      content={data.content}
      back={group.overview || group.articleCount > 1
        ? { title: `返回${group.title}总览`, href: `/projects/${project}` }
        : { title: "返回项目列表", href: "/projects" }}
      previous={link(index - 1)}
      next={link(index + 1)}
    />
  );
}
