"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, Heart } from "lucide-react";
import { motion } from "framer-motion";

const LIKED_STORAGE_KEY = "blog_home_liked";

type Stats = {
  views: number;
  likes: number;
};

function formatCount(value: number) {
  return new Intl.NumberFormat("zh-CN").format(value);
}

export default function SiteStats() {
  const [stats, setStats] = useState<Stats>({ views: 0, likes: 0 });
  const [liked, setLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const likedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;
    const hasLiked = localStorage.getItem(LIKED_STORAGE_KEY) === "true";
    likedRef.current = hasLiked;
    setLiked(hasLiked);

    fetch("/api/site-stats", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load site stats");
        return response.json() as Promise<Stats>;
      })
      .then((data) => {
        if (isMounted) setStats(data);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function toggleLike() {
    if (isUpdating || isLoading) return;

    const nextLiked = !likedRef.current;
    const previousLiked = likedRef.current;
    likedRef.current = nextLiked;
    setLiked(nextLiked);
    setStats((current) => ({
      ...current,
      likes: Math.max(0, current.likes + (nextLiked ? 1 : -1)),
    }));
    setIsUpdating(true);

    try {
      const response = await fetch("/api/site-stats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liked: nextLiked }),
      });

      if (!response.ok) throw new Error("Failed to update likes");

      localStorage.setItem(LIKED_STORAGE_KEY, String(nextLiked));
      setStats((await response.json()) as Stats);
    } catch (error) {
      likedRef.current = previousLiked;
      setLiked(previousLiked);
      setStats((current) => ({
        ...current,
        likes: Math.max(0, current.likes + (nextLiked ? -1 : 1)),
      }));
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="flex items-center gap-7 text-sm text-white/35 sm:gap-8 sm:text-base">
      <div
        className="flex min-w-16 items-center gap-2.5"
        aria-label={`${stats.views} 次浏览`}
        title="浏览量"
      >
        <Eye className="size-5 text-white/40 sm:size-[22px]" strokeWidth={1.5} />
        <span className="tabular-nums">
          {isLoading ? "—" : formatCount(stats.views)}
        </span>
      </div>

      <button
        type="button"
        onClick={toggleLike}
        disabled={isLoading || isUpdating}
        className="group flex min-w-16 cursor-pointer items-center gap-2.5 transition-colors hover:text-rose-300/80 disabled:cursor-default"
        aria-label={liked ? "取消点赞" : "点赞"}
        aria-pressed={liked}
        title={liked ? "取消点赞" : "点赞"}
      >
        <motion.span
          key={liked ? "liked" : "unliked"}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 450, damping: 18 }}
          className="flex"
        >
          <Heart
            className={`size-5 transition-colors sm:size-[22px] ${
              liked
                ? "fill-rose-400/80 text-rose-400"
                : "text-white/35 group-hover:text-rose-300/80"
            }`}
            strokeWidth={1.5}
          />
        </motion.span>
        <span className="tabular-nums">
          {isLoading ? "—" : formatCount(stats.likes)}
        </span>
      </button>
    </div>
  );
}
