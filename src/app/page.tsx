import { Hero } from "@/components/Hero";
import { getHomeData } from "@/lib/home";

export const dynamic = "force-dynamic";

export default async function Home() {
  return <Hero {...await getHomeData()} />;
}
