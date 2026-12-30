import { Zip, ZipDeflate } from "fflate";
import { writingEnvironment, writingSnapshot } from "./publishing";
import { backupMarkdown, type Draft } from "./writing";

function pathFor(copy: Draft, isDraft: boolean) {
  const label = copy.category === "片刻" ? "片刻" : copy.title.trim() || "无标题";
  const title = Array.from(label).slice(0, 40).join("")
    .replace(/[\\/:*?"<>|\p{Cc}\p{Cf}]/gu, "_").trim();
  const folder = (isDraft ? "草稿/" : "") + copy.category;
  return folder + "/" + copy.date.slice(0, 10) + " " + title + " [" + copy.id + "].md";
}

export async function writingArchive(signal: AbortSignal) {
  // Compress one copy at a time. Only serve the archive after every revision
  // has been checked, so an interrupted Redis read cannot produce a partial ZIP.
  const chunks: BlobPart[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) throw error;
    chunks.push(new Uint8Array(chunk));
  });
  const encoder = new TextEncoder();
  let count = 0;
  function add(path: string, text: string) {
    if (++count >= 65535) throw new Error("ZIP entry limit reached");
    const file = new ZipDeflate(path, { level: 4 });
    zip.add(file);
    file.push(encoder.encode(text), true);
    return path;
  }
  function addCopy(copy: Draft | null, isDraft: boolean) {
    return copy && add(pathFor(copy, isDraft), backupMarkdown(copy, isDraft));
  }

  const entries = [];
  for await (const { entry, published, draft } of writingSnapshot()) {
    signal.throwIfAborted();
    entries.push({ ...entry, published: addCopy(published, false), draft: addCopy(draft, true) });
  }
  // Keep this deterministic so an unchanged backup produces no Git commit.
  const manifest = { version: 1, environment: writingEnvironment, entries };
  add("manifest.json", JSON.stringify(manifest, null, 2) + "\n");
  zip.end();
  return new Blob(chunks, { type: "application/zip" });
}
