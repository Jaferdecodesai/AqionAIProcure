'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Building2, Layers, PlusCircle, X } from 'lucide-react';
import type { Taxonomy } from '../types';
import { enabledCategories } from '../lib/taxonomy';

export type AppSection = 'notices' | 'analytics';

interface SidebarProps {
  section: AppSection;
  setSection: (section: AppSection) => void;
  taxonomy: Taxonomy;
  categoryId: string;
  setCategoryId: (id: string) => void;
  emirateId: string;
  setEmirateId: (id: string) => void;
  noticeCount: number;
  categoryCounts: Record<string, number>;
  onOpenRfq: () => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  section,
  setSection,
  taxonomy,
  categoryId,
  setCategoryId,
  emirateId,
  setEmirateId,
  noticeCount,
  categoryCounts,
  onOpenRfq,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const [uaeTime, setUaeTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      setUaeTime(
        new Date().toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Dubai',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const categories = enabledCategories(taxonomy);

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-xs md:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-700/60 shadow-soft flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 flex items-center justify-center shadow-md shadow-amber-500/20 text-white">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-50 tracking-tight">
                aqion<span className="text-amber-400">procure</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                UAE procurement
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 md:hidden"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs text-slate-200">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 block mb-1.5">
              Workspace
            </span>
            <div className="space-y-1">
              <button
                onClick={() => {
                  setSection('notices');
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold transition-all ${
                  section === 'notices'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-slate-200 hover:bg-slate-800/80 hover:text-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4" />
                  Tenders & RFQs
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    section === 'notices'
                      ? 'bg-slate-950/10 text-slate-950'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {noticeCount} sample
                </span>
              </button>

              <button
                onClick={() => {
                  setSection('analytics');
                  setIsMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold transition-all ${
                  section === 'analytics'
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                    : 'text-slate-200 hover:bg-slate-800/80 hover:text-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4" />
                  Sample index
                </span>
              </button>
            </div>
          </div>

          {section === 'notices' && (
            <div>
              <div className="flex items-center justify-between px-3 mb-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Category
                </span>
                {categoryId !== 'all' && (
                  <button
                    onClick={() => setCategoryId('all')}
                    className="text-[10px] text-amber-400 hover:underline font-bold"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="space-y-0.5">
                <FilterRow
                  label="All enabled categories"
                  count={categories.reduce((sum, category) => sum + (categoryCounts[category.id] ?? 0), 0)}
                  selected={categoryId === 'all'}
                  onClick={() => {
                    setCategoryId('all');
                    setIsMobileOpen(false);
                  }}
                />
                {categories.map((category) => (
                  <FilterRow
                    key={category.id}
                    label={category.label}
                    count={categoryCounts[category.id] ?? 0}
                    selected={categoryId === category.id}
                    onClick={() => {
                      setCategoryId(category.id);
                      setIsMobileOpen(false);
                    }}
                  />
                ))}
              </div>
              <p className="px-3 pt-2 text-[10px] text-slate-500 leading-relaxed">
                Turn categories on or off in src/config/taxonomy.json.
              </p>
            </div>
          )}

          {section === 'notices' && (
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 block mb-1.5">
                Emirate
              </span>
              <div className="flex flex-wrap gap-1 px-1">
                <EmirateChip
                  label="All"
                  selected={emirateId === 'all'}
                  onClick={() => {
                    setEmirateId('all');
                    setIsMobileOpen(false);
                  }}
                />
                {taxonomy.emirates.map((emirate) => (
                  <EmirateChip
                    key={emirate.id}
                    label={emirate.label}
                    selected={emirateId === emirate.id}
                    onClick={() => {
                      setEmirateId(emirate.id);
                      setIsMobileOpen(false);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="p-3 bg-slate-800/50 rounded-2xl border border-slate-700/60">
            <button
              onClick={() => {
                setIsMobileOpen(false);
                onOpenRfq();
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-xs transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Draft an RFQ
            </button>
          </div>
        </div>

        <div className="p-3 bg-slate-800/50 border-t border-slate-700/60 space-y-2">
          <div className="bg-slate-900 p-2 rounded-xl border border-slate-700/60 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">UAE time</span>
            <span className="text-xs font-mono font-bold text-amber-300">{uaeTime || '—'}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] px-1 text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Sample data
            </span>
            <span className="font-mono font-semibold text-slate-200">MIT</span>
          </div>
        </div>
      </aside>
    </>
  );
};

function FilterRow({
  label,
  count,
  selected,
  onClick,
}: {
  label: string;
  count: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left transition-all ${
        selected
          ? 'bg-amber-500/10 text-amber-200 font-bold border border-amber-500/30'
          : 'text-slate-300 hover:bg-slate-800/70 hover:text-slate-50'
      }`}
    >
      <span className="truncate text-xs">{label}</span>
      <span className="text-[10px] text-slate-400 font-mono font-medium shrink-0 ml-1">{count}</span>
    </button>
  );
}

function EmirateChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
        selected
          ? 'bg-amber-500 text-slate-950 shadow-2xs'
          : 'bg-slate-800 text-slate-300 hover:text-slate-50 border border-slate-700/60'
      }`}
    >
      {label}
    </button>
  );
}
