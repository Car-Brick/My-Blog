"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  FolderKanban,
  Layers3,
} from "lucide-react";
import { motion, type Variants } from "framer-motion";
import type { PostMeta } from "@/lib/posts";
import type { ProjectGroupMeta } from "@/lib/projects";
import HeroButton from "./HeroButton";
import SiteStats from "./SiteStats";
import TypewriterText from "./TypewriterText";

const gridVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.25 },
  },
};

const moduleVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

function BentoModule({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      variants={moduleVariants}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25 }}
      className={`group relative overflow-hidden rounded-lg border border-white/[0.08] bg-[#101018]/80 shadow-[0_16px_50px_rgba(0,0,0,0.16)] backdrop-blur-xl transition-colors duration-300 hover:border-white/[0.14] ${className}`}
    >
      {children}
    </motion.section>
  );
}

function ModuleHeading({
  icon,
  label,
}: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-xs text-white/35">
      {icon}
      <span>{label}</span>
    </div>
  );
}

export default function HomeBento({
  posts,
  projects,
}: {
  posts: PostMeta[];
  projects: ProjectGroupMeta[];
}) {
  return (
    <motion.div
      variants={gridVariants}
      initial="hidden"
      animate="visible"
      className="relative z-20 mx-auto grid w-full max-w-6xl grid-cols-1 gap-3 px-5 pb-8 pt-24 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:grid-rows-[minmax(330px,1fr)_210px] lg:gap-4 lg:px-8 lg:pb-10 lg:pt-28"
    >
      <BentoModule className="flex min-h-[360px] flex-col justify-between p-7 sm:p-9 md:col-span-2 lg:col-span-8 lg:row-span-1">
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, rotate: 16 }}
          animate={{ opacity: 1, rotate: 12 }}
          transition={{ duration: 1.4, delay: 0.5, ease: "easeOut" }}
          className="pointer-events-none absolute right-[2%] top-[4%] hidden select-none flex-col leading-[0.72] sm:flex lg:right-[5%] lg:top-[-2%]"
          style={{ fontFamily: "'Zhi Mang Xing', cursive" }}
        >
          <span className="translate-x-8 text-[9rem] text-indigo-200/[0.12] lg:text-[12rem]">
            车
          </span>
          <span className="-translate-x-5 text-[9rem] text-indigo-200/[0.075] lg:text-[12rem]">
            专
          </span>
        </motion.div>

        <div>
          <div className="mb-8 flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80 shadow-[0_0_12px_rgba(52,211,153,0.35)]" />
            <span className="text-xs text-white/35">后端 / AI / 分布式系统工程师</span>
          </div>

          <div className="relative w-fit sm:max-w-[65%]">
            <p className="text-xs text-indigo-200/45">CODE · DESIGN · BUILD</p>
            <h1 className="mt-3 text-4xl font-medium text-white/90 sm:text-5xl">
              车专
            </h1>
            <p className="mt-4 max-w-md text-base leading-7 text-white/40 sm:text-lg">
              构建可靠的系统，探索智能的边界。
            </p>
          </div>

          <div className="mt-7 flex h-7 items-center font-mono text-sm text-white/45 sm:text-base">
            <span className="mr-2 text-indigo-300/45">$</span>
            <TypewriterText />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <HeroButton href="/projects" variant="primary">
            查看项目
          </HeroButton>
          <HeroButton href="/blog" variant="secondary">
            阅读博客
          </HeroButton>
        </div>
      </BentoModule>

      <BentoModule className="p-6 md:col-span-2 lg:col-span-4 lg:row-span-2">
        <Link href="/projects" className="flex h-full flex-col">
          <div className="flex items-center justify-between">
            <ModuleHeading
              icon={<FolderKanban className="size-4" strokeWidth={1.5} />}
              label="精选项目"
            />
            <ArrowUpRight className="size-4 text-white/25 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/60" />
          </div>

          <div className="mt-7 flex-1 space-y-3">
            {projects.slice(0, 2).map((project, index) => (
              <div
                key={project.slug}
                className="rounded-md border border-white/[0.055] bg-white/[0.018] p-4 transition-colors group-hover:border-white/[0.08]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm font-medium text-white/70">
                    {project.title}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-white/20">
                    0{index + 1}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-white/30">
                  {project.summary || `${project.articleCount} 篇项目实践记录`}
                </p>
                <div className="mt-3 flex items-center gap-2 text-[10px] text-indigo-200/35">
                  <Layers3 className="size-3" />
                  <span>{project.articleCount} 篇技术拆解</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-white/[0.06] pt-4 text-xs text-white/30 transition-colors group-hover:text-white/55">
            探索全部项目
          </div>
        </Link>
      </BentoModule>

      <BentoModule className="p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <ModuleHeading
            icon={<BookOpen className="size-4" strokeWidth={1.5} />}
            label="最近写作"
          />
          <Link
            href="/blog"
            aria-label="查看全部文章"
            className="text-white/25 transition-colors hover:text-white/60"
          >
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <div className="mt-4 divide-y divide-white/[0.06]">
          {posts.slice(0, 2).map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group/post block py-3 first:pt-1 last:pb-0"
            >
              <h2 className="line-clamp-1 text-sm text-white/60 transition-colors group-hover/post:text-white/90">
                {post.title}
              </h2>
              <time className="mt-1.5 block font-mono text-[10px] text-white/20">
                {post.date}
              </time>
            </Link>
          ))}
        </div>
      </BentoModule>

      <BentoModule className="flex flex-col justify-between p-6 lg:col-span-3">
        <ModuleHeading
          icon={<span className="font-mono text-xs">↗</span>}
          label="站点动态"
        />
        <div className="mt-8">
          <SiteStats />
          <p className="mt-4 text-[11px] leading-5 text-white/20">
            感谢每一次到访与喜欢。
          </p>
        </div>
      </BentoModule>
    </motion.div>
  );
}
