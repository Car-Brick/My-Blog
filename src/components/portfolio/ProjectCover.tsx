import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, GraduationCap, Workflow } from "lucide-react";
import type { ProjectGroup, ProjectGroupMeta } from "@/lib/projects";
import { parseTags } from "@/lib/reading";
import "./portfolio.css";

function ProjectIdentity({ project }: { project: ProjectGroupMeta }) {
  const Icon = project.kind === "实习项目" ? BriefcaseBusiness : GraduationCap;
  return (
    <div className="flex items-center gap-3 text-sm text-slate-200">
      {project.kind && (
        <>
          <span className="flex items-center gap-2 text-[var(--tone)]">
            <Icon size={16} aria-hidden />{project.kind}
          </span>
          <span className="h-3 w-px bg-white/25" aria-hidden />
        </>
      )}
      <span>{project.articleCount} 篇文章</span>
    </div>
  );
}

function TechStack({ project }: { project: ProjectGroupMeta }) {
  const tags = parseTags(project.tags).filter((tag) => tag !== "实习");
  if (!tags.length) return null;
  return (
    <ul aria-label="技术栈" className="flex flex-wrap gap-x-3.5 gap-y-1.5 font-mono text-xs text-slate-300 sm:text-[13px]">
      {tags.map((tag) => <li key={tag}>{tag}</li>)}
    </ul>
  );
}

export function ProjectCard({ project }: { project: ProjectGroupMeta }) {
  return (
    <Link href={`/projects/${project.slug}`} data-scene={project.scene}
      className="project-cover project-card group flex min-w-0 flex-col p-5 sm:p-7">
      <div className="project-art" aria-hidden />
      <ProjectIdentity project={project} />
      <h2 className="mt-5 text-2xl font-semibold text-white sm:text-[26px]">{project.title}</h2>
      <p className="project-blurb mt-3 text-pretty text-sm leading-6 text-slate-300 sm:text-[15px] sm:leading-7">
        {project.summary}
      </p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
        <TechStack project={project} />
        <ArrowUpRight className="ml-auto size-5 shrink-0 text-[var(--tone)] motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
      </div>
    </Link>
  );
}

export function ProjectHero({ project }: { project: ProjectGroup }) {
  return (
    <header className="project-cover project-hero flex flex-col justify-center p-6 sm:p-10 lg:px-12">
      <div className="project-art" aria-hidden />
      <ProjectIdentity project={project} />
      <h1 className="mt-5 text-3xl font-bold text-white sm:text-4xl lg:text-[42px]">{project.title}</h1>
      <p className="project-blurb mt-4 mb-5 text-pretty leading-7 text-slate-200">{project.summary}</p>
      <TechStack project={project} />
      <div className="mt-8 flex flex-wrap items-center gap-2 text-sm font-medium sm:gap-3">
        <Link className="flex items-center gap-2 rounded-lg bg-[var(--tone)] px-4 py-3 text-slate-950 hover:brightness-110"
          href={`/projects/${project.slug}/${project.articles[0].slug}`}>
          <BookOpen size={16} aria-hidden />开始阅读
        </Link>
        {project.overview && (
          <a href="#architecture" className="flex items-center gap-2 rounded-lg border border-white/20 bg-slate-950/40 px-4 py-3 hover:bg-white/10">
            <Workflow size={16} aria-hidden />系统架构
          </a>
        )}
        <a href="#chapters" className="flex items-center gap-1.5 py-3 sm:px-2 hover:text-[var(--tone)]">
          专栏目录<ArrowRight size={15} aria-hidden />
        </a>
      </div>
    </header>
  );
}
