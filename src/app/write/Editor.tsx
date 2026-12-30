"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Archive, ArrowLeft, Bold, CodeXml, Download, Eye, FileUp, Heading2, ImagePlus,
  Link2, List, LogOut, PenLine, Quote, Send, X,
} from "lucide-react";
import { readingStats } from "@/lib/reading";
import {
  categories, downloadCopy, importDraft, maxImportBytes, newDraft, preparePublication,
  type Draft, type WritingAction, type WritingEntry,
} from "@/lib/writing";

const storageKey = "writing:draft:v1";
const tools = [
  { icon: Heading2, name: "二级标题", before: "## ", after: "", sample: "小标题" },
  { icon: Bold, name: "加粗", before: "**", after: "**", sample: "重点" },
  { icon: Quote, name: "引用", before: "> ", after: "", sample: "引文" },
  { icon: List, name: "列表", before: "- ", after: "", sample: "列表项" },
  { icon: CodeXml, name: "代码块", before: "```\n", after: "\n```", sample: "代码" },
  { icon: Link2, name: "链接", before: "[", after: "](https://)", sample: "链接文字" },
  { icon: ImagePlus, name: "图片链接", before: "![", after: "](https://)", sample: "图片描述" },
];

type Props = { environment: string; modules: string[] };
type Workspace = { draft: Draft; entry?: WritingEntry; dirty: boolean };
type OpenArticle = { entry: WritingEntry; draft: Draft };

function status(entry: WritingEntry) {
  if (!entry.href) return "云端草稿";
  return entry.hasDraft ? "已发布 · 有新草稿" : "已发布";
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export default function Editor({ environment, modules }: Props) {
  const [workspace, setWorkspace] = useState<Workspace>();
  const { draft, entry, dirty } = workspace ?? {};
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [entries, setEntries] = useState<WritingEntry[]>([]);
  const [label, setLabel] = useState("");
  const library = useRef<HTMLDialogElement>(null);
  const site = environment === "production" ? "正式站" : environment === "development" ? "本地站" : "预览站";
  const file = useRef<HTMLInputElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    async function checkSession() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/author", { cache: "no-store" });
        if (response.status === 401 && saved) window.location.replace("/write");
      } catch { /* A temporary network failure should not interrupt drafting. */ }
    }
    // A restored page or a second tab may outlive the session that opened it.
    window.addEventListener("pageshow", checkSession);
    document.addEventListener("visibilitychange", checkSession);
    const timer = window.setInterval(checkSession, 60000);
    return () => {
      window.removeEventListener("pageshow", checkSession);
      document.removeEventListener("visibilitychange", checkSession);
      window.clearInterval(timer);
    };
  }, [saved]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      const previous = stored && JSON.parse(stored);
      // Older browsers saved the draft directly, before cloud revisions existed.
      const restored = previous?.draft ? previous : { draft: previous, dirty: true };
      if (typeof restored.draft?.content === "string" && categories.includes(restored.draft.category)) {
        setWorkspace(restored);
        return;
      }
    } catch { setSaved(false); }
    setWorkspace({ draft: newDraft(), dirty: false });
  }, []);

  function remember(next: Workspace) {
    setWorkspace(next);
    setError("");
    setNotice("");
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(true);
    } catch { setSaved(false); }
  }

  function save(next: Draft) {
    remember({ draft: next, entry, dirty: true });
  }

  function canReplace() {
    return !dirty || confirm("当前修改只保存在此浏览器。放弃修改并切换文章？");
  }

  function startNext() {
    if (!canReplace()) return;
    setPreview(false);
    remember({ draft: newDraft(), dirty: false });
  }

  function insert(tool: typeof tools[number]) {
    const area = editor.current;
    if (!area || !draft) return;
    const start = area.selectionStart;
    const selected = area.value.slice(start, area.selectionEnd) || tool.sample;
    const block = !tool.after || tool.before.includes("\n");
    const needsLine = block && start > 0 && area.value[start - 1] !== "\n";
    const before = (needsLine ? "\n" : "") + tool.before;
    area.setRangeText(before + selected + tool.after);
    save({ ...draft, content: area.value });
    area.focus();
    area.setSelectionRange(start + before.length, start + before.length + selected.length);
  }

  async function importFile(upload?: File) {
    if (!draft || !upload) return;
    if (upload.size > maxImportBytes) return setError("请选择正文在 512 KB 以内的 Markdown 或文本文件。");
    if (!canReplace()) return;
    setPending(true);
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(await upload.arrayBuffer());
      const imported = importDraft(text, upload.name, draft.category);
      // Keep the revision guard when restoring a backup over the open post.
      const original = entry?.id === imported.id ? entry : undefined;
      remember({ draft: imported, entry: original, dirty: true });
      setPreview(false);
    } catch { setError("导入失败，请检查文件大小、UTF-8 编码和 YAML 格式。"); }
    finally { setPending(false); }
  }

  function prepare(action: "download" | "publish") {
    if (!draft) return;
    try {
      setError("");
      if (action === "download") {
        const article = downloadCopy(draft);
        download(new Blob([article.markdown], { type: "text/markdown;charset=utf-8" }), article.filename);
        return;
      }
      setLabel(preparePublication(draft).label);
      dialog.current?.showModal();
    } catch (err) { setError((err as Error).message); }
  }

  async function request<T>(query = "", body?: object): Promise<T | undefined> {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/publish" + query, {
        cache: "no-store",
        ...(body && {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
        }),
      });
      if (response.status === 401 && saved) {
        window.location.replace("/write");
        return;
      }
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "请稍后重试。");
        return;
      }
      return result;
    } catch { setError("无法确认云端状态，请检查网络后重试。"); }
    finally { setPending(false); }
  }

  async function showLibrary() {
    setEntries([]);
    library.current?.showModal();
    const result = await request<{ entries: WritingEntry[] }>();
    if (result) setEntries(result.entries);
  }

  async function exportBackup() {
    setExporting(true);
    setError("");
    try {
      const response = await fetch("/api/backup", { method: "POST", cache: "no-store" });
      if (response.status === 401) return setError("登录已过期，请重新登录后下载。");
      if (!response.ok || response.headers.get("content-type") !== "application/zip") {
        throw new Error("Backup unavailable");
      }
      const archive = await response.blob();
      const time = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
      download(archive, "blog-" + environment + "-" + time + "Z.zip");
    } catch {
      setError("备份失败，云端内容可能正在更新，请稍后重试。");
    } finally {
      setExporting(false);
    }
  }

  async function edit(id: string) {
    if (!canReplace()) return;
    const result = await request<OpenArticle>("?id=" + id);
    if (!result) return;
    remember({ draft: result.draft, entry: result.entry, dirty: false });
    setPreview(false);
    library.current?.close();
  }

  async function submit(action: WritingAction) {
    if (!draft || pending) return;
    if (action === "delete" && !confirm("从" + site + "删除公开版本和草稿？此前的备份仍会保留。")) return;
    if (action === "withdraw" && !confirm("撤回后读者将无法查看，云端保留最新草稿。确定撤回？")) return;
    const result = await request<{ entry: WritingEntry | null }>("", {
      action, id: draft.id, revision: entry?.revision ?? "",
      draft: action === "publish" || action === "draft" ? draft : undefined,
    });
    if (!result) return;
    dialog.current?.close();
    if (!result.entry) {
      remember({ draft: newDraft(), dirty: false });
      setPreview(false);
      setNotice("已删除");
      return;
    }
    remember({ draft, entry: result.entry, dirty: action === "withdraw" && Boolean(dirty) });
    if (action === "publish") setNotice("已发布到" + site);
    if (action === "draft") setNotice(result.entry.href ? "已存云端草稿，读者仍看到原文" : "已保存云端草稿");
    if (action === "withdraw") setNotice("已撤回，只有你可以查看");
  }

  if (!draft) return <main className="page-main site-width text-secondary">正在打开草稿…</main>;
  const moment = draft.category === "片刻";
  const { count, minutes } = readingStats(draft.content);
  const publishText = (entry?.href ? "更新到" : "发布到") + site;
  const fields = (field: keyof Draft) => ({
    value: draft[field],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      save({ ...draft, [field]: event.target.value }),
  });

  return (
    <main className="page-main site-width writer">
      <header className="writer-heading" inert={pending}>
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-secondary hover:text-white">
          <ArrowLeft size={16} aria-hidden />博客
        </Link>
        <h1 className="text-2xl font-semibold">写作</h1>
        <button type="button" onClick={showLibrary}>我的文章</button>
        <button type="button" onClick={startNext}><PenLine size={15} />新建</button>
        <div className="writer-actions">
          <input hidden ref={file} type="file" accept=".md,.markdown,.txt" aria-label="导入文章"
            onChange={(event) => { importFile(event.target.files?.[0]); event.target.value = ""; }} />
          <button type="button" onClick={() => file.current?.click()} title="导入 Markdown 或文本文件">
            <FileUp size={16} aria-hidden />导入
          </button>
          <button type="button" onClick={() => prepare("download")} title="下载 Markdown 文件">
            <Download size={16} aria-hidden />下载
          </button>
          <form action="/api/author" method="post" onSubmit={(event) => {
            if (!saved && !confirm("草稿尚未保存，确定退出吗？")) event.preventDefault();
          }}>
            <button type="submit" name="action" value="logout" aria-label="退出登录" title="退出登录">
              <LogOut size={16} aria-hidden /><span className="logout-text">退出登录</span>
            </button>
          </form>
        </div>
      </header>
      <div className="writer-grid" inert={pending}>
        <section className="home-panel writer-paper">
          <div className="writer-tools">
            <div className="writer-tabs">
              <button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}><PenLine size={15} />编辑</button>
              <button type="button" aria-pressed={preview} onClick={() => setPreview(true)}><Eye size={16} />预览</button>
            </div>
            {!preview && <div className="writer-format">
              {tools.map((tool) => (
                <button type="button" key={tool.name} title={tool.name} aria-label={tool.name} onClick={() => insert(tool)}>
                  <tool.icon size={17} aria-hidden />
                </button>
              ))}
            </div>}
          </div>
          <div className="writer-sheet">
            {!moment && (preview
              ? <h2 className="writer-title break-all">{draft.title}</h2>
              : <input className="writer-title" aria-label="文章标题" placeholder="文章标题"
                  maxLength={120} {...fields("title")} />)}
            {preview ? (
              <div className="prose-custom">
                {!moment && draft.summary && <p className="text-secondary">{draft.summary}</p>}
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{draft.content || "还没有正文"}</ReactMarkdown>
              </div>
            ) : (
              <textarea ref={editor} aria-label="正文" placeholder={moment ? "记下这一刻…" : "从这里开始写，支持 Markdown…"}
                {...fields("content")} />
            )}
          </div>
          <footer className="writer-foot">
            <span>{count} 字 · 约 {minutes} 分钟</span>
            <span className={saved ? "" : "text-amber-300"}>{saved
              ? (draft.content || draft.title ? "草稿已存至此浏览器" : "草稿自动保存在此浏览器")
              : "无法自动保存，请下载备份"}</span>
          </footer>
        </section>
        <aside className="home-panel writer-settings">
          <h2 className="flex items-center justify-between">发布设置
            <span className="text-sm font-normal text-secondary">{entry ? status(entry) : site}</span>
          </h2>
          <div className="writer-options">
            <div className="writer-tabs" role="group" aria-label="发布栏目">
              {categories.map((category) => (
                <button key={category} type="button" aria-pressed={draft.category === category}
                  onClick={() => save({ ...draft, category })}>{category}</button>
              ))}
            </div>
            {draft.category === "技术" && <label>专栏
              <input list="modules" maxLength={40} placeholder="技术随笔" {...fields("module")} />
              <datalist id="modules">{modules.map((name) => <option key={name} value={name} />)}</datalist>
            </label>}
            {!moment && <label>专题
              <input maxLength={40} placeholder={draft.category === "生活" ? "随笔小记" : draft.module || "技术随笔"} {...fields("topic")} />
            </label>}
            <label>标签<input maxLength={200} placeholder="用逗号分隔" {...fields("tags")} /></label>
            {!moment && <label>摘要<textarea rows={3} maxLength={500} placeholder="在列表中展示的简介" {...fields("summary")} /></label>}
            <label>发布日期
              <input type={moment ? "datetime-local" : "date"} value={moment ? draft.date : draft.date.slice(0, 10)}
                onChange={(event) => save({ ...draft, date: moment ? event.target.value : event.target.value + (draft.date.slice(10) || "T00:00") })} />
            </label>
            {error && !dialog.current?.open && !library.current?.open &&
              <p role="alert" className="text-sm text-red-300">{error}</p>}
            <div className="grid gap-2">
              <button type="button" className="writer-primary" onClick={() => prepare("publish")}>
                <Send size={16} aria-hidden />{publishText}
              </button>
              <button type="button" className="border border-white/15" onClick={() => submit("draft")}>
                保存云端草稿
              </button>
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-accent" role="status">
                <span>{pending ? "正在处理…" : notice}</span>
                {entry?.href && <a className="underline underline-offset-4" href={entry.href}>查看原文</a>}
              </div>
              {entry && <div className="flex justify-center border-t border-white/10 pt-2">
                {entry.href && <button type="button" onClick={() => submit("withdraw")}>撤回发布</button>}
                <button type="button" onClick={() => submit("delete")}><span className="text-red-300">删除</span></button>
              </div>}
            </div>
          </div>
        </aside>
      </div>
      <dialog ref={dialog} aria-label="确认发布" onCancel={(event) => { if (pending) event.preventDefault(); }}
        onClose={() => setError("")}>
        <form onSubmit={(event) => { event.preventDefault(); submit("publish"); }}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">{publishText}</h2>
            <button type="button" disabled={pending} aria-label="关闭" onClick={() => dialog.current?.close()}><X size={18} /></button>
          </div>
          <p className="my-4 break-all">{label}</p>
          <p>{site === "正式站" ? "确认后所有读者都可以看到这次发布的内容。" : "仅在" + site + "可见。正式发布请登录正式站写作。"}</p>
          <button type="submit" disabled={pending} className="writer-primary mt-6 w-full">
            {pending ? "正在提交…" : "确认" + publishText}
          </button>
          {error && <p className="mt-4 text-red-300" role="alert">{error}</p>}
        </form>
      </dialog>
      <dialog ref={library} aria-label="我的文章" className="writer-library"
        onCancel={(event) => { if (pending || exporting) event.preventDefault(); }} onClose={() => setError("")}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">我的文章 · {site}</h2>
          <button type="button" disabled={pending || exporting} aria-label="关闭" onClick={() => library.current?.close()}><X size={18} /></button>
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-3 border-b border-white/10 pb-4">
          <button type="button" className="border border-white/15" onClick={exportBackup}
            disabled={pending || exporting}>
            <Archive size={16} aria-hidden />{exporting ? "正在打包…" : "下载备份 ZIP"}
          </button>
          <span className="text-xs text-secondary">包含已发布内容和云端草稿</span>
          {dirty && <span className="w-full text-xs text-amber-200">当前修改仅在浏览器中，先保存云端草稿才能加入备份。</span>}
        </div>
        {error && <p className="text-red-300" role="alert">{error}</p>}
        {pending && <p role="status">正在读取…</p>}
        {!error && !pending && !entries.length && <p className="text-secondary">还没有在{site}保存或发布过内容。</p>}
        <ul className="divide-y divide-white/10">
          {entries.map((item) => (
            <li key={item.id}>
              <button type="button" disabled={pending || exporting} onClick={() => edit(item.id)}>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <span className="shrink-0 text-xs text-secondary">{item.category} · {status(item)}</span>
              </button>
            </li>
          ))}
        </ul>
      </dialog>
    </main>
  );
}
