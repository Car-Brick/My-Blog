import Link from "next/link";
import { cookies } from "next/headers";
import { authorCookie, hasAuthorSession } from "@/lib/author";
import { Archive as ArchiveIcon, ArrowLeft, List, PenLine, X } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { getAllPosts, getBlogModules, getMoments, readingOrder } from "@/lib/posts";
import { getCatalog } from "@/lib/catalog";
import { searchCatalog } from "@/lib/search";
import BlogAtmosphere from "@/components/atmosphere/BlogAtmosphere";
import BlogCardList, { Archive, LifeCover, ModuleCover, ModuleIndex } from "./BlogCardList";
import { MomentPreview } from "./Moments";
import "./journal.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "博客 — Blog" };

interface Filters {
  category?: string;
  module?: string;
  topic?: string;
  tag?: string;
  tech?: string;
  view?: string;
}

async function CrossSiteResults({ query }: { query: string }) {
  const matches = searchCatalog(await getCatalog(), query);
  return (
    <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
      {matches.map((match) => (
        <Link key={match.href} href={match.href} className="group block py-5">
          <span className="text-xs text-accent">{match.section}</span>
          <h2 className="my-2 text-lg font-semibold group-hover:text-accent">{match.title}</h2>
          <p className="truncate text-sm text-secondary">{match.snippet}</p>
        </Link>
      ))}
      {!matches.length && <p className="py-6 text-muted">暂无相关内容</p>}
    </div>
  );
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const params = await searchParams;
  const signedIn = hasAuthorSession((await cookies()).get(authorCookie)?.value);
  const archive = params.view === "archive";
  const category = typeof params.category === "string" ? params.category : "";
  const tech = typeof params.tech === "string" ? params.tech : "";
  const tag = typeof params.tag === "string" ? params.tag : "";
  const topic = typeof params.topic === "string" ? params.topic : "";
  const life = category === "生活";
  const [modules, all, moments] = await Promise.all([getBlogModules(), getAllPosts(), getMoments()]);
  const active = modules.find((item) => item.name === params.module);
  const scoped = all.filter((post) =>
    (!category || [post.category, post.topic, post.module].includes(category)) &&
    (!params.module || post.module === params.module) &&
    (!tag || post.tags.includes(tag))
  );
  const posts = scoped.filter((post) => !topic || post.topic === topic);
  const topics = [...new Set((active ? readingOrder(scoped) : scoped).map((post) => post.topic))];
  const showCovers = !archive && !tag && !topic && !params.module && ["", "技术", "生活"].includes(category);
  const picks = posts.filter((post) => post.featured).slice(0, 3);
  const latest = posts.filter((post) => !picks.includes(post))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  const base = { category: category || undefined, module: active?.name, tag: tag || undefined };
  const view = archive ? "archive" : undefined;

  return (
    <BlogAtmosphere>
      <main className="journal page-main site-width" data-life={life}>
        <header className="journal-header">
          <div className="flex w-full items-center justify-between gap-5 sm:w-auto">
            <h1>博客 <span>/ Blog</span><span aria-hidden className="title-seal">记</span></h1>
            {signedIn && (
              <Link href="/write" prefetch={false} className="inline-flex items-center gap-2 py-2 text-sm text-secondary hover:text-accent">
                <PenLine size={16} aria-hidden />写作
              </Link>
            )}
          </div>
          <nav aria-label="博客栏目">
            {["", "技术", "生活"].map((name) => (
              <Link key={name} href={{ pathname: "/blog", query: { category: name || undefined, view } }}
                aria-current={name === category && !tech ? "page" : undefined}>{name || "全部"}</Link>
            ))}
            <Link href={{ pathname: "/blog", query: { ...base, topic: topic || undefined, view: archive ? undefined : "archive" } }}>
              {archive ? <><List size={16} aria-hidden />列表</> : <><ArchiveIcon size={16} aria-hidden />归档</>}
            </Link>
          </nav>
        </header>
        {(tag || tech) && (
          <Link href="/blog" className="filter-link inline-flex items-center gap-2">
            {tech || "#" + tag} <X className="size-4" aria-hidden />
          </Link>
        )}
        {tech ? <CrossSiteResults query={tech} /> : (
          <>
            {showCovers && (
              <div className="journal-covers">
                {!life && !modules.length && (
                  <section className="journal-cover module-cover">
                    <h2>技术</h2>
                    <p>还没有发布技术文章</p>
                  </section>
                )}
                {!life && modules.map((item) => (
                  <ModuleCover key={item.name} item={item} posts={all.filter((post) => post.module === item.name)} />
                ))}
                {(life || !category) && <LifeCover showMoments={life || moments.length > 0 || !all.length} />}
              </div>
            )}
            {active && (
              <header className="journal-intro">
                <Link href="/blog?category=技术"><ArrowLeft size={15} aria-hidden />技术专栏</Link>
                <h2>{active.title}</h2>
                <ReactMarkdown>{active.introduction || active.summary}</ReactMarkdown>
              </header>
            )}
            {(life || active || archive) && topics.length > 0 && (
              <nav className="journal-filters" aria-label="文章专题">
                <Link href={{ pathname: "/blog", query: { ...base, view } }} aria-current={!topic ? "page" : undefined}>全部专题</Link>
                {topics.map((name) => (
                  <Link key={name} href={{ pathname: "/blog", query: { ...base, view, topic: name } }}
                    aria-current={topic === name ? "page" : undefined}>{name}</Link>
                ))}
              </nav>
            )}
            {archive ? <Archive posts={posts} /> : active && !topic && !tag && topics.length > 1 ? (
              <ModuleIndex posts={readingOrder(posts)} />
            ) : active ? (
              <BlogCardList title={topic || "学习路线"} posts={readingOrder(posts)} />
            ) : (
              <>
                <BlogCardList title={life ? "生活精选" : category === "技术" ? "技术精选" : "编辑精选"} posts={picks} />
                <BlogCardList title={topic || (tag ? "相关文章" : "最近更新")} posts={latest} />
                {life && !topic && !tag && moments.length > 0 && <MomentPreview moments={moments} />}
              </>
            )}
            {!posts.length && !showCovers && (
              <p className="py-12 text-secondary">{archive && !all.length ? "还没有可归档的文章" : "暂无匹配文章"}</p>
            )}
            {life && showCovers && !posts.length && <p className="py-12 text-secondary">还没有发布生活随笔</p>}
          </>
        )}
      </main>
    </BlogAtmosphere>
  );
}
