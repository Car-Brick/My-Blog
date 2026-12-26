import type { CatalogEntry } from "./catalog";

export function searchCatalog(entries: CatalogEntry[], query: string) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = [];
  for (const item of entries) {
    const title = item.title.toLowerCase();
    const labels = [item.section, ...item.tags].join(" ").toLowerCase();
    const body = item.text.toLowerCase();
    let score = 0;
    let offset = -1;
    for (const term of terms) {
      if (title.includes(term)) score += 5;
      else if (labels.includes(term)) score += 3;
      else if (body.includes(term)) {
        if (offset === -1) offset = body.indexOf(term);
        score += 1;
      } else {
        score = -1;
        break;
      }
    }
    if (score < 0) continue;
    const start = Math.max(0, offset - 20);
    const snippet = item.text.slice(start, start + 110).replace(/[#*`>]/g, "").replace(/\s+/g, " ").trim();
    results.push({ href: item.href, title: item.title, section: item.section, score, snippet });
  }
  return results.sort((a, b) => b.score - a.score);
}
