import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import type { Root } from "hast";
import CodeBlock from "./CodeBlock";
import HeadingLink from "./HeadingLink";
import ArticleImage from "./ArticleImage";
import Diagram from "./Diagram";
import { relatedArticles } from "@/lib/catalog";
import { readingStats } from "@/lib/reading";
import NoiseOverlay from "./atmosphere/NoiseOverlay";
import ReadingLayout from "./ReadingLayout";

interface ArticleLink {
  title: string;
  href: string;
}

interface Props {
  title: string;
  content: string;
  summary?: string;
  date?: string;
  details?: string;
  cover?: string;
  projects?: ArticleLink[];
  series?: ArticleLink[];
  life?: boolean;
  href?: string;
  tags?: string[];
  back: ArticleLink;
  previous?: ArticleLink;
  next?: ArticleLink;
}

// The page title owns h1. Some older notes begin at # and others at ##.
function sectionHeadings() {
  return (tree: Root) => {
    const shift = tree.children.some((node) => node.type === "element" && node.tagName === "h1");
    let index = 0;
    for (const node of tree.children) {
      if (node.type !== "element" || !/^h[1-6]$/.test(node.tagName)) continue;
      const level = Number(node.tagName[1]);
      node.tagName = "h" + Math.min(6, shift ? level + 1 : level);
      node.properties.id = "section-" + ++index;
    }
  };
}

function heading(Tag: "h2" | "h3" | "h4" | "h5" | "h6"): Components["h2"] {
  return function SectionTitle({ children, id }) {
    return <Tag id={id}>{children}{id && <HeadingLink id={id} />}</Tag>;
  };
}

export default async function Article({ title, content, summary, date, details, href, tags = [], back, previous, next, cover, projects, series, life }: Props) {
  const { minutes, count } = readingStats(content);
  const related = href ? (await relatedArticles(href, tags)).filter((item) =>
    !projects?.some((project) => project.href === item.href) && !series?.some((entry) => entry.href === item.href)
  ) : [];
  return (
    <ReadingLayout singleColumn={life}>
      <div className="pointer-events-none fixed inset-0" aria-hidden><NoiseOverlay /></div>
      <Link href={back.href} className="inline-flex items-center gap-2 text-sm text-secondary hover:text-accent">
        <ArrowLeft className="size-4" aria-hidden />{back.title}
      </Link>
      <header className="mb-8 mt-8 border-b border-white/10 pb-8 sm:mb-10">
        {(date || details || count > 0) && (
          <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
            {date && <time className="font-mono">{date}</time>}
            {count > 0 && <span>{count.toLocaleString("zh-CN")} 字 · 约 {minutes} 分钟</span>}
            {details && <span className="text-accent">{details}</span>}
          </div>
        )}
        <h1 className="text-pretty text-[clamp(1.375rem,6.8vw,1.875rem)] font-bold leading-snug sm:text-4xl">{title}</h1>
        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-accent">
            {tags.map((tag) => (
              <Link key={tag} className="hover:underline" href={{ pathname: "/blog", query: life ? { category: "生活", tag } : { tech: tag } }}>#{tag}</Link>
            ))}
          </div>
        )}
        {summary && <p className="mt-4 text-base leading-7 text-secondary">{summary}</p>}
        {cover && <div className="mt-6 overflow-hidden rounded-xl"><ArticleImage src={cover} alt={title} /></div>}
        {series && series.length > 1 && (
          <details className="mt-6 rounded-lg border border-white/10 px-4 text-sm">
            <summary className="cursor-pointer py-3 text-body">专题目录 · 共 {series.length} 篇</summary>
            <nav aria-label="博客专题目录" className="mb-3">
              {series.map((item) => (
                <Link key={item.href} href={item.href} prefetch={false} aria-current={item.href === href ? "page" : undefined}
                  className="block py-2 text-secondary hover:text-white aria-[current=page]:text-accent">{item.title}</Link>
              ))}
            </nav>
          </details>
        )}
      </header>

      <div className="prose-custom">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[sectionHeadings, rehypeHighlight]}
          components={{
            h2: heading("h2"), h3: heading("h3"), h4: heading("h4"),
            h5: heading("h5"), h6: heading("h6"),
            img({ src, alt }) {
              return typeof src === "string" && src ? <ArticleImage src={src} alt={alt ?? ""} /> : null;
            },
            pre({ node, children }) {
              const code = node?.children[0];
              const classes = code?.type === "element" ? code.properties.className : undefined;
              const language = Array.isArray(classes)
                ? classes.find((name) => String(name).startsWith("language-"))
                : undefined;
              const name = language ? String(language).slice(9) : "text";
              const text = code?.type === "element" ? code.children[0] : undefined;
              if (name === "mermaid" && text?.type === "text") {
                return <Diagram source={text.value} />;
              }
              const lines = node?.position ? node.position.end.line - node.position.start.line - 1 : 0;
              return (
                <CodeBlock language={name} lines={lines}>
                  {children}
                </CodeBlock>
              );
            },
            table({ children }) {
              return <div className="table-scroll"><table>{children}</table></div>;
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>

      <footer className="mt-14 border-t border-white/10 pt-6">
        {projects && projects.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold">相关项目</h2>
            <div className="flex flex-wrap gap-3">
              {projects.map((item) => <Link className="filter-link" key={item.href} href={item.href}>{item.title}</Link>)}
            </div>
          </section>
        )}
        {related.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-semibold">相关文章</h2>
            {related.map((item) => (
              <Link key={item.href} href={item.href} className="flex items-center justify-between gap-4 py-2 text-body hover:text-accent">
                {item.title} <span className="shrink-0 text-xs text-muted">{item.section}</span>
              </Link>
            ))}
          </section>
        )}
        <nav className="mb-7 grid gap-4 sm:grid-cols-2" aria-label="文章导航">
          {previous && (
            <Link href={previous.href} className="adjacent-link">
              <span><ArrowLeft className="size-4" aria-hidden />上一篇</span>
              {previous.title}
            </Link>
          )}
          {next && (
            <Link href={next.href} className="adjacent-link text-right sm:col-start-2">
              <span className="justify-end">下一篇<ArrowRight className="size-4" aria-hidden /></span>
              {next.title}
            </Link>
          )}
        </nav>
        <Link href={back.href} className="inline-flex items-center gap-2 text-sm text-secondary hover:text-accent">
          <ArrowLeft className="size-4" aria-hidden />{back.title}
        </Link>
      </footer>
    </ReadingLayout>
  );
}
