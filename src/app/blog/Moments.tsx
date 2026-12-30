import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowUpRight } from "lucide-react";
import ArticleImage from "@/components/ArticleImage";
import type { Moment } from "@/lib/posts";

export function MomentBody({ moment }: { moment: Moment }) {
  return (
    <article id={moment.id} className="moment-body scroll-mt-24">
      <header className="mb-3 flex flex-wrap items-center gap-3 text-sm text-secondary">
        <time className="font-mono" dateTime={moment.date.replace(" ", "T")}>
          {moment.date.slice(5).replace("-", ".")}
        </time>
        {moment.preview && <span className="sample-label">本地示例</span>}
      </header>
      <ReactMarkdown components={{
        img({ src, alt }) {
          return typeof src === "string" && src ? <ArticleImage src={src} alt={alt || ""} /> : null;
        },
        p({ node, children }) {
          const images = node?.children.filter((child) => child.type !== "text" || child.value.trim());
          if (images?.length && images.every((child) => child.type === "element" && child.tagName === "img")) {
            return <div className="moment-gallery" data-count={images.length}>{children}</div>;
          }
          return <p>{children}</p>;
        },
      }}>
        {moment.content.replace(/\)\n\n+(?=!\[)/g, ")\n")}
      </ReactMarkdown>
      <div className="mt-3 flex flex-wrap gap-4 text-sm text-[var(--journal-tone)]">
        {moment.tags.map((tag) => (
          <Link href={{ pathname: "/blog/moments", query: { tag } }} key={tag}>#{tag}</Link>
        ))}
      </div>
    </article>
  );
}

export function MomentPreview({ moments }: { moments: Moment[] }) {
  return (
    <section className="journal-section">
      <div className="journal-heading">
        <h2>最近的片刻</h2>
        <Link href="/blog/moments">全部片刻 <ArrowUpRight size={16} aria-hidden /></Link>
      </div>
      <div className="moment-previews">
        {moments.slice(0, 2).map((entry) => <MomentBody key={entry.id} moment={entry} />)}
      </div>
    </section>
  );
}
