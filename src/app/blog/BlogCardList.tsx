import Link from "next/link";
import { ArrowRight, ArrowUpRight, Pin } from "lucide-react";
import { moduleHref, type BlogModule, type PostMeta } from "@/lib/posts";

export function ModuleCover({ item, posts }: { item: BlogModule; posts: PostMeta[] }) {
  const topics = new Set(posts.map((post) => post.topic));
  return (
    <Link className="journal-cover module-cover" href={moduleHref(item.name)}
      style={item.cover ? { backgroundImage: `url("${item.cover}")` } : undefined}>
      <span className="journal-kicker">技术专栏　/　{topics.size} 个专题 · {posts.length} 篇</span>
      <h2>{item.title}</h2>
      {item.summary && <p>{item.summary}</p>}
      <span className="cover-action">进入专栏 <ArrowRight size={17} aria-hidden /></span>
    </Link>
  );
}

export function LifeCover({ showMoments }: { showMoments: boolean }) {
  return (
    <Link className="journal-cover life-cover" href={showMoments ? "/blog/moments" : "/blog?category=生活"}>
      <h2>{showMoments ? "片刻" : "生活"}</h2>
      <p>{showMoments ? "Moments" : "Life"}</p>
      <span className="cover-action">{showMoments ? "浏览片刻" : "生活随笔"} <ArrowRight size={17} aria-hidden /></span>
    </Link>
  );
}

export function ModuleIndex({ posts }: { posts: PostMeta[] }) {
  const groups = new Map<string, PostMeta[]>();
  for (const post of posts) {
    const entries = groups.get(post.topic) ?? [];
    entries.push(post);
    groups.set(post.topic, entries);
  }
  return Array.from(groups, ([topic, entries]) => (
    <section key={topic} className="journal-section">
      <div className="journal-heading">
        <h2>{topic}</h2>
        <Link href={moduleHref(entries[0].module) + "&topic=" + encodeURIComponent(topic)}>
          {entries.length} 篇 · 查看摘要 <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
      <ol className="divide-y divide-white/10 border-y border-white/10">
        {entries.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`} prefetch={false}
              className="flex items-baseline justify-between gap-4 py-4 text-body hover:text-accent">
              <span>{post.title}{post.preview && <small className="sample-label ml-2">本地示例</small>}</span>
              <span className="shrink-0 text-sm tabular-nums text-muted">{post.minutes} 分钟</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  ));
}

export function Archive({ posts }: { posts: PostMeta[] }) {
  const months = new Map<string, PostMeta[]>();
  for (const post of [...posts].sort((a, b) => b.date.localeCompare(a.date))) {
    const key = post.date.slice(0, 7);
    const month = months.get(key) ?? [];
    month.push(post);
    months.set(key, month);
  }
  return Array.from(months, ([month, entries]) => (
    <section key={month} className="journal-section">
      <h2 className="mb-4 text-xl font-semibold">
        {month ? month.replace("-", " 年 ") + " 月" : "日期待补"}
      </h2>
      {entries.map((post) => (
        <Link key={post.slug} href={`/blog/${post.slug}`} className="timeline-entry flex items-baseline gap-4 py-4 text-body hover:text-white">
          <time className="shrink-0 font-mono text-sm text-muted">{post.date.slice(5)}</time>
          <span>{post.title}</span>
          {post.preview && <span className="sample-label">本地示例</span>}
          <span className="ml-auto hidden shrink-0 text-sm text-muted sm:block">{post.topic}</span>
        </Link>
      ))}
    </section>
  ));
}

export default function BlogCardList({ posts, title }: { posts: PostMeta[]; title: string }) {
  if (!posts.length) return null;
  return (
    <section className="journal-section">
      <div className="journal-heading">
        <h2>{title}</h2>
        <span>{posts.length} 篇 · {posts.reduce((count, post) => count + post.count, 0).toLocaleString("zh-CN")} 字</span>
      </div>
      <div className="divide-y divide-white/10 border-y border-white/10">
        {posts.map((post) => (
          <article key={post.slug} className="journal-post group">
            <Link href={`/blog/${post.slug}`} className="journal-post-link">
              <div className="journal-meta">
                {post.pinned && <Pin size={14} aria-label="置顶" />}
                {post.preview && <span className="sample-label">本地示例</span>}
                <span>{post.topic}</span>
                <time>{post.updated || post.date}</time>
                <span>{post.minutes} 分钟</span>
              </div>
              <h3>{post.title}</h3>
              {post.summary && <p>{post.summary}</p>}
              {post.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={post.cover} alt="" loading="lazy" />
              )}
              <ArrowUpRight className="post-arrow" size={19} aria-hidden />
            </Link>
            {post.tags.length > 0 && (
              <div className="journal-tags">
                {post.tags.map((tag) => (
                  <Link key={tag} href={{ pathname: "/blog", query: { tag } }}>#{tag}</Link>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
