import { notFound } from "next/navigation";
import { getProjectGroup } from "@/lib/projects";
import ProjectSidebar from "@/components/ProjectSidebar";

interface Props {
  params: Promise<{ project: string }>;
  children: React.ReactNode;
}

export default async function ProjectArticleLayout({ params, children }: Props) {
  const { project: raw } = await params;
  const project = decodeURIComponent(raw);
  const group = getProjectGroup(project);

  if (!group) notFound();

  return (
    <main className="page-main">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:gap-10">
        <ProjectSidebar
          projectSlug={group.slug}
          projectTitle={group.title}
          articles={group.articles}
        />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </main>
  );
}
