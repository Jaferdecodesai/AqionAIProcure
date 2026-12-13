'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Layers, MessageSquare, Printer, X } from 'lucide-react';
import { enabledCategories, templateForCategory } from '../lib/taxonomy';
import { suppliersForCategory, whatsAppHref } from '../lib/notices';
import type { RfqTemplate, SampleSupplier, Taxonomy } from '../types';

interface RfqModalProps {
  isOpen: boolean;
  onClose: () => void;
  taxonomy: Taxonomy;
  templates: Record<string, RfqTemplate>;
  suppliers: SampleSupplier[];
}

export const RfqModal: React.FC<RfqModalProps> = ({ isOpen, onClose, taxonomy, templates, suppliers }) => {
  const categories = enabledCategories(taxonomy);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const template = templateForCategory(templates, categoryId);
  const category = categories.find((item) => item.id === categoryId) ?? categories[0];
  const [title, setTitle] = useState('RFQ — sample draft');
  const [emirateId, setEmirateId] = useState(taxonomy.emirates[0]?.id ?? '');
  const [location, setLocation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState(template.defaultUnit);
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [recipient, setRecipient] = useState('');
  const [generated, setGenerated] = useState(false);

  const matches = useMemo(() => suppliersForCategory(suppliers, categoryId), [suppliers, categoryId]);

  if (!isOpen || !category) return null;

  const selectedSupplier = matches.find((supplier) => supplier.id === supplierId) ?? null;
  const whatsappNumber = recipient || selectedSupplier?.whatsapp || '';
  const message = [
    `RFQ: ${title}`,
    `Category: ${category.label}`,
    `Location: ${location || emirateId}`,
    `Quantity: ${quantity} ${unit}`,
    budget ? `Budget ceiling (AED): ${budget}` : 'Budget ceiling: buyer to confirm',
    ...template.scopePrompts.map((prompt) => `- ${prompt}`),
    notes ? `Notes: ${notes}` : '',
    'Sent from AqionProcure. Fill this with your real requirement before sending it to a supplier.',
  ]
    .filter(Boolean)
    .join('\n');
  const href = whatsAppHref(whatsappNumber, message);

  const changeCategory = (nextId: string) => {
    setCategoryId(nextId);
    setUnit(templateForCategory(templates, nextId).defaultUnit);
    setSupplierId('');
    setGenerated(false);
  };

  const exportJson = () => {
    const payload = {
      sampleDraft: true,
      title,
      categoryId,
      emirateId,
      location,
      quantity,
      unit,
      budgetCeilingAed: budget ? Number(budget) : null,
      scopePrompts: template.scopePrompts,
      notes,
      supplierId: selectedSupplier?.id ?? null,
    };
    const link = document.createElement('a');
    link.href = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    link.download = 'aqionprocure-rfq-draft.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/60 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-700/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-50">{generated ? 'RFQ draft' : 'Draft an RFQ'}</h2>
              <p className="text-xs text-slate-400">Uses the categories enabled in the taxonomy. You set the budget.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-700/60" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-200 flex-1">
          {!generated ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Category</span>
                  <select
                    value={categoryId}
                    onChange={(event) => changeCategory(event.target.value)}
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  >
                    {categories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Title</span>
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  />
                </label>
              </div>
              <p className="text-xs text-slate-400">{category.description}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Emirate</span>
                  <select
                    value={emirateId}
                    onChange={(event) => setEmirateId(event.target.value)}
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  >
                    {taxonomy.emirates.map((emirate) => (
                      <option key={emirate.id} value={emirate.id}>
                        {emirate.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs md:col-span-2">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Site or delivery point</span>
                  <input
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="Describe the location"
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Quantity</span>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Unit</span>
                  <input
                    value={unit}
                    onChange={(event) => setUnit(event.target.value)}
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Your budget ceiling (AED)</span>
                  <input
                    inputMode="numeric"
                    value={budget}
                    onChange={(event) => setBudget(event.target.value.replace(/[^\d]/g, ''))}
                    placeholder="Optional"
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  />
                </label>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Scope prompts</span>
                <ul className="mt-2 space-y-1.5">
                  {template.scopePrompts.map((prompt) => (
                    <li key={prompt} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      {prompt}
                    </li>
                  ))}
                </ul>
              </div>
              <label className="block text-xs">
                <span className="font-semibold text-slate-300 uppercase tracking-wider">Notes</span>
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={3}
                  className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                />
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">Sample supplier</span>
                  <select
                    value={supplierId}
                    onChange={(event) => setSupplierId(event.target.value)}
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  >
                    <option value="">None — enter a number</option>
                    {matches.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                  {selectedSupplier && <p className="mt-1 text-[11px] text-slate-400">{selectedSupplier.contactNote}</p>}
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-slate-300 uppercase tracking-wider">WhatsApp number</span>
                  <input
                    value={recipient}
                    onChange={(event) => setRecipient(event.target.value)}
                    placeholder={selectedSupplier?.whatsapp || '+971…'}
                    className="mt-1.5 w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-3 py-2"
                  />
                </label>
              </div>
            </>
          ) : (
            <pre className="whitespace-pre-wrap text-xs bg-slate-950 border border-slate-700/60 rounded-xl p-4 text-slate-200">{message}</pre>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-800/50 border-t border-slate-700/60 flex items-center justify-between gap-2 flex-wrap">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-700">
            Close
          </button>
          <div className="flex items-center gap-2 flex-wrap">
            {!generated ? (
              <button
                onClick={() => setGenerated(true)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
              >
                Preview draft
              </button>
            ) : (
              <>
                <button onClick={() => setGenerated(false)} className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700/60 text-xs font-semibold">
                  Edit
                </button>
                <button onClick={exportJson} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700/60 text-xs font-semibold">
                  <Download className="w-3.5 h-3.5" />
                  JSON
                </button>
                <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700/60 text-xs font-semibold">
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-slate-950 text-xs font-bold">
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                ) : (
                  <span className="text-[11px] text-slate-400">Add a WhatsApp number to build the link.</span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
