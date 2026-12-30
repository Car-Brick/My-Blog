import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import type { ProjectArticleMeta, ProjectGroup } from "@/lib/projects";
import { getFilePosts } from "@/lib/posts";
import ProjectsAtmosphere from "@/components/atmosphere/ProjectsAtmosphere";
import Architecture from "./Architecture";
import FirstArticleLinks from "./FirstArticleLinks";
import { ProjectHero } from "./ProjectCover";

function Chapters({ project }: { project: ProjectGroup }) {
  const sections = new Map<string, ProjectArticleMeta[]>();
  for (const article of project.articles) {
    const key = article.section || "导读";
    const group = sections.get(key);
    if (group) group.push(article);
    else sections.set(key, [article]);
  }

  return (
    <section id="chapters" className="scroll-mt-24">
      <h2 className="mb-6 flex items-baseline gap-3 text-2xl font-semibold">
        专栏目录<span className="text-sm font-normal text-secondary">共 {project.articleCount} 篇</span>
      </h2>
      {Array.from(sections, ([name, articles]) => (
        <details key={name} open className="group/chapter border-t border-white/10 pb-2">
          <summary className="flex cursor-pointer list-none items-center gap-3 py-5 text-lg font-medium">
            {name}
            <span className="text-sm font-normal text-muted">{articles.length} 篇</span>
            <ChevronDown size={18} className="ml-auto text-muted group-open/chapter:rotate-180" aria-hidden />
          </summary>
          <ol className="mb-3 grid gap-x-6 gap-y-1 md:grid-cols-2">
            {articles.map((article) => (
              <li key={article.slug}>
                <Link className="flex items-center justify-between gap-3 rounded-lg px-3 py-3 text-[15px] leading-6 text-body hover:bg-white/5 hover:text-[var(--tone)]"
                  href={`/projects/${project.slug}/${article.slug}`} prefetch={false}>
                  {article.title}<ArrowUpRight size={15} aria-hidden className="shrink-0 opacity-65" />
                </Link>
              </li>
            ))}
          </ol>
        </details>
      ))}
    </section>
  );
}

export default function ProjectOverview({ project }: { project: ProjectGroup }) {
  const { overview, slug, articles } = project;
  const essays = getFilePosts().filter((post) => !post.preview && post.projects.includes(slug));
  return (
    <ProjectsAtmosphere>
      <main className="portfolio page-main site-width" data-scene={project.scene}>
        <FirstArticleLinks slug={articles[0].slug} />
        <Link href="/projects" className="mb-5 inline-flex items-center gap-2 text-sm text-secondary hover:text-white">
          <ArrowLeft size={16} aria-hidden />全部项目
        </Link>
        <ProjectHero project={project} />
        <div className="mx-auto mt-10 max-w-5xl space-y-12 sm:mt-12 sm:space-y-16">
          {overview && (
            <>
              <div className="divide-y divide-white/10">
                {overview.introduction && (
                  <section className="grid gap-4 pb-8 md:grid-cols-[30%_1fr] md:gap-8">
                    <h2 className="text-2xl font-semibold">项目介绍</h2>
                    <div className="space-y-4 leading-8 text-body [&_strong]:font-medium [&_strong]:text-[var(--tone)]">
                      <ReactMarkdown>{overview.introduction}</ReactMarkdown>
                    </div>
                  </section>
                )}
                <section className="grid gap-4 pt-8 first:pt-0 md:grid-cols-[30%_1fr] md:gap-8">
                  <div>
                    <h2 className="text-2xl font-semibold">{project.kind === "实习项目" ? "我的工作" : "学习与实践"}</h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--tone)]">{overview.role}</p>
                  </div>
                  <p className="leading-8 text-body">{overview.contribution}</p>
                </section>
              </div>
              <Architecture title={project.title}>
                <div className="project-flows">
                  {overview.flows.map((flow) => (
                    <div key={flow.name} className="project-flow">
                      <h3>{flow.name}</h3>
                      <ol>
                        {flow.steps.map(([label, article], index) => (
                          <li key={label}>
                            {index > 0 && <ArrowRight aria-hidden size={18} />}
                            <Link href={`/projects/${slug}/${article}`} prefetch={false}>{label}</Link>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                  <p className="col-span-full text-center text-xs text-secondary">点击架构中的模块，阅读对应的实现与分析</p>
                </div>
              </Architecture>
              <section>
                <h2 className="mb-6 text-2xl font-semibold">技术难点</h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {overview.topics.map(({ article, insight }) => (
                    <Link key={article} href={`/projects/${slug}/${article}`} prefetch={false}
                      className="group rounded-xl border border-white/10 bg-surface/80 p-5 transition-colors hover:border-[var(--tone)] sm:p-6">
                      <h3 className="flex items-start justify-between gap-2 text-lg font-medium leading-7 text-balance group-hover:text-[var(--tone)]">
                        {articles.find((item) => item.slug === article)?.title}
                        <ArrowUpRight size={17} aria-hidden className="mt-1 shrink-0 text-[var(--tone)]" />
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-secondary">{insight}</p>
                    </Link>
                  ))}
                </div>
              </section>
            </>
          )}
          <Chapters project={project} />
          {essays.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-semibold">相关博客</h2>
              {essays.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="flex items-center justify-between gap-3 border-t border-white/10 py-4 text-body hover:text-[var(--tone)]">
                  {post.title}<ArrowUpRight size={16} aria-hidden />
                </Link>
              ))}
            </section>
          )}
        </div>
      </main>
    </ProjectsAtmosphere>
  );
}
