"use client";

import { useEffect, useId, useState } from "react";
import ArticleImage from "./ArticleImage";
import CodeBlock from "./CodeBlock";

async function loadMermaid() {
  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    suppressErrorRendering: true,
    theme: "dark",
    fontFamily: "Microsoft YaHei, sans-serif",
    htmlLabels: false,
    themeVariables: {
      background: "#101523",
      primaryColor: "#202c49",
      primaryBorderColor: "#8da8ed",
      primaryTextColor: "#e6ecff",
      lineColor: "#9baff5",
    },
  });
  return mermaid;
}

let renderer: ReturnType<typeof loadMermaid> | undefined;

export default function Diagram({ source }: { source: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let objectUrl = "";
    setFailed(false);
    setUrl("");
    renderer ??= loadMermaid();
    renderer.then((mermaid) => mermaid.render("diagram" + id, source))
      .then(({ svg }) => {
        if (disposed) return;
        objectUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [source, id]);

  if (failed) {
    return (
      <div>
        <p role="status">图表渲染失败，请检查 Mermaid 语法。</p>
        <CodeBlock language="mermaid"><code>{source}</code></CodeBlock>
      </div>
    );
  }
  return (
    <div className="diagram">
      {url ? <ArticleImage src={url} alt="Mermaid 图表" /> : <span role="status">正在绘制图表…</span>}
    </div>
  );
}
