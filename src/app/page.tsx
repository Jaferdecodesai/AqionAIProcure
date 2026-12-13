'use client';

import React, { useState } from 'react';
import { Menu, PlusCircle, Search } from 'lucide-react';
import { AnalyticsTab } from '@/components/AnalyticsTab';
import { ProcurementTab } from '@/components/ProcurementTab';
import { RfqModal } from '@/components/RfqModal';
import { Sidebar, type AppSection } from '@/components/Sidebar';
import { TenderModal } from '@/components/TenderModal';
import rfqTemplatesJson from '@/config/rfq-templates.json';
import sourcesJson from '@/config/sources.json';
import taxonomyJson from '@/config/taxonomy.json';
import sampleNotices from '@/data/sample-notices.json';
import sampleSuppliers from '@/data/sample-suppliers.json';
import { filterNotices, parseNotices, parseSuppliers } from '@/lib/notices';
import { enabledCategories, parseRfqTemplates, parseSources, parseTaxonomy } from '@/lib/taxonomy';
import type { NoticeKind, ProcurementNotice } from '@/types';

const taxonomy = parseTaxonomy(taxonomyJson);
const notices = parseNotices(sampleNotices);
const suppliers = parseSuppliers(sampleSuppliers);
const sources = parseSources(sourcesJson).sources;
const templates = parseRfqTemplates(rfqTemplatesJson);

export default function Home() {
  const [section, setSection] = useState<AppSection>('notices');
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [emirateId, setEmirateId] = useState('all');
  const [buyerTypeId, setBuyerTypeId] = useState('all');
  const [urgencyId, setUrgencyId] = useState('all');
  const [kind, setKind] = useState<'all' | NoticeKind>('all');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selected, setSelected] = useState<ProcurementNotice | null>(null);
  const [rfqOpen, setRfqOpen] = useState(false);

  const filtered = filterNotices(
    notices,
    { query, categoryId, emirateId, buyerTypeId, urgencyId, kind },
    taxonomy
  );

  const categoryCounts: Record<string, number> = {};
  for (const category of enabledCategories(taxonomy)) {
    categoryCounts[category.id] = notices.filter((notice) => notice.categoryId === category.id).length;
  }

  const filtersActive =
    query !== '' || categoryId !== 'all' || emirateId !== 'all' || buyerTypeId !== 'all' || urgencyId !== 'all' || kind !== 'all';

  const reset = () => {
    setQuery('');
    setCategoryId('all');
    setEmirateId('all');
    setBuyerTypeId('all');
    setUrgencyId('all');
    setKind('all');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans">
      <Sidebar
        section={section}
        setSection={setSection}
        taxonomy={taxonomy}
        categoryId={categoryId}
        setCategoryId={setCategoryId}
        emirateId={emirateId}
        setEmirateId={setEmirateId}
        noticeCount={notices.length}
        categoryCounts={categoryCounts}
        onOpenRfq={() => setRfqOpen(true)}
        isMobileOpen={mobileOpen}
        setIsMobileOpen={setMobileOpen}
      />

      <div className="flex-1 min-w-0 md:ml-72 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-700/60 px-4 md:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-xl text-slate-300 hover:bg-slate-800 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <span className="text-xs font-bold text-slate-50 block">
                {section === 'notices' ? 'Tenders and RFQs' : 'Sample index'}
              </span>
              <span className="text-[10px] text-slate-400">UAE procurement · categories from the taxonomy file</span>
            </div>
          </div>

          <div className="flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search sample tenders and RFQs"
              className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-500"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <button
            onClick={() => setRfqOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Draft RFQ</span>
          </button>
        </header>

        <main className="p-4 md:p-8 flex-1 max-w-7xl w-full mx-auto">
          {section === 'notices' ? (
            <ProcurementTab
              notices={filtered}
              taxonomy={taxonomy}
              sources={sources}
              buyerTypeId={buyerTypeId}
              setBuyerTypeId={setBuyerTypeId}
              urgencyId={urgencyId}
              setUrgencyId={setUrgencyId}
              kind={kind}
              setKind={setKind}
              onReset={reset}
              filtersActive={filtersActive}
              onSelectNotice={setSelected}
            />
          ) : (
            <AnalyticsTab notices={filtered} taxonomy={taxonomy} onSelectNotice={setSelected} />
          )}
        </main>

        <footer className="mt-auto border-t border-slate-700/60 bg-slate-900 py-5 px-6 md:px-8 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="font-bold text-slate-100">AqionProcure</span>
            <span>Open-source UAE tender and RFQ workspace · sample records only · MIT</span>
          </div>
        </footer>
      </div>

      <TenderModal notice={selected} taxonomy={taxonomy} isOpen={selected !== null} onClose={() => setSelected(null)} />
      <RfqModal
        isOpen={rfqOpen}
        onClose={() => setRfqOpen(false)}
        taxonomy={taxonomy}
        templates={templates}
        suppliers={suppliers}
      />
    </div>
  );
}
