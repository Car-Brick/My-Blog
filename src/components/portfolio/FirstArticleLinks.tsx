"use client";

import { useEffect } from "react";

// Before project overviews, shared section links and reading positions used the project URL.
export default function FirstArticleLinks({ slug }: { slug: string }) {
  useEffect(() => {
    const articlePath = location.pathname.replace(/\/$/, "") + "/" + encodeURIComponent(slug);
    const previousKey = "reading:" + location.pathname;
    const articleKey = "reading:" + articlePath;
    try {
      const position = localStorage.getItem(previousKey);
      if (position !== null) {
        if (!localStorage.getItem(articleKey)) localStorage.setItem(articleKey, position);
        localStorage.removeItem(previousKey);
      }
    } catch { /* Storage is optional. */ }

    if (/^#section-\d+$/.test(location.hash)) {
      location.replace(articlePath + location.hash);
    }
  }, [slug]);

  return null;
}
