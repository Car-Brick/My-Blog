import Article from "@/components/Article";
import { notFound } from "next/navigation";
import { getInterviewBySlug, getAllInterviews } from "@/lib/interviews";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllInterviews().map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const interview = getInterviewBySlug(slug);
  if (!interview) return { title: "Not Found" };
  return {
    title: `${interview.company} — ${interview.role} — Interview`,
  };
}

export default async function InterviewDetailPage({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const entry = getInterviewBySlug(slug);

  if (!entry) notFound();

  const entries = getAllInterviews();
  const index = entries.findIndex((item) => item.slug === slug);
  function link(position: number) {
    const item = entries[position];
    if (item) return { title: item.company, href: `/interview/${item.slug}` };
  }

  return (
    <main className="page-main px-5 sm:px-8">
      <Article
        title={entry.company}
        date={entry.date}
        details={[entry.role, entry.outcome].filter(Boolean).join(" · ")}
        content={entry.content}
        back={{ title: "返回面试列表", href: "/interview" }}
        previous={link(index - 1)}
        next={link(index + 1)}
      />
    </main>
  );
}
