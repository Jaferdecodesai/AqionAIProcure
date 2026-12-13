'use client';

import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import type { PortalSource } from '../types';

export function SourceDirectory({ sources }: { sources: PortalSource[] }) {
  const linked = sources.filter((source) => source.url);
  const pending = sources.filter((source) => !source.url);

  return (
    <section className="rounded-2xl bg-slate-900 border border-slate-700/60 shadow-soft overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-700/60 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-50">Public procurement portals</h3>
            <p className="text-[11px] text-slate-400">
              Documented UAE entry points. Live crawling is off until a source is explicitly enabled.
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 bg-slate-800 border border-slate-700/60 px-2.5 py-1 rounded-full">
          {linked.length} linked · {pending.length} TBD
        </span>
      </div>
      <ul className="divide-y divide-slate-800">
        {linked.map((source) => (
          <li key={source.id} className="px-4 py-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-50">{source.name}</span>
                <StatusBadge status={source.crawlStatus} />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">{source.coverage}</p>
            </div>
            <a
              href={source.url ?? undefined}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 hover:text-amber-200"
            >
              Open
              <ExternalLink className="w-3 h-3" />
            </a>
          </li>
        ))}
      </ul>
      {pending.length > 0 && (
        <div className="px-4 py-3 bg-slate-950/40 border-t border-slate-800">
          <p className="text-[11px] font-bold text-slate-300">Not linked — URL not confirmed</p>
          <ul className="mt-1 space-y-1">
            {pending.map((source) => (
              <li key={source.id} className="text-[11px] text-slate-400">
                {source.name}: {source.notes}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function StatusBadge({ status }: { status: PortalSource['crawlStatus'] }) {
  const label = status === 'not-a-feed' ? 'Guide, not a feed' : status === 'tbd' ? 'Crawl TBD' : 'Crawl off';
  return (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700/60">
      {label}
    </span>
  );
}
