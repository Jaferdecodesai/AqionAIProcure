'use client';

import React from 'react';
import { BarChart3, Building2 } from 'lucide-react';
import { buyerTypeById, categoryById, emirateById } from '../lib/taxonomy';
import type { ProcurementNotice, Taxonomy } from '../types';

interface AnalyticsTabProps {
  notices: ProcurementNotice[];
  taxonomy: Taxonomy;
  onSelectNotice: (notice: ProcurementNotice) => void;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ notices, taxonomy, onSelectNotice }) => {
  const total = notices.reduce((sum, notice) => sum + notice.illustrativeBudgetAed, 0);
  const byCategory = group(notices, (notice) => categoryById(taxonomy, notice.categoryId)?.label ?? notice.categoryId);
  const byEmirate = group(notices, (notice) => emirateById(taxonomy, notice.emirateId)?.label ?? notice.emirateId);
  const byBuyer = group(notices, (notice) => buyerTypeById(taxonomy, notice.buyerTypeId)?.label ?? notice.buyerTypeId);

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-slate-950">Sample index</span>
          <h2 className="text-lg font-black text-slate-50">What the current filters contain</h2>
          <p className="text-xs text-slate-400 max-w-xl">
            These figures add up the illustrative budgets on the synthetic records you are viewing. They are not market statistics.
          </p>
        </div>
        <div className="bg-slate-950 px-4 py-2.5 rounded-xl border border-amber-500/30 text-center">
          <span className="text-[10px] text-slate-400 uppercase font-bold block">Illustrative total</span>
          <span className="text-xl font-black text-amber-300 font-mono">{total.toLocaleString()} AED</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Breakdown title="By category" icon={<BarChart3 className="w-4 h-4 text-amber-400" />} rows={byCategory} total={total} />
        <div className="space-y-5">
          <CountGrid title="By emirate" icon={<Building2 className="w-4 h-4 text-sky-400" />} rows={byEmirate} />
          <CountGrid title="By buyer type" icon={<Building2 className="w-4 h-4 text-emerald-400" />} rows={byBuyer} />
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-700/60 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 text-sm font-bold text-slate-50">Records in this view</div>
        <ul className="divide-y divide-slate-800">
          {notices.map((notice) => (
            <li key={notice.id}>
              <button onClick={() => onSelectNotice(notice)} className="w-full text-left px-4 py-3 hover:bg-slate-800/50">
                <span className="font-mono text-[10px] text-amber-300">{notice.reference}</span>
                <span className="block text-sm font-semibold text-slate-100">{notice.title}</span>
                <span className="block text-[11px] text-slate-400">
                  {categoryById(taxonomy, notice.categoryId)?.label} · {emirateById(taxonomy, notice.emirateId)?.label}
                </span>
              </button>
            </li>
          ))}
          {notices.length === 0 && <li className="px-4 py-6 text-sm text-slate-400">Nothing in the current filters.</li>}
        </ul>
      </div>
    </div>
  );
};

function group(notices: ProcurementNotice[], labelOf: (notice: ProcurementNotice) => string) {
  const map = new Map<string, { count: number; total: number }>();
  for (const notice of notices) {
    const label = labelOf(notice);
    const current = map.get(label) ?? { count: 0, total: 0 };
    current.count += 1;
    current.total += notice.illustrativeBudgetAed;
    map.set(label, current);
  }
  return Array.from(map.entries()).sort((a, b) => b[1].total - a[1].total);
}

function Breakdown({
  title,
  icon,
  rows,
  total,
}: {
  title: string;
  icon: React.ReactNode;
  rows: Array<[string, { count: number; total: number }]>;
  total: number;
}) {
  return (
    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700/60 space-y-4">
      <h3 className="text-sm font-bold text-slate-50 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <div className="space-y-3">
        {rows.map(([label, data]) => {
          const percentage = total > 0 ? Math.round((data.total / total) * 100) : 0;
          return (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-3">
                <span className="font-semibold text-slate-100">{label} ({data.count})</span>
                <span className="font-mono text-amber-300">{percentage}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${percentage}%` }} />
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <p className="text-xs text-slate-400">No records.</p>}
      </div>
    </div>
  );
}

function CountGrid({
  title,
  icon,
  rows,
}: {
  title: string;
  icon: React.ReactNode;
  rows: Array<[string, { count: number; total: number }]>;
}) {
  return (
    <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700/60 space-y-3">
      <h3 className="text-sm font-bold text-slate-50 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {rows.map(([label, data]) => (
          <div key={label} className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/60">
            <span className="text-[10px] uppercase text-slate-400 font-bold block">{label}</span>
            <span className="text-lg font-black text-slate-50 font-mono">{data.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
