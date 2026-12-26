import Article from "@/components/Article";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPosts } from "@/lib/posts";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const post = getPostBySlug(slug);
  if (!post) return { title: "Not Found" };
  return {
    title: `${post.title} — Blog`,
    description: post.summary,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const posts = getAllPosts();
  const index = posts.findIndex((item) => item.slug === slug);
  function link(position: number) {
    const item = posts[position];
    if (item) return { title: item.title, href: `/blog/${item.slug}` };
  }

  return (
    <main className="page-main px-5 sm:px-8">
      <Article
        {...post}
        href={`/blog/${slug}`}
        back={{ title: "返回博客列表", href: "/blog" }}
        previous={link(index - 1)}
        next={link(index + 1)}
      />
    </main>
  );
}
