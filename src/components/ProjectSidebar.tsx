"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { ProjectArticleMeta } from "@/lib/projects";

interface Props {
  projectSlug: string;
  projectTitle: string;
  articles: ProjectArticleMeta[];
}

export default function ProjectSidebar({ projectSlug, projectTitle, articles }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const slug = pathname.split("/")[3];
  const current = slug ? decodeURIComponent(slug) : articles[0]?.slug;
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  const links = (
    <nav aria-label="项目文章" className="mt-3 space-y-1">
      {articles.map((article, index) => (
        <Fragment key={article.slug}>
          {article.section && article.section !== articles[index - 1]?.section && (
            <h3 className="mx-3 mt-5 border-t border-white/10 pt-4 text-xs font-medium tracking-wider text-body">
              {article.section}
            </h3>
          )}
          <Link
            href={index === 0 ? `/projects/${projectSlug}` : `/projects/${projectSlug}/${article.slug}`}
            aria-current={article.slug === current ? "page" : undefined}
            className="block rounded-lg px-3 py-2.5 text-sm leading-6 text-secondary transition-colors hover:bg-white/5 hover:text-white aria-[current=page]:bg-accent/10 aria-[current=page]:text-accent"
          >
            {article.title}
          </Link>
        </Fragment>
      ))}
    </nav>
  );

  return (
    <>
      <details key={pathname} className="rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm lg:hidden">
        <summary className="cursor-pointer">{projectTitle} · 项目文章</summary>
        {links}
      </details>
      <aside className={`sticky top-28 hidden max-h-[calc(100dvh-9rem)] shrink-0 self-start overflow-y-auto lg:block ${collapsed ? "w-10" : "w-56"}`}>
        <button
          type="button"
          aria-label={collapsed ? "展开项目文章" : "收起项目文章"}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
          className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-sm font-medium text-body hover:text-white"
        >
          {!collapsed && projectTitle}
          <Toggle className="size-4 shrink-0" aria-hidden />
        </button>
        {!collapsed && links}
      </aside>
    </>
  );
}
