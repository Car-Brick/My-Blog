import Link from "next/link";
import { Archive, List, X } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { getCatalog } from "@/lib/catalog";
import { searchCatalog } from "@/lib/search";
import PageShell from "@/components/PageShell";
import BlogAtmosphere from "@/components/atmosphere/BlogAtmosphere";
import BlogCardList from "./BlogCardList";

export const dynamic = "force-dynamic";

interface Filters {
  category?: string;
  tag?: string;
  tech?: string;
  view?: string;
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const params = await searchParams;
  const archive = params.view === "archive";
  const category = typeof params.category === "string" ? params.category : "";
  const tag = typeof params.tag === "string" ? params.tag : "";
  const tech = typeof params.tech === "string" ? params.tech : "";
  const all = getAllPosts();
  const categories = [...new Set(all.map((post) => post.category))];
  const posts = all.filter((post) =>
    (!category || post.category === category) && (!tag || post.tags.includes(tag))
  );
  const years = [...new Set(posts.map((post) => post.date.slice(0, 4)))];
  const matches = tech ? searchCatalog(getCatalog(), tech) : [];
  const view = archive ? { view: "archive" } : {};

  return (
    <BlogAtmosphere>
      <PageShell title="博客" titleEn="Blog" theme="blog">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="文章分类" className="flex flex-wrap items-center gap-2">
            {["", ...categories].map((name) => (
              <Link
                key={name}
                href={{ pathname: "/blog", query: name ? { ...view, category: name } : view }}
                aria-current={!tech && !tag && name === category ? "page" : undefined}
                className="filter-link"
              >
                {name || "全部"}
              </Link>
            ))}
          </nav>
          {tech || tag ? (
            <Link href="/blog" className="filter-link inline-flex items-center gap-2">
              {tech || "#" + tag} <X className="size-4" aria-hidden />
            </Link>
          ) : (
            <Link href={{ pathname: "/blog", query: { category, view: archive ? "list" : "archive" } }}
              className="flex items-center gap-2 text-sm text-secondary hover:text-accent">
              {archive ? <List size={16} aria-hidden /> : <Archive size={16} aria-hidden />}
              {archive ? "文章列表" : "年度归档"}
            </Link>
          )}
        </div>
        {tech ? (
          <div className="divide-y divide-white/10 border-y border-white/10">
            {matches.map((match) => (
              <Link key={match.href} href={match.href} className="group block py-5">
                <span className="text-xs text-accent">{match.section}</span>
                <h2 className="my-2 text-lg font-semibold group-hover:text-accent">{match.title}</h2>
                <p className="truncate text-sm text-secondary">{match.snippet}</p>
              </Link>
            ))}
            {!matches.length && <p className="py-6 text-muted">暂无相关内容</p>}
          </div>
        ) : !posts.length ? (
          <p className="text-muted">暂无匹配文章</p>
        ) : archive ? (
          years.map((year) => (
            <section key={year} className="mt-10">
              <h2 className="mb-4 font-mono text-2xl">{year || "日期待补"}</h2>
              {posts.filter((post) => post.date.slice(0, 4) === year).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="timeline-entry flex items-baseline gap-6 py-4 text-body hover:text-accent">
                  <time className="shrink-0 font-mono text-sm text-muted">{post.date.slice(5)}</time>
                  {post.title}
                </Link>
              ))}
            </section>
          ))
        ) : <BlogCardList posts={posts} />}
      </PageShell>
    </BlogAtmosphere>
  );
}
