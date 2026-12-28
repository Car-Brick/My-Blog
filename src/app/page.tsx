import { Hero } from "@/components/Hero";
import { getHomeData } from "@/lib/home";

export default function Home() {
  return <Hero {...getHomeData()} />;
}
