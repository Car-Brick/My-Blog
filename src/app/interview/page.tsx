import Link from "next/link";
import { getAllInterviews } from "@/lib/interviews";
import PageShell from "@/components/PageShell";
import InterviewAtmosphere from "@/components/atmosphere/InterviewAtmosphere";

export const dynamic = "force-dynamic";

export default function InterviewPage() {
  const entries = getAllInterviews();

  return (
    <InterviewAtmosphere>
      <PageShell theme="interview" title="面试经历" titleEn="Interview">
        {entries.length === 0 ? (
          <p className="text-secondary text-sm">
            暂无面试记录。在{" "}
            <code className="text-white/50 font-mono text-xs bg-white/[0.04] px-1.5 py-0.5 rounded">
              content/interview/
            </code>{" "}
            中添加 Markdown 文件即可。
          </p>
        ) : (
          <div className="ml-1">
            {entries.map((entry) => (
              <Link
                key={entry.slug}
                href={`/interview/${entry.slug}`}
                className="timeline-entry group block py-4"
              >
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h2 className="text-white/95 font-semibold text-lg group-hover:text-accent transition-colors duration-300">
                    {entry.company}
                  </h2>
                  <span className="text-white/20 text-xs">/</span>
                  <span className="text-xs text-secondary font-mono tracking-wide">
                    {entry.role}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {entry.date && <span className="text-xs text-muted font-mono">{entry.date}</span>}
                  {entry.outcome && (
                    <span className="text-xs px-1.5 py-0.5 rounded border border-white/[0.06] text-secondary">
                      {entry.outcome}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </PageShell>
    </InterviewAtmosphere>
  );
}
