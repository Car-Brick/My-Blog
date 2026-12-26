import ProjectArticle from "@/components/ProjectArticle";
import { getProjectArticle, getAllProjectArticleParams } from "@/lib/projects";

interface Props {
  params: Promise<{ project: string; article: string }>;
}

export async function generateStaticParams() {
  return getAllProjectArticleParams();
}

export async function generateMetadata({ params }: Props) {
  const { project: rawP, article: rawA } = await params;
  const project = decodeURIComponent(rawP);
  const article = decodeURIComponent(rawA);
  const data = getProjectArticle(project, article);
  if (!data) return { title: "Not Found" };
  return {
    title: `${data.title} — Projects`,
    description: data.summary,
  };
}

export default async function ProjectArticlePage({ params }: Props) {
  const { project: rawP, article: rawA } = await params;
  const project = decodeURIComponent(rawP);
  const article = decodeURIComponent(rawA);
  return <ProjectArticle project={project} slug={article} />;
}
