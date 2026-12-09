import { Hero } from "@/components/Hero";
import { getAllPosts } from "@/lib/posts";
import { getProjectGroups } from "@/lib/projects";

export default function Home() {
  const posts = getAllPosts();
  const projects = getProjectGroups();

  return <Hero posts={posts} projects={projects} />;
}
