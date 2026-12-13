import { NextResponse } from 'next/server';
import sampleNotices from '@/data/sample-notices.json';
import sourcesConfig from '@/config/sources.json';
import taxonomyConfig from '@/config/taxonomy.json';
import { filterNotices, parseNotices } from '@/lib/notices';
import { parseSources, parseTaxonomy } from '@/lib/taxonomy';
import type { NoticeFilters } from '@/types';

const taxonomy = parseTaxonomy(taxonomyConfig);
const notices = parseNotices(sampleNotices);
const sources = parseSources(sourcesConfig);

function filtersFrom(params: {
  query?: string | null;
  category?: string | null;
  emirate?: string | null;
  buyerType?: string | null;
  urgency?: string | null;
  kind?: string | null;
}): NoticeFilters {
  const kind = params.kind === 'tender' || params.kind === 'rfq' ? params.kind : 'all';
  return {
    query: params.query ?? '',
    categoryId: params.category || 'all',
    emirateId: params.emirate || 'all',
    buyerTypeId: params.buyerType || 'all',
    urgencyId: params.urgency || 'all',
    kind,
  };
}

function payload(filters: NoticeFilters) {
  const matched = filterNotices(notices, filters, taxonomy);
  const crawlEnabled = sources.sources.filter((source) => source.crawlEnabled).length;
  return {
    sample: true,
    crawlEnabledCount: crawlEnabled,
    message:
      crawlEnabled === 0
        ? 'Searched the local sample index. Live crawling is off until a source in src/config/sources.json has crawlEnabled set.'
        : 'Searched the local sample index. Enabled sources are collected only by scripts/live_crawler.py, which does not write into this index.',
    notices: matched,
    stats: {
      noticesCount: matched.length,
      illustrativeBudgetAed: matched.reduce((sum, notice) => sum + notice.illustrativeBudgetAed, 0),
      tenderCount: matched.filter((notice) => notice.kind === 'tender').length,
      rfqCount: matched.filter((notice) => notice.kind === 'rfq').length,
    },
    sources: sources.sources.map((source) => ({
      id: source.id,
      name: source.name,
      url: source.url,
      crawlEnabled: source.crawlEnabled,
      crawlStatus: source.crawlStatus,
    })),
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get('target') || 'notices';
  if (target !== 'notices' && target !== 'all') {
    return NextResponse.json(
      {
        status: 'error',
        message: 'This API only searches the sample tender and RFQ index. The manpower targets have been removed.',
      },
      { status: 400 }
    );
  }

  return NextResponse.json({
    status: 'success',
    data: payload(
      filtersFrom({
        query: searchParams.get('query'),
        category: searchParams.get('category') ?? searchParams.get('domain'),
        emirate: searchParams.get('emirate') ?? searchParams.get('region'),
        buyerType: searchParams.get('buyerType'),
        urgency: searchParams.get('urgency'),
        kind: searchParams.get('kind'),
      })
    ),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const filters = filtersFrom({
      query: typeof body.searchKeyword === 'string' ? body.searchKeyword : body.query,
      category: body.category ?? body.domain,
      emirate: body.emirate,
      buyerType: body.buyerType,
      urgency: body.urgency,
      kind: body.kind,
    });
    const data = payload(filters);
    return NextResponse.json({
      status: 'success',
      recordsFound: data.stats.noticesCount,
      ...data,
    });
  } catch {
    return NextResponse.json(
      { status: 'error', message: 'Could not search the sample index' },
      { status: 400 }
    );
  }
}
