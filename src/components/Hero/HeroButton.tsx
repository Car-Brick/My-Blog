import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

interface HeroButtonProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}

export default function HeroButton({ href, children, variant = "primary" }: HeroButtonProps) {
  const primary = variant === "primary";
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-medium transition-colors sm:px-6 ${
        primary
          ? "border-transparent bg-slate-100 text-slate-950 hover:bg-indigo-200"
          : "border-white/25 bg-black/20 text-white hover:border-white/50 hover:bg-white/10"
      }`}
    >
      {children}
      {primary && <ArrowRight className="size-4" aria-hidden />}
    </Link>
  );
}
