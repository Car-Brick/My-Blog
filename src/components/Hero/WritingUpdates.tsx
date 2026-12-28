"use client";

import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Clock3, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { HomeData } from "@/lib/home";

const filters = [
  { name: "全部", href: "" },
  { name: "技术博客", href: "/blog" },
  { name: "生活随笔", href: "/blog?category=生活" },
  { name: "项目专栏", href: "/projects" },
  { name: "面试复盘", href: "/interview" },
] as const;
const pageSize = 5;

export default function WritingUpdates({ updates }: Pick<HomeData, "updates">) {
  const [filter, setFilter] = useState<(typeof filters)[number]>(filters[0]);
  const [page, setPage] = useState(0);
  const entries = filter.name === "全部" ? updates : updates.filter((item) => item.source === filter.name);
  const pages = Math.ceil(entries.length / pageSize);
  const visible = entries.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <section className="home-panel updates-panel" aria-labelledby="updates-title">
      <div className="updates-header">
        <h2 id="updates-title" className="flex items-center gap-2.5 font-semibold">
          <BookOpen className="size-[18px] text-accent" aria-hidden />最近更新
        </h2>
        <div className="update-filters" role="group" aria-label="按栏目筛选">
          {filters.filter((option) => option.name === "全部" || updates.some((item) => item.source === option.name)).map((option) => (
            <button key={option.name} type="button" aria-pressed={option.name === filter.name}
              onClick={() => { setFilter(option); setPage(0); }}>
              {option.name}
            </button>
          ))}
        </div>
      </div>
      <ul className="update-list divide-y divide-white/[0.07]">
        {visible.map((item) => (
          <li key={item.href}>
            <Link href={item.href} prefetch={false} className="group">
              <div className="min-w-0">
                <h3 className="text-[15px] font-medium leading-6 text-slate-100 transition-colors group-hover:text-accent sm:text-base">
                  {item.title}
                </h3>
                <div className="update-meta">
                  <span data-source={item.source}>{item.source}</span>
                  {item.topic && item.topic !== "未分类" && <span>{item.topic}</span>}
                  <span className="inline-flex items-center gap-1.5"><Clock3 size={12} aria-hidden />{item.minutes} 分钟</span>
                </div>
                {visible.length <= 3 && item.summary && <p className="line-clamp-2">{item.summary}</p>}
              </div>
              {item.date ? (
                <time className="shrink-0 font-mono text-xs text-muted" dateTime={item.date}>{item.date}</time>
              ) : item.featured && (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[#e3bf85]">
                  <Star size={13} aria-hidden />精选
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {entries.length === 0 && <p className="py-8 text-sm text-secondary">该栏目暂无文章</p>}
      <div className="update-pages">
        <span role="status">
          <span className="sr-only">{filter.name}，</span>共 {entries.length} 篇
          {pages > 1 && <span className="sr-only">，第 {page + 1} 页，共 {pages} 页</span>}
        </span>
        {filter.href && pages <= 1 && (
          <Link href={filter.href} className="flex items-center gap-1 py-2 hover:text-accent">
            浏览{filter.name}<ArrowUpRight size={14} aria-hidden />
          </Link>
        )}
        {pages > 1 && (
          <div className="flex items-center gap-2 tabular-nums">
            <button aria-label="上一页" type="button" disabled={!page} onClick={() => setPage(page - 1)}>
              <ChevronLeft size={17} aria-hidden />
            </button>
            {page + 1} / {pages}
            <button aria-label="下一页" type="button" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>
              <ChevronRight size={17} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
