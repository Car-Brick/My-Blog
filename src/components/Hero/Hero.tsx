"use client";

import { motion } from "framer-motion";
import ParticleBackground from "./ParticleBackground";
import TypewriterText from "./TypewriterText";
import HeroButton from "./HeroButton";
import MouseGlow from "@/components/atmosphere/MouseGlow";
import AuroraBackground from "@/components/atmosphere/AuroraBackground";
import HomeBento from "./HomeBento";
import type { PostMeta } from "@/lib/posts";
import type { ProjectGroupMeta } from "@/lib/projects";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      delayChildren: 0.5,
    },
  },
};

const leftItemVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.9,
      ease: [0.25, 0.46, 0.45, 0.94] as const,
    },
  },
};

export default function Hero({
  posts,
  projects,
}: {
  posts: PostMeta[];
  projects: ProjectGroupMeta[];
}) {
  return (
    <section className="relative min-h-screen w-full overflow-hidden">
      {/* Layer 0: Deep gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #08080d 0%, #0a0a12 40%, #06060c 100%)",
        }}
      />

      {/* Layer 0.5: Aurora background — slow-flowing gradients */}
      <AuroraBackground intensity={1} />

      {/* Layer 1: Dot grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 65% 55% at 50% 45%, transparent 35%, rgba(0,0,0,0.7) 70%, rgba(0,0,0,1) 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 65% 55% at 50% 45%, transparent 35%, rgba(0,0,0,0.7) 70%, rgba(0,0,0,1) 100%)",
        }}
      />

      {/* Layer 2: Scan lines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.005) 2px, rgba(255,255,255,0.005) 4px)",
        }}
      />

      {/* Layer 3: Blue-purple radial glow — top-right */}
      <div
        className="absolute pointer-events-none"
        style={{
          zIndex: 1,
          top: "-30%",
          right: "-15%",
          width: "70%",
          height: "70%",
          background:
            "radial-gradient(circle at center, rgba(99, 102, 241, 0.05) 0%, transparent 70%)",
        }}
      />

      {/* Layer 4: Purple radial glow — bottom-left */}
      <div
        className="absolute pointer-events-none"
        style={{
          zIndex: 1,
          bottom: "-20%",
          left: "-10%",
          width: "60%",
          height: "60%",
          background:
            "radial-gradient(circle at center, rgba(139, 92, 246, 0.04) 0%, transparent 70%)",
        }}
      />

      {/* Layer 5: Center ambient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background:
            "radial-gradient(ellipse 60% 40% at 50% 45%, rgba(255,255,255,0.01) 0%, transparent 100%)",
        }}
      />

      {/* Layer 6: CSS Mouse glow — GPU-composited */}
      <MouseGlow />

      {/* Layer 7: Particle system */}
      <ParticleBackground />

      {/* Layer 8: Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 10,
          background:
            "radial-gradient(ellipse 70% 50% at 50% 50%, transparent 40%, rgba(0,0,0,0.5) 100%)",
        }}
      />

      {/* Layer 9: Grain */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.013]"
        style={{
          zIndex: 11,
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='1'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
        }}
      />

      <HomeBento posts={posts} projects={projects} />
    </section>
  );
}
