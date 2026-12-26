export function readingStats(markdown: string) {
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^```.*$/gm, "");
  // Count each Han character and each contiguous Latin word once.
  const count = text.match(/\p{Script=Han}|[\p{Script=Latin}\p{N}]+/gu)?.length ?? 0;
  return { count, minutes: Math.ceil(count / 350) };
}

export function parseTags(value: unknown): string[] {
  const values = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,，、·]/) : [];
  const tags = values.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.trim());
  return [...new Set(tags.filter(Boolean))];
}

export type MarkdownDate = string | Date | (string | Date)[];

export function normalizeDate(value?: MarkdownDate) {
  const dates = Array.isArray(value) ? value : [value];
  return dates.map((item) => {
    if (item instanceof Date) return item.toISOString().slice(0, 10);
    if (typeof item !== "string") return "";
    return item.replace(/-(\d)(?=-|$)/g, "-0$1");
  }).filter(Boolean).join(" / ");
}
