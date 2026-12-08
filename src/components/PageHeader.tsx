"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface PageTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  accentTitle,
  description,
  breadcrumbLabel,
  action,
  tabs,
  activeTab,
  onTabChange,
}: {
  eyebrow: string;
  title: string;
  accentTitle: string;
  description: string;
  breadcrumbLabel: string;
  action?: React.ReactNode;
  tabs?: PageTabItem[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
}) {
  return (
    <div className="no-print bg-gradient-to-b from-[#EEF9FB] via-[#F6FCFD] to-white pt-7 pb-8 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
        {/* Accessible Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"
        >
          <Link href="/" className="hover:text-[#0E909C] transition">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="text-[#0E909C]">{breadcrumbLabel}</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#0E909C]">
              {eyebrow}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F2937] leading-tight">
              {title}{" "}
              <span className="text-[#0E909C]">{accentTitle}</span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {description}
            </p>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>

        {/* Modern Segmented Pill Bar */}
        {tabs && tabs.length > 0 && onTabChange && (
          <div
            role="tablist"
            className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/70"
          >
            {tabs.map((item) => {
              const active = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(item.id)}
                  className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
                    active
                      ? "bg-white text-[#0E909C] shadow-xs ring-1 ring-slate-200/70"
                      : "text-slate-600 hover:text-[#0F2937] hover:bg-white/60"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
