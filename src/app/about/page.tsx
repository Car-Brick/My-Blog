import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAbout } from "@/lib/about";
import { getProjectGroups } from "@/lib/projects";
import PageShell from "@/components/PageShell";
import AboutAtmosphere from "@/components/atmosphere/AboutAtmosphere";
import Contributions from "./Contributions";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  const data = getAbout();
  const projects = getProjectGroups().filter((project) => project.articleCount > 0);

  return (
    <AboutAtmosphere>
      <PageShell theme="about" title={data?.title ?? "关于"} titleEn={data?.titleEn ?? "About"}>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <section>
            <h2 className="text-3xl font-bold">{data?.name ?? "车专"}</h2>
            <p className="mt-3 text-[15px] text-secondary">{data?.education}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="filter-link inline-flex items-center gap-2" href="https://github.com/Car-Brick">
                <FaGithub aria-hidden /> Car-Brick
              </a>
              <a className="filter-link inline-flex items-center gap-2" href="/resume.pdf" download="车专-简历.pdf">
                <Download size={15} aria-hidden />下载简历
              </a>
            </div>
            {data?.learning && (
              <>
                <h3 className="mb-3 mt-9 font-semibold">正在学习</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-accent">
                  {data.learning.map((topic) => (
                    <Link key={topic} href={{ pathname: "/blog", query: { tech: topic } }}>#{topic}</Link>
                  ))}
                </div>
              </>
            )}
            {!!projects.length && (
              <>
                <h3 className="mb-2 mt-8 font-semibold">代表项目</h3>
                <div className="flex flex-wrap gap-x-5">
                  {projects.slice(0, 2).map((project) => (
                    <Link className="flex items-center gap-1 py-1 text-sm text-body hover:text-accent"
                      key={project.slug} href={`/projects/${project.slug}`}>
                      {project.title}<ArrowUpRight size={15} aria-hidden />
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>
          {data?.timeline && (
            <section>
              <h2 className="mb-3 text-xl font-semibold">成长轨迹</h2>
              <ol className="ml-1">
                {data.timeline.map((item) => (
                  <li key={item.year} className="timeline-entry py-4">
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                      <time className="font-mono text-sm text-accent">{item.year}</time>
                      <h3 className="font-medium">{item.title}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-secondary">{item.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
        <Suspense fallback={<p className="mt-10 text-muted">正在加载 GitHub 贡献…</p>}>
          <Contributions />
        </Suspense>
        {data?.content && (
          <details className="mt-7" open={!data.timeline}>
            <summary className="cursor-pointer py-2 font-semibold text-body">详细经历与专业技能</summary>
            <div className="prose-custom mt-5 max-w-3xl">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{data.content}</ReactMarkdown>
            </div>
          </details>
        )}
      </PageShell>
    </AboutAtmosphere>
  );
}
