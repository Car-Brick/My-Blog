"use client";

import SearchDialog from "./SearchDialog";
import { useCallback, useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

const NAV_ITEMS = [
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "Interview", href: "/interview" },
] as const;

export default function Navbar() {
  const pathname = usePathname() ?? "";
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  const lastScrollY = useRef(0);

  // ── Scroll detection ──────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 30);
      // Hide when scrolling down (past 80px), show when scrolling up
      if (currentY > 80) {
        setHidden(currentY > lastScrollY.current);
      } else {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeMenu = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeMenu);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeMenu);
    };
  }, [mobileOpen]);

  // ── Close mobile menu on route change ──────────────────────────
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // ── Active check ───────────────────────────────────────────────
  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <>
      {/* ── Navbar ──────────────────────────────────────────────── */}
      <header
        className={[
          "fixed top-0 inset-x-0 z-50 flex h-[var(--nav-height)] items-center transition-transform duration-300 focus-within:translate-y-0",
          hidden && !mobileOpen ? "-translate-y-full" : "translate-y-0",
          scrolled
            ? "bg-[#08080d]/75 backdrop-blur-xl border-b border-white/[0.06]"
            : "bg-[#08080d]/25 backdrop-blur-[3px] border-b border-white/[0.02]",
        ].join(" ")}
      >
        <nav className="site-width flex items-center justify-between" aria-label="主导航">
          <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-80">
            <Image
              src="/logo.jpg"
              alt=""
              priority
              width={46}
              height={46}
              className="size-11 rounded-full object-cover invert mix-blend-screen"
            />
            <span className="text-lg font-semibold tracking-[0.18em]">车专</span>
          </Link>
          <ul className="ml-auto hidden md:flex items-center gap-8">
            {NAV_ITEMS.map(({ label, href }) => {
              const active = isActive(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "relative inline-flex items-center py-2 text-sm font-medium transition-colors duration-200",
                      active
                        ? "text-white/90"
                        : "text-secondary hover:text-white",
                    ].join(" ")}
                  >
                    {label}
                    {active && (
                      <motion.span
                        layoutId="nav-active-dot"
                        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent"
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                        }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <SearchDialog onOpen={closeMobile} />
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden relative z-60 -mr-2 size-11 flex flex-col items-center justify-center gap-[5px]"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "关闭导航" : "打开导航"}
          >
            <motion.span
              animate={
                mobileOpen ? { rotate: 45, y: 5.5 } : { rotate: 0, y: 0 }
              }
              transition={{ duration: 0.2 }}
              className="block w-[18px] h-px bg-white/55"
            />
            <motion.span
              animate={
                mobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }
              }
              transition={{ duration: 0.15 }}
              className="block w-[18px] h-px bg-white/55"
            />
            <motion.span
              animate={
                mobileOpen ? { rotate: -45, y: -5.5 } : { rotate: 0, y: 0 }
              }
              transition={{ duration: 0.2 }}
              className="block w-[18px] h-px bg-white/55"
            />
          </button>
        </nav>
      </header>

      {/* ── Mobile overlay ──────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 overscroll-contain md:hidden"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-[#08080d]/85 backdrop-blur-xl"
              onClick={() => setMobileOpen(false)}
            />

            {/* Links */}
            <nav className="relative z-10 flex flex-col items-center justify-center h-full gap-2">
              {NAV_ITEMS.map(({ label, href }, i) => {
                const active = isActive(href);
                return (
                  <motion.div
                    key={href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{
                      delay: 0.06 * i,
                      duration: 0.3,
                      ease: "easeOut",
                    }}
                  >
                    <Link
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={[
                        "text-xl font-medium tracking-tight py-2 transition-colors duration-300",
                        active
                          ? "text-white"
                          : "text-secondary hover:text-white",
                      ].join(" ")}
                    >
                      {label}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
