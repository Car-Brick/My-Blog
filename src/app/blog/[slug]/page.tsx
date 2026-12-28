import Article from "@/components/Article";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPosts, moduleHref, readingOrder } from "@/lib/posts";
import { getProjectGroups } from "@/lib/projects";
import "../journal.css";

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

  const life = post.category === "生活";
  const siblings = getAllPosts().filter((item) => item.category === post.category && item.module === post.module);
  const posts = life ? siblings : readingOrder(siblings);
  const projects = getProjectGroups()
    .filter((project) => post.projects.includes(project.slug))
    .map((project) => ({ title: project.title, href: `/projects/${project.slug}` }));
  const back = life ? { title: "返回生活", href: "/blog?category=生活" }
    : { title: "返回技术专栏", href: moduleHref(post.module) };
  const index = posts.findIndex((item) => item.slug === slug);
  function link(position: number) {
    const item = posts[position];
    if (item) return { title: item.title, href: `/blog/${item.slug}` };
  }

  return (
    <main className={`page-main px-5 sm:px-8 ${life ? "life-reader" : ""}`}>
      <Article
        {...post}
        href={`/blog/${slug}`}
        details={[post.preview && "本地示例", post.topic].filter(Boolean).join(" · ")}
        back={index < 0 ? { title: "返回博客列表", href: "/blog" } : back}
        life={life}
        projects={projects}
        series={life || index < 0 ? undefined : posts
          .filter((item) => item.topic === post.topic)
          .map((item) => ({ title: item.title, href: `/blog/${item.slug}` }))}
        previous={link(index - 1)}
        next={index >= 0 ? link(index + 1) : undefined}
      />
    </main>
  );
}
