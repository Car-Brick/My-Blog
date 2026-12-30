"use client";

import { useEffect, useState } from "react";

export default function LoginForm({ delay, error }: { delay: number; error?: string }) {
  const [remaining, setRemaining] = useState(delay);

  useEffect(() => {
    if (!delay) return;
    const unlockAt = Date.now() + delay * 1000;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((unlockAt - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [delay]);

  const locked = remaining > 0;
  return (
    <form action="/api/author" method="post" className="grid gap-5">
      <input type="hidden" name="username" value="车专" autoComplete="username" />
      <label>站长密钥
        <input type="password" name="key" required disabled={locked}
          autoComplete="current-password" placeholder="输入密钥进入写作中心" />
      </label>
      {locked ? (
        <p className="text-sm text-amber-200">
          密钥连续输错 5 次，请在 <span role="timer" className="tabular-nums">
            {Math.floor(remaining / 60)} 分 {remaining % 60} 秒
          </span> 后重试。
        </p>
      ) : error === "unavailable" ? (
        <p role="alert" className="text-sm text-amber-200">暂时无法验证登录，请稍后重试。</p>
      ) : error === "login" && (
        <p role="alert" className="text-sm text-red-300">密钥有误，请重新输入。</p>
      )}
      <button type="submit" disabled={locked} className="writer-primary">进入写作中心</button>
    </form>
  );
}
