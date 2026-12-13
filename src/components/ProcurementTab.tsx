'use client';

import React from 'react';
import { ArrowUpRight, CheckCircle2, Download, LayoutGrid, List, MessageSquare } from 'lucide-react';
import { SourceDirectory } from './SourceDirectory';
import { buyerTypeById, categoryById, emirateById, enabledBuyerTypes, urgencyById } from '../lib/taxonomy';
import { daysUntil, noticeWhatsAppMessage, noticesToCsv, whatsAppHref } from '../lib/notices';
import type { NoticeKind, PortalSource, ProcurementNotice, Taxonomy } from '../types';

interface ProcurementTabProps {
  notices: ProcurementNotice[];
  taxonomy: Taxonomy;
  sources: PortalSource[];
  buyerTypeId: string;
  setBuyerTypeId: (id: string) => void;
  urgencyId: string;
  setUrgencyId: (id: string) => void;
  kind: 'all' | NoticeKind;
  setKind: (kind: 'all' | NoticeKind) => void;
  onReset: () => void;
  filtersActive: boolean;
  onSelectNotice: (notice: ProcurementNotice) => void;
}

export const ProcurementTab: React.FC<ProcurementTabProps> = ({
  notices,
  taxonomy,
  sources,
  buyerTypeId,
  setBuyerTypeId,
  urgencyId,
  setUrgencyId,
  kind,
  setKind,
  onReset,
  filtersActive,
  onSelectNotice,
}) => {
  const [viewMode, setViewMode] = React.useState<'cards' | 'table'>('cards');
  const total = notices.reduce((sum, notice) => sum + notice.illustrativeBudgetAed, 0);

  const exportCsv = () => {
    const csv = noticesToCsv(notices, taxonomy);
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = `aqionprocure-sample-notices-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-700/60 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-slate-950">
            Sample index
          </span>
          <h2 className="text-lg font-black text-slate-50 tracking-tight">Tenders and RFQs</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Synthetic records for trying search, filters, CSV export, and WhatsApp links. They are not live notices, and the budgets are placeholders.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs shrink-0">
          <Stat label="Showing" value={String(notices.length)} />
          <Stat label="Illustrative total" value={`${Math.round(total / 1000)}k AED`} accent />
        </div>
      </div>

      <div className="p-4 bg-slate-900 rounded-2xl border border-slate-700/60 shadow-soft flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <FilterSelect label="Kind" value={kind} onChange={(value) => setKind(value as 'all' | NoticeKind)}>
            <option value="all">Tenders and RFQs</option>
            <option value="tender">Tenders</option>
            <option value="rfq">RFQs</option>
          </FilterSelect>
          <FilterSelect label="Buyer" value={buyerTypeId} onChange={setBuyerTypeId}>
            <option value="all">All buyer types</option>
            {enabledBuyerTypes(taxonomy).map((buyerType) => (
              <option key={buyerType.id} value={buyerType.id}>
                {buyerType.label}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Urgency" value={urgencyId} onChange={setUrgencyId}>
            <option value="all">All timelines</option>
            {taxonomy.urgencies.map((urgency) => (
              <option key={urgency.id} value={urgency.id}>
                {urgency.label}
              </option>
            ))}
          </FilterSelect>
          {filtersActive && (
            <button
              onClick={onReset}
              className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-200 font-bold hover:bg-amber-500/20 text-[11px]"
            >
              Reset filters
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="p-1 bg-slate-800 rounded-xl flex items-center gap-1 border border-slate-700/60">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg ${viewMode === 'cards' ? 'bg-slate-900 text-slate-50' : 'text-slate-400'}`}
              aria-label="Card view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg ${viewMode === 'table' ? 'bg-slate-900 text-slate-50' : 'text-slate-400'}`}
              aria-label="Table view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {notices.length === 0 && (
        <div className="p-8 rounded-2xl border border-dashed border-slate-700 text-center text-sm text-slate-400">
          No sample notices match these filters. Reset them, or enable the category in the taxonomy config.
        </div>
      )}

      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {notices.map((notice) => (
            <NoticeCard key={notice.id} notice={notice} taxonomy={taxonomy} onSelect={onSelectNotice} />
          ))}
        </div>
      )}

      {viewMode === 'table' && notices.length > 0 && (
        <div className="bg-slate-900 border border-slate-700/60 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-800/50 text-slate-300 uppercase tracking-wider text-[10px] font-bold border-b border-slate-700/60">
                <tr>
                  <th className="p-3.5">Reference</th>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Emirate</th>
                  <th className="p-3.5">Illustrative AED</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {notices.map((notice) => {
                  const href = whatsAppHref(notice.whatsapp, noticeWhatsAppMessage(notice));
                  return (
                    <tr key={notice.id} className="hover:bg-slate-800/50">
                      <td className="p-3.5">
                        <span className="font-mono text-[10px] font-bold">{notice.reference}</span>
                        <span className="block text-[10px] uppercase text-slate-400">{notice.kind}</span>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <button onClick={() => onSelectNotice(notice)} className="font-bold text-left hover:text-amber-300">
                          {notice.title}
                        </button>
                        <span className="block text-[11px] text-slate-400">{notice.buyerName}</span>
                      </td>
                      <td className="p-3.5">{categoryById(taxonomy, notice.categoryId)?.label}</td>
                      <td className="p-3.5">{emirateById(taxonomy, notice.emirateId)?.label}</td>
                      <td className="p-3.5 font-mono text-amber-300">{notice.illustrativeBudgetAed.toLocaleString()}</td>
                      <td className="p-3.5 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => onSelectNotice(notice)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200"
                          >
                            Details
                          </button>
                          {href && (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg bg-emerald-600 text-slate-950"
                              aria-label="WhatsApp link for this sample contact"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <SourceDirectory sources={sources} />
    </div>
  );
};

function NoticeCard({
  notice,
  taxonomy,
  onSelect,
}: {
  notice: ProcurementNotice;
  taxonomy: Taxonomy;
  onSelect: (notice: ProcurementNotice) => void;
}) {
  const href = whatsAppHref(notice.whatsapp, noticeWhatsAppMessage(notice));
  const remaining = daysUntil(notice.deadline);
  return (
    <article className="p-5 rounded-2xl bg-slate-900 border border-slate-700/60 hover:border-amber-400/80 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-slate-800 border border-slate-700/60">
                {notice.reference}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-sky-500/15 text-sky-300 border border-sky-500/30">
                {notice.kind}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-200 border border-amber-500/30">
                Sample
              </span>
            </div>
            <h3 className="font-bold text-slate-50 text-sm mt-1.5">{notice.title}</h3>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-200 border border-slate-700/60 shrink-0">
            {Number.isNaN(remaining) ? 'Date TBD' : `${remaining} days`}
          </span>
        </div>
        <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-800 flex items-center justify-between text-xs gap-3">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Buyer</span>
            <span className="font-bold text-slate-50">{notice.buyerName}</span>
            <span className="block text-[10px] text-slate-400">{buyerTypeById(taxonomy, notice.buyerTypeId)?.label}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Location</span>
            <span className="font-medium text-slate-200">{notice.location}</span>
          </div>
        </div>
        <p className="text-xs text-slate-300 line-clamp-2">{notice.summary}</p>
        <ul className="space-y-1 text-[11px] text-slate-200">
          {notice.scopeItems.slice(0, 2).map((item) => (
            <li key={item} className="flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span className="line-clamp-1">{item}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/60 font-semibold">
            {categoryById(taxonomy, notice.categoryId)?.label}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/60">
            {emirateById(taxonomy, notice.emirateId)?.label}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold">
            {notice.illustrativeBudgetAed.toLocaleString()} AED illustrative
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/60">
            {urgencyById(taxonomy, notice.urgencyId)?.label}
          </span>
        </div>
      </div>
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
        <button onClick={() => onSelect(notice)} className="font-bold text-slate-200 hover:text-amber-300 inline-flex items-center gap-1">
          View scope
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`bg-slate-950 px-4 py-2.5 rounded-xl border text-center ${accent ? 'border-amber-500/30' : 'border-slate-700/60'}`}>
      <span className="text-[10px] text-slate-400 font-bold uppercase block">{label}</span>
      <span className={`text-lg font-black font-mono ${accent ? 'text-amber-300' : 'text-slate-50'}`}>{value}</span>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-1.5">
      <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="bg-slate-800/50 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-slate-100 font-medium"
      >
        {children}
      </select>
    </label>
  );
}
