"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";

export default function HeadingLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const url = new URL(window.location.href);
    url.hash = id;
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
    } catch {
      window.prompt("请复制章节链接", url.toString());
    }
  }

  return (
    <button type="button" onClick={copy} className="heading-link"
      aria-label={copied ? "已复制章节链接" : "复制章节链接"} title={copied ? "已复制" : "复制章节链接"}>
      {copied ? <Check size={16} /> : <Link2 size={16} />}
    </button>
  );
}
