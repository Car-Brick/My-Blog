import { dump, JSON_SCHEMA, load } from "js-yaml";
import { parseTags } from "./reading";

export const categories = ["技术", "生活", "片刻"] as const;
export const maxBytes = 512 * 1024;
// Backups include frontmatter in addition to a full-sized draft body.
export const maxImportBytes = maxBytes + 16 * 1024;
export const draftId = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;

export interface WritingEntry {
  id: string;
  revision: string;
  label: string;
  category: Draft["category"];
  href: string;
  hasDraft: boolean;
  savedAt: number;
}

export type WritingAction = "draft" | "publish" | "withdraw" | "delete";

export interface Draft {
  id: string;
  category: typeof categories[number];
  title: string;
  summary: string;
  module: string;
  topic: string;
  tags: string;
  content: string;
  date: string;
}

export function newDraft(): Draft {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return {
    id: crypto.randomUUID(),
    date: local.toISOString().slice(0, 16),
    category: "技术", title: "", summary: "", module: "", topic: "", tags: "", content: "",
  };
}

export function importDraft(text: string, name: string, category: Draft["category"]) {
  let content = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const header = content.match(/^---[ \t]*\n([\s\S]*?)^---[ \t]*$(?:\n)?/m);
  let data: Record<string, unknown> = {};
  if (header?.index === 0) {
    const parsed = load(header[1], { schema: JSON_SCHEMA });
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      data = parsed as Record<string, unknown>;
    }
    content = content.slice(header[0].length);
  }
  if (data.writingBackup === 1) {
    // Restore the exact editor fields, including an empty title or a leading H1.
    const { id, category, title, summary, module, topic, tags, date } = data;
    const draft = { id, category, title, summary, module, topic, tags, date, content } as Draft;
    validateDraft(draft);
    return draft;
  }
  if (new TextEncoder().encode(text).length > maxBytes) throw new Error("文件超过 512 KB。");
  const draft = newDraft();
  draft.category = categories.find((value) => value === data.category) ?? category;
  for (const key of ["title", "summary", "module", "topic"] as const) {
    if (typeof data[key] === "string") draft[key] = data[key];
  }
  if (typeof data.date === "string" && /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2})?$/.test(data.date)) {
    draft.date = data.date.length === 10 ? data.date + "T00:00" : data.date.replace(" ", "T");
  }
  draft.tags = parseTags(data.tags).join("，");
  if (draft.category !== "片刻") {
    const heading = content.trimStart().match(/^#\s+(.+?)[ \t]*$/m);
    if (heading?.index === 0 && (!draft.title || draft.title === heading[1])) {
      draft.title = heading[1];
      content = content.trimStart().slice(heading[0].length);
    }
    draft.title ||= name.replace(/\.(md|markdown|txt)$/i, "");
  }
  draft.content = content.trim();
  return draft;
}

export function backupMarkdown({ content, ...fields }: Draft, isDraft: boolean) {
  const header = dump({ writingBackup: 1, draft: isDraft, ...fields }, { forceQuotes: true, lineWidth: -1 });
  return "---\n" + header + "---\n" + content;
}

// Keep folder names portable between the Windows checkout and the deployment.
function folder(value: string) {
  if (/^[._]|[. ]$|[\\/:*?"<>|\x00-\x1f]|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(value) || value.length > 40) {
    throw new Error("专栏和专题请使用 40 字以内的有效文件夹名，避免斜杠和特殊符号。");
  }
  return value;
}

export function validateDraft(draft: Draft) {
  if (!draft || !categories.includes(draft.category) || typeof draft.id !== "string" ||
    !draftId.test(draft.id) || [draft.title, draft.summary, draft.module, draft.topic,
      draft.tags, draft.content].some((field) => typeof field !== "string")) {
    throw new Error("草稿信息无效，请重新导入。");
  }
  const { date } = draft;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date + "Z")) || new Date(date + "Z").toISOString().slice(0, 16) !== date) {
    throw new Error("请填写有效的日期和时间。");
  }
  if (draft.title.length > 120 || draft.summary.length > 500 || draft.tags.length > 200 ||
    draft.module.length > 40 || draft.topic.length > 40) {
    throw new Error("标题最多 120 字，摘要最多 500 字，标签最多 200 字，专栏和专题最多 40 字。");
  }
  if (new TextEncoder().encode(draft.content).length > maxBytes) throw new Error("正文请控制在 512 KB 以内。");
}

export function articleFields(draft: Draft) {
  const category = draft.category;
  if (category === "片刻") throw new Error("片刻没有文章标题。");
  const moduleName = category === "技术" ? folder(draft.module.trim() || "技术随笔") : "";
  return {
    title: draft.title.trim(), slug: "note-" + draft.id, category, date: draft.date.slice(0, 10),
    summary: draft.summary.trim(), module: moduleName,
    topic: folder(draft.topic.trim() || moduleName || "随笔小记"), tags: parseTags(draft.tags),
  } as const;
}

export function preparePublication(draft: Draft) {
  validateDraft(draft);
  const { category, date } = draft;
  const moment = category === "片刻";
  const title = draft.title.trim();
  const body = draft.content.trim();
  if (!moment && !title) throw new Error("请填写文章标题。");
  if (!body) throw new Error("请填写正文。");
  const slug = "note-" + draft.id;
  const metadata = moment
    ? { category, date: date.replace("T", " "), tags: parseTags(draft.tags) }
    : articleFields(draft);
  const yaml = dump(metadata, { forceQuotes: true, lineWidth: -1 });
  const markdown = "---\n" + yaml + "---\n\n" + body + "\n";
  if (new TextEncoder().encode(markdown).length > maxBytes) throw new Error("文件大小请控制在 512 KB 以内。");
  return {
    markdown, filename: slug + ".md",
    href: moment ? "/blog/moments#" + slug : "/blog/" + slug,
    label: moment ? "片刻" : title,
  };
}

export function downloadCopy(draft: Draft) {
  try {
    return preparePublication(draft);
  } catch {
    // A missing title or an unfinished date must not block a local backup.
    const { id, content, ...fields } = draft;
    const header = dump({ ...fields, draft: true }, { forceQuotes: true, lineWidth: -1 });
    return { filename: "draft-" + id + ".md", markdown: "---\n" + header + "---\n\n" + content };
  }
}
