import { getProjectGroups } from "@/lib/projects";
import PageShell from "@/components/PageShell";
import ProjectsAtmosphere from "@/components/atmosphere/ProjectsAtmosphere";
import { ProjectCard } from "@/components/portfolio/ProjectCover";

export const dynamic = "force-dynamic";

export default function ProjectsPage() {
  const groups = getProjectGroups().filter((group) => group.articleCount > 0);

  return (
    <ProjectsAtmosphere>
      <PageShell theme="projects" title="作品集" titleEn="Projects">
        {groups.length === 0 ? (
          <p className="text-secondary text-sm">暂无项目。</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {groups.map((group) => <ProjectCard key={group.slug} project={group} />)}
          </div>
        )}
      </PageShell>
    </ProjectsAtmosphere>
  );
}
