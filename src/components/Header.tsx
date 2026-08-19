"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BarChart3, LayoutDashboard, Menu, Upload, X } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/upload", label: "Upload Data" },
  { href: "/reports", label: "Bandingkan Periode" },
  { href: "/explorer", label: "Data Explorer" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5 focus-ring rounded-lg">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent-500)] to-[var(--accent-700)] shadow-[var(--shadow-glow)] transition-transform group-hover:scale-105">
            <BarChart3 className="h-4.5 w-4.5 text-white" strokeWidth={2.4} />
          </span>
          <span className="font-display text-[15px] font-bold tracking-tight text-[var(--foreground)]">
            Mil Digital
            <span className="ml-1.5 font-sans text-xs font-medium text-[var(--muted)]">Report</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="focus-ring relative rounded-full px-4 py-2 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--accent-700)]"
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-[var(--accent-50)]"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className={`relative z-10 ${active ? "text-[var(--accent-700)]" : ""}`}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/reports" className="btn-secondary">
            <LayoutDashboard className="h-4 w-4" />
            Lihat Report
          </Link>
          <Link href="/upload" className="btn-primary">
            <Upload className="h-4 w-4" />
            Upload Data
          </Link>
        </div>

        <button
          className="focus-ring rounded-lg p-2 text-[var(--foreground)] md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Buka menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-[var(--border)] bg-white md:hidden"
        >
          <div className="flex flex-col gap-1 px-4 py-3">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  pathname === item.href ? "bg-[var(--accent-50)] text-[var(--accent-700)]" : "text-[var(--muted)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </header>
  );
}
