import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PostMeta } from "@/lib/posts";

export default function BlogCardList({ posts }: { posts: PostMeta[] }) {
  return (
    <div className="writing-list divide-y divide-white/10 border-y border-white/10">
      {posts.map((post) => (
        <article key={post.slug} className="relative transition-opacity duration-200">
          <Link
            href={`/blog/${post.slug}`}
            className="group grid items-baseline gap-2 pt-7 pb-3 md:grid-cols-[9rem_minmax(0,1fr)_auto]"
          >
            <time dateTime={post.date} className="font-mono text-sm text-muted">{post.date}</time>
            <div>
              <h2 className="text-xl font-semibold transition-colors group-hover:text-accent">
                {post.title}
              </h2>
              {post.summary && (
                <p className="mt-2 max-w-2xl text-[15px] leading-7 text-secondary">{post.summary}</p>
              )}
            </div>
            <ArrowUpRight className="hidden size-5 text-muted group-hover:text-accent md:block" aria-hidden />
          </Link>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-6 text-[13px] text-muted md:pl-[9.5rem]">
            {post.tags.map((tag) => (
              <Link key={tag} className="text-accent hover:underline" href={{ pathname: "/blog", query: { tag } }}>#{tag}</Link>
            ))}
            {post.minutes > 0 && <span>约 {post.minutes} 分钟</span>}
          </div>
        </article>
      ))}
    </div>
  );
}
