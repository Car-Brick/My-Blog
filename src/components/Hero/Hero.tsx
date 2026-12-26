import type { ComponentProps } from "react";
import ParticleBackground from "./ParticleBackground";
import MouseGlow from "@/components/atmosphere/MouseGlow";
import AuroraBackground from "@/components/atmosphere/AuroraBackground";
import HomeBento from "./HomeBento";

export default function Hero(props: ComponentProps<typeof HomeBento>) {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_60%_0%,#161b30,transparent_70%)]">
      <div aria-hidden className="opacity-60">
        <AuroraBackground intensity={1} />
        <ParticleBackground />
        <MouseGlow />
      </div>
      <HomeBento {...props} />
    </main>
  );
}
