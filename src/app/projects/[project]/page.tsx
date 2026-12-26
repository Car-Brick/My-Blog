import ProjectArticle from "@/components/ProjectArticle";
import { getProjectGroup, getProjectGroups } from "@/lib/projects";

interface Props {
  params: Promise<{ project: string }>;
}

export async function generateStaticParams() {
  return getProjectGroups().map((p) => ({ project: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { project: raw } = await params;
  const project = decodeURIComponent(raw);
  const group = getProjectGroup(project);
  if (!group || group.articles.length === 0) return { title: "Not Found" };
  return {
    title: `${group.title} — Projects`,
    description: group.summary,
  };
}

export default async function ProjectPage({ params }: Props) {
  const { project: raw } = await params;
  const project = decodeURIComponent(raw);
  return <ProjectArticle project={project} />;
}
