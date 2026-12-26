import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  FolderKanban,
  Layers3,
  type LucideIcon,
} from "lucide-react";
import { FaJava } from "react-icons/fa6";
import {
  SiApachekafka, SiLinux, SiMilvus, SiModelcontextprotocol, SiMysql,
  SiPostgresql, SiRabbitmq, SiRedis, SiSpring, SiVuedotjs,
} from "react-icons/si";
import { type CSSProperties } from "react";
import PanelGrid from "./PanelGrid";
import type { PostMeta } from "@/lib/posts";
import type { ProjectGroupMeta } from "@/lib/projects";
import HeroButton from "./HeroButton";
import SiteStats from "./SiteStats";
import TypewriterText from "./TypewriterText";

const skills = [
  { icon: FaJava, label: "Java", color: "#ff995c" },
  { icon: SiSpring, label: "Spring", color: "#88d455" },
  { icon: SiMysql, label: "MySQL", color: "#69bde4" },
  { icon: SiRedis, label: "Redis", color: "#ff6960" },
  { icon: SiApachekafka, label: "Kafka", color: "#eeeeff" },
  { icon: SiRabbitmq, label: "RabbitMQ", color: "#ff8d39" },
  { icon: SiPostgresql, label: "PostgreSQL", color: "#7bb3dd" },
  { icon: SiMilvus, label: "Milvus", color: "#40cdf2" },
  { icon: SiLinux, label: "Linux", color: "#ffd56a" },
  { icon: SiVuedotjs, label: "Vue", color: "#53cf9d" },
  { icon: BrainCircuit, label: "RAG", color: "#b7a0ff" },
  { icon: SiModelcontextprotocol, label: "MCP", color: "#dddfff" },
];

function SectionLink({ icon: Icon, title, href }: {
  icon: LucideIcon;
  title: string;
  href: string;
}) {
  return (
    <h2>
      <Link href={href} className="flex items-center gap-2.5 font-semibold transition-colors hover:text-accent">
        <Icon className="size-[18px] text-accent" aria-hidden />
        {title}
        <ArrowUpRight className="ml-auto size-4 text-muted" aria-hidden />
      </Link>
    </h2>
  );
}

export default function HomeBento({ posts, projects }: {
  posts: PostMeta[];
  projects: ProjectGroupMeta[];
}) {
  return (
    <div className="site-width relative z-10 pb-5 pt-24 lg:pt-28">
      <PanelGrid>
        <section className="home-panel landscape relative isolate flex min-h-80 flex-col justify-center overflow-hidden p-6 sm:min-h-[360px] sm:p-10 md:col-span-2 lg:col-span-1">
          <div aria-hidden className="ink-motion">
            <span className="moon-halo" />
            <span className="cloud-bank" />
            <span className="flock"><i /><i /><i /></span>
          </div>
          <div aria-hidden className="signature">
            <span>车</span><span>专</span>
            <span className="seal">车专</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs tracking-wide text-indigo-100/80 sm:text-sm">
            <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#6ee7b788]" />
            后端 / AI / 分布式系统工程师
          </div>
          <h1 className="mt-5 text-5xl font-bold sm:text-6xl">车专</h1>
          <p className="mt-4 text-[15px] text-slate-200 sm:text-lg">
            构建可靠的系统，<br className="min-[440px]:hidden" />探索智能的边界。
          </p>
          <div className="mt-4 flex h-6 items-center font-mono text-sm sm:text-base">
            <span className="mr-2 text-accent">$</span>
            <TypewriterText />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <HeroButton href="/projects" variant="primary">查看项目</HeroButton>
            <HeroButton href="/blog" variant="secondary">阅读博客</HeroButton>
          </div>
        </section>

        <section className="home-panel flex flex-col p-6 sm:p-7 md:col-span-2 lg:col-span-1">
          <SectionLink icon={FolderKanban} title="精选项目" href="/projects" />
          <div className="mt-3 grid flex-1 divide-y divide-white/10 md:max-lg:grid-cols-2 md:max-lg:gap-8 md:max-lg:divide-y-0">
            {projects.slice(0, 2).map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="project-entry group flex min-w-0 flex-col justify-center gap-2 py-4 last:pb-0 md:max-lg:pb-0"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="truncate text-lg font-medium transition-colors group-hover:text-accent">
                    {project.title}
                  </h3>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-muted">
                    {project.articleCount} 篇文章<ArrowUpRight size={14} aria-hidden />
                  </span>
                </div>
                {project.summary && (
                  <p className="line-clamp-2 text-sm leading-6 text-secondary">{project.summary}</p>
                )}
              </Link>
            ))}
          </div>
        </section>

        <section className="home-panel min-w-0 p-6 sm:p-7">
          <SectionLink icon={BookOpen} title="最近写作" href="/blog" />
          <div className="mt-3 divide-y divide-white/[0.08]">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-4 last:pb-0"
              >
                <h3 className="min-w-0 text-[15px] text-slate-200 transition-colors group-hover:text-accent sm:text-base">
                  {post.title}
                </h3>
                <time className="shrink-0 font-mono text-xs text-muted" dateTime={post.date}>{post.date}</time>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-panel tech-panel p-6 sm:p-7">
          <SectionLink icon={Layers3} title="技术栈" href="/about" />
          <ul className="tech-grid">
            {skills.map(({ icon: Icon, label, color }) => (
              <li key={label}>
                <Link
                  href={{ pathname: "/blog", query: { tech: label } }}
                  prefetch={false}
                  style={{ "--brand": color } as CSSProperties}
                  aria-label={`查看 ${label} 相关内容`}
                >
                  <Icon size={20} aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </PanelGrid>

      <footer className="flex items-center justify-between px-1 pt-5 text-sm text-muted">
        <SiteStats />
        <a href="https://github.com/Car-Brick" className="flex items-center gap-1 py-2 hover:text-white">
          GitHub <ArrowUpRight className="size-4" aria-hidden />
        </a>
      </footer>
    </div>
  );
}
