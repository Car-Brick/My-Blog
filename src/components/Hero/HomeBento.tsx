import Link from "next/link";
import {
  ArrowUpRight,
  Activity,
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
import type { HomeData } from "@/lib/home";
import { parseTags } from "@/lib/reading";
import HeroButton from "./HeroButton";
import SiteStats from "./SiteStats";
import TypewriterText from "./TypewriterText";
import WritingStats from "./WritingStats";
import WritingUpdates from "./WritingUpdates";
import "../portfolio/portfolio.css";
import "./home.css";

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

export default function HomeBento({ projects, updates, stats, now }: HomeData) {
  return (
    <div className="site-width relative z-10 pb-5 pt-24 lg:pt-[104px]">
      <PanelGrid>
        <section className="home-panel landscape relative isolate flex min-h-80 flex-col justify-center overflow-hidden p-6 sm:min-h-[360px] sm:p-10">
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

        <section className="home-panel featured-panel">
          <SectionLink icon={FolderKanban} title="精选项目" href="/projects" />
          <div className="featured-grid">
            {projects.slice(0, 4).map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                data-scene={project.scene}
                aria-label={`${project.title}，${project.articleCount} 篇文章`}
                className="project-cover project-entry"
              >
                <div className="project-art" aria-hidden />
                <h3>{project.scene === "agent" ? "AgentPro" : project.title}</h3>
                <p>{project.kind && `${project.kind} · `}{project.articleCount} 篇</p>
                <span className="project-stack">
                  {parseTags(project.tags).filter((tag) => tag !== "实习").slice(0, 2).join(" · ")}
                  <ArrowUpRight size={15} aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <WritingStats stats={stats} />
        <WritingUpdates updates={updates} />

        <section className="home-panel tech-panel">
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
                  <Icon size={21} aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        {now.length > 0 && (
          <section className="home-panel now-panel">
            <h2 className="flex items-center gap-2.5 font-semibold">
              <Activity className="size-[18px] text-accent" aria-hidden />近期动态
            </h2>
            <ul>
              {now.map(({ label, text, href }) => (
                <li key={label}>
                  <span>{label}</span>
                  {href ? (
                    <Link href={href}>
                      {text}<ArrowUpRight size={14} aria-hidden />
                    </Link>
                  ) : <p>{text}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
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
