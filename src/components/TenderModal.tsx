'use client';

import React from 'react';
import { CheckCircle2, Download, Mail, MessageSquare, Printer, X } from 'lucide-react';
import { buyerTypeById, categoryById, emirateById, urgencyById } from '../lib/taxonomy';
import { daysUntil, noticeWhatsAppMessage, whatsAppHref } from '../lib/notices';
import type { ProcurementNotice, Taxonomy } from '../types';

interface TenderModalProps {
  notice: ProcurementNotice | null;
  taxonomy: Taxonomy;
  isOpen: boolean;
  onClose: () => void;
}

export const TenderModal: React.FC<TenderModalProps> = ({ notice, taxonomy, isOpen, onClose }) => {
  if (!isOpen || !notice) return null;

  const href = whatsAppHref(notice.whatsapp, noticeWhatsAppMessage(notice));
  const remaining = daysUntil(notice.deadline);

  const exportJson = () => {
    const link = document.createElement('a');
    link.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(notice, null, 2));
    link.download = `${notice.reference}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/60 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-700/60 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                {notice.reference}
              </span>
              <span className="text-xs text-slate-400">Sample record — not taken from a portal</span>
            </div>
            <h2 className="text-base font-bold text-slate-50 mt-1">{notice.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-700/60" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-800/50 p-4 rounded-xl border border-slate-700/60">
            <Field label="Buyer" value={notice.buyerName} />
            <Field label="Buyer type" value={buyerTypeById(taxonomy, notice.buyerTypeId)?.label ?? notice.buyerTypeId} />
            <Field label="Category" value={categoryById(taxonomy, notice.categoryId)?.label ?? notice.categoryId} />
            <Field label="Emirate" value={emirateById(taxonomy, notice.emirateId)?.label ?? notice.emirateId} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Field label="Location" value={notice.location} />
            <Field label="Illustrative value" value={`${notice.illustrativeBudgetAed.toLocaleString()} AED`} />
            <Field
              label="Deadline"
              value={`${notice.deadline}${Number.isNaN(remaining) ? '' : ` (${remaining} days)`} · ${urgencyById(taxonomy, notice.urgencyId)?.label ?? ''}`}
            />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-50 uppercase tracking-wider mb-2">Summary</h3>
            <p className="text-xs text-slate-300 bg-slate-800/50 p-3.5 rounded-xl border border-slate-700/60">{notice.summary}</p>
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-50 uppercase tracking-wider mb-2">Scope</h3>
            <ul className="bg-slate-900 border border-slate-700/60 rounded-xl divide-y divide-slate-800">
              {notice.scopeItems.map((item) => (
                <li key={item} className="p-3 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-50 uppercase tracking-wider mb-2">What a bidder would usually attach</h3>
            <ul className="space-y-1 text-[11px] text-slate-300">
              {notice.requirements.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
          <div className="p-4 bg-amber-500/10 rounded-xl border border-amber-500/30 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-200 block">Sample contact</span>
              <div className="font-bold text-slate-50 mt-0.5">
                {notice.contactName} · <span className="font-normal text-slate-300">{notice.contactRole}</span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                {notice.phone} · {notice.email}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Placeholder number and example.com address. Not a real person.</p>
            </div>
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700/60 flex items-center justify-between gap-2 flex-wrap">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-700">
            Close
          </button>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={exportJson} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/60 text-xs font-semibold">
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Export JSON
            </button>
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/60 text-xs font-semibold">
              <Printer className="w-3.5 h-3.5 text-sky-400" />
              Print
            </button>
            <a
              href={`mailto:${notice.email}?subject=${encodeURIComponent(`Sample proposal: ${notice.reference}`)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
            >
              <Mail className="w-3.5 h-3.5" />
              Email
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-[10px] text-slate-400 uppercase font-bold block">{label}</span>
      <span className="font-bold text-slate-50 text-xs block">{value}</span>
    </div>
  );
}
