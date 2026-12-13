import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { daysUntil, filterNotices, noticesToCsv, parseNotices, parseSuppliers, whatsAppHref } from './notices';
import { categoryById, parseTaxonomy } from './taxonomy';

function readJson(relativePath: string): unknown {
  return JSON.parse(readFileSync(path.join(process.cwd(), relativePath), 'utf8'));
}

const taxonomy = parseTaxonomy(readJson('src/config/taxonomy.json'));
const notices = parseNotices(readJson('src/data/sample-notices.json'));
const suppliers = parseSuppliers(readJson('src/data/sample-suppliers.json'));

test('sample notices cover every category once and stay labelled synthetic', () => {
  assert.equal(notices.length, taxonomy.categories.length);
  const seen = new Set<string>();
  for (const notice of notices) {
    assert.equal(notice.isSample, true);
    assert.equal(seen.has(notice.categoryId), false);
    seen.add(notice.categoryId);
    assert.ok(categoryById(taxonomy, notice.categoryId));
    assert.ok(taxonomy.buyerTypes.some((buyerType) => buyerType.id === notice.buyerTypeId));
    assert.ok(taxonomy.emirates.some((emirate) => emirate.id === notice.emirateId));
    assert.equal(notice.email.endsWith('@example.com'), true);
    assert.match(notice.buyerName, /^Sample buyer/);
    assert.equal(notice.summary.toLowerCase().includes('synthetic'), true);
  }
  assert.equal(suppliers.length, taxonomy.categories.length);
});

test('sample index does not revive manpower or invented portal records', () => {
  const blob = JSON.stringify(notices).toLowerCase();
  for (const banned of ['manpower', 'kerala', 'tejari.com/tenders', 'dubizzle', 'yellowpages', 'hourly']) {
    assert.equal(blob.includes(banned), false, banned);
  }
});

test('filters combine category, emirate, buyer type, kind, urgency, and search', () => {
  const itOnly = filterNotices(notices, { categoryId: 'it-telecom' }, taxonomy);
  assert.deepEqual(itOnly.map((notice) => notice.reference), ['SAMPLE-IT-001']);

  const dubai = filterNotices(notices, { emirateId: 'dubai' }, taxonomy);
  assert.ok(dubai.length >= 2);
  assert.ok(dubai.every((notice) => notice.emirateId === 'dubai'));

  const government = filterNotices(notices, { buyerTypeId: 'government' }, taxonomy);
  assert.ok(government.every((notice) => notice.buyerTypeId === 'government'));
  assert.ok(government.length >= 2);

  const rfqs = filterNotices(notices, { kind: 'rfq' }, taxonomy);
  assert.ok(rfqs.every((notice) => notice.kind === 'rfq'));
  assert.ok(rfqs.length < notices.length);

  const emergency = filterNotices(notices, { urgencyId: 'emergency' }, taxonomy);
  assert.deepEqual(emergency.map((notice) => notice.categoryId), ['it-telecom']);

  const searched = filterNotices(notices, { query: 'medical consumables' }, taxonomy);
  assert.deepEqual(searched.map((notice) => notice.id), ['sample-health-001']);

  const missed = filterNotices(
    notices,
    { categoryId: 'logistics', emirateId: 'dubai', query: 'warehouse' },
    taxonomy
  );
  assert.deepEqual(missed, []);
});

test('a disabled category is hidden even when the filter is all', () => {
  const narrowed = {
    ...taxonomy,
    categories: taxonomy.categories.map((category) =>
      category.id === 'hospitality' ? { ...category, enabled: false } : category
    ),
  };
  const visible = filterNotices(notices, { categoryId: 'all' }, narrowed);
  assert.equal(visible.some((notice) => notice.categoryId === 'hospitality'), false);
  assert.equal(filterNotices(notices, { categoryId: 'hospitality' }, narrowed).length, 0);
});

test('CSV export uses the general columns and omits manpower fields', () => {
  const csv = noticesToCsv(filterNotices(notices, { categoryId: 'healthcare' }, taxonomy), taxonomy);
  const [header, row] = csv.split('\n');
  assert.match(header, /reference,kind,title,buyer,buyerType,category,emirate/);
  assert.equal(/manpower|hourly|trade|kerala/i.test(header), false);
  assert.match(row, /SAMPLE-HEALTH-001/);
  assert.match(row, /Healthcare & medical supplies/);
  assert.match(row, /Fujairah/);
  assert.match(row, /sample/);
});

test('WhatsApp links keep the sample wording and the digits of the placeholder number', () => {
  const href = whatsAppHref('+971 50 000 0105', 'Sample enquiry SAMPLE-IT-001');
  assert.equal(href.startsWith('https://wa.me/971500000105?text='), true);
  assert.match(decodeURIComponent(href), /Sample enquiry SAMPLE-IT-001/);
  assert.equal(whatsAppHref('no digits', 'hello'), '');
});

test('days remaining is counted from the deadline date, not a stored metric', () => {
  assert.equal(daysUntil('2026-12-14', new Date('2026-12-13T22:00:00Z')), 1);
  assert.equal(daysUntil('2026-12-13', new Date('2026-12-13T01:00:00Z')), 0);
  assert.equal(daysUntil('bad-date', new Date('2026-12-13T00:00:00Z')), Number.NaN);
});

test('parser rejects a notice that is not labelled as a sample', () => {
  const copy = { ...notices[0], isSample: false };
  assert.throws(() => parseNotices([copy]), /isSample/);
});
