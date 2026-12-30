import type { NextApiRequest, NextApiResponse } from "next";
import { authorCookie, hasAuthorSession, sameOrigin } from "@/lib/author";
import { changeWriting, listWriting, openWriting, parseChange } from "@/lib/publishing";
import { draftId } from "@/lib/writing";

export const config = { api: { bodyParser: { sizeLimit: "2mb" } } };

export default async function publish(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  if (!hasAuthorSession(req.cookies[authorCookie])) {
    return res.status(401).json({ error: "请重新登录写作中心。" });
  }
  try {
    if (req.method === "GET") {
      const { id } = req.query;
      if (id === undefined) return res.json({ entries: await listWriting() });
      if (typeof id !== "string" || !draftId.test(id)) return res.status(400).json({ error: "编号无效。" });
      const item = await openWriting(id);
      return item ? res.json(item) : res.status(404).json({ error: "内容已删除，请刷新列表。" });
    }
    if (req.method !== "POST") return res.status(405).end();
    if (!sameOrigin(req.headers.origin, req.headers.host) ||
        req.headers["content-type"]?.split(";")[0] !== "application/json") {
      return res.status(403).json({ error: "请通过本站写作页提交。" });
    }
    let change;
    try {
      change = parseChange(req.body);
    } catch (error) {
      return res.status(400).json({ error: error instanceof Error ? error.message : "请检查草稿格式。" });
    }
    const result = await changeWriting(change);
    if (result === "conflict") {
      return res.status(409).json({ error: "云端版本已变化。请先下载当前内容备份，再从「我的文章」重新打开。" });
    }
    return res.json({ entry: result === "deleted" ? null : result });
  } catch {
    return res.status(503).json({ error: "无法确认云端状态，请稍后重试或下载备份。" });
  }
}
