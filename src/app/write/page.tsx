import { cookies, headers } from "next/headers";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { authorConfigured, authorCookie, hasAuthorSession } from "@/lib/author";
import { loginDelay } from "@/lib/login-limit";
import { getBlogModules } from "@/lib/posts";
import { writingEnvironment } from "@/lib/publishing";
import Editor from "./Editor";
import LoginForm from "./LoginForm";
import "./write.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "写作 — 车专", robots: { index: false } };

export default async function WritePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const token = (await cookies()).get(authorCookie)?.value;
  if (!hasAuthorSession(token)) {
    const { error } = await searchParams;
    const configured = authorConfigured();
    const delay = configured ? await loginDelay(await headers(), "status").catch(() => null) : 0;
    return (
      <main className="page-main site-width writer">
        <section className="writer-login home-panel">
          <h1><LockKeyhole size={20} aria-hidden />站长登录</h1>
          <div className="p-6 sm:p-8">
            {configured ? (
              <LoginForm delay={delay ?? 0} error={delay === null ? "unavailable" : error} />
            ) : <p className="text-sm text-secondary">写作中心暂未开放。</p>}
            <Link href="/blog" className="mt-5 inline-flex items-center gap-2 text-sm text-secondary hover:text-accent">
              <ArrowLeft size={15} aria-hidden />返回博客
            </Link>
          </div>
        </section>
      </main>
    );
  }
  return <Editor environment={writingEnvironment} modules={(await getBlogModules()).map((item) => item.name)} />;
}
