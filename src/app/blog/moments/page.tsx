import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BlogAtmosphere from "@/components/atmosphere/BlogAtmosphere";
import { getMoments } from "@/lib/posts";
import { MomentBody } from "../Moments";
import "../journal.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "片刻 · 生活 — Blog" };

export default async function MomentsPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const moments = await getMoments();
  const tags = [...new Set(moments.flatMap((entry) => entry.tags))];
  const months = new Map<string, typeof moments>();
  for (const entry of moments) {
    if (tag && !entry.tags.includes(tag)) continue;
    const month = entry.date.slice(0, 7);
    const entries = months.get(month) ?? [];
    entries.push(entry);
    months.set(month, entries);
  }
  return (
    <BlogAtmosphere>
      <main className="journal page-main site-width" data-life="true">
        <Link className="mb-5 inline-flex items-center gap-2 text-sm text-secondary hover:text-white" href="/blog?category=生活">
          <ArrowLeft size={16} aria-hidden />返回生活
        </Link>
        <header className="journal-cover moments-cover">
          <h1>片刻</h1>
          <p>Moments</p>
        </header>
        <div className="mx-auto max-w-4xl">
          <nav className="journal-filters" aria-label="片刻标签">
            <Link href="/blog/moments" aria-current={!tag ? "page" : undefined}>全部</Link>
            {tags.map((name) => (
              <Link key={name} href={{ pathname: "/blog/moments", query: { tag: name } }}
                aria-current={tag === name ? "page" : undefined}>#{name}</Link>
            ))}
          </nav>
          {Array.from(months, ([month, entries]) => (
            <section className="moment-month" key={month}>
              <h2>{month.slice(0, 4)} 年 {Number(month.slice(5))} 月</h2>
              <div>{entries.map((entry) => <MomentBody key={entry.id} moment={entry} />)}</div>
            </section>
          ))}
          {!months.size && <p className="my-12 text-secondary">{tag ? "这个标签下暂无片刻" : "还没有发布片刻"}</p>}
        </div>
      </main>
    </BlogAtmosphere>
  );
}
