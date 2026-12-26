import type { ReactNode } from "react";

const stamps = { about: "我", projects: "研", blog: "记", interview: "录" };

interface PageShellProps {
  theme: keyof typeof stamps;
  title: string;
  titleEn?: string;
  subtitle?: string;
  children: ReactNode;
}

export default function PageShell({
  theme,
  title,
  titleEn,
  subtitle,
  children,
}: PageShellProps) {
  return (
    <main className="page-main section-page">
      <div className="site-width">
        {/* Page header — bilingual title */}
        <header className={`ink-header ink-${theme}`}>
          <h1 className="text-3xl md:text-[42px] font-bold tracking-tight text-white/90">
            {title}
            {titleEn && (
              <span className="text-muted font-light ml-3 text-[0.7em]">
                / {titleEn}
              </span>
            )}
            <span aria-hidden className="title-seal">{stamps[theme]}</span>
          </h1>
          {subtitle && (
            <p className="mt-5 text-base md:text-lg text-secondary font-light tracking-wide max-w-xl">
              {subtitle}
            </p>
          )}
        </header>

        {/* Page content */}
        {children}
      </div>
    </main>
  );
}
