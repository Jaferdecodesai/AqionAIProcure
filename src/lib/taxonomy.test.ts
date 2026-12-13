import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  enabledBuyerTypes,
  enabledCategories,
  parseRfqTemplates,
  parseSources,
  parseTaxonomy,
  templateForCategory,
} from './taxonomy';

function readConfig(name: string): unknown {
  return JSON.parse(readFileSync(path.join(process.cwd(), 'src/config', name), 'utf8'));
}

test('default taxonomy exposes every sector and all seven emirates', () => {
  const taxonomy = parseTaxonomy(readConfig('taxonomy.json'));
  const categoryIds = enabledCategories(taxonomy).map((category) => category.id);
  assert.deepEqual(categoryIds, [
    'construction',
    'mep',
    'fit-out',
    'facilities',
    'it-telecom',
    'healthcare',
    'oil-gas',
    'logistics',
    'hospitality',
    'government-services',
    'goods-services',
  ]);
  assert.deepEqual(
    taxonomy.emirates.map((emirate) => emirate.id),
    ['abu-dhabi', 'dubai', 'sharjah', 'ajman', 'umm-al-quwain', 'ras-al-khaimah', 'fujairah']
  );
  assert.ok(enabledBuyerTypes(taxonomy).some((buyerType) => buyerType.id === 'government'));
  assert.ok(taxonomy.categories.some((category) => category.id === 'government-services'));
});

test('disabled categories drop out of the enabled list', () => {
  const taxonomy = parseTaxonomy(readConfig('taxonomy.json'));
  taxonomy.categories = taxonomy.categories.map((category) =>
    category.id === 'mep' ? { ...category, enabled: false } : category
  );
  assert.equal(enabledCategories(taxonomy).some((category) => category.id === 'mep'), false);
  assert.ok(enabledCategories(taxonomy).length > 0);
});

test('documented sources use https, and none are cleared for crawling', () => {
  const catalog = parseSources(readConfig('sources.json'));
  assert.ok(catalog.sources.length >= 10);
  for (const source of catalog.sources) {
    assert.equal(source.crawlEnabled, false);
    if (source.url) {
      assert.equal(source.url.startsWith('https://'), true);
      assert.equal(source.url.includes('/tenders/TDR-'), false);
    } else {
      assert.equal(source.crawlStatus, 'tbd');
      assert.match(source.notes, /\[TBD\]/);
    }
  }
  assert.ok(catalog.sources.some((source) => source.id === 'uaq-procurement' && source.url === null));
  assert.ok(catalog.sources.some((source) => source.id === 'dubai-police-procurement' && source.url === null));
});

test('each shipped category has an RFQ template, and unknown categories fall back', () => {
  const taxonomy = parseTaxonomy(readConfig('taxonomy.json'));
  const templates = parseRfqTemplates(readConfig('rfq-templates.json'));
  for (const category of taxonomy.categories) {
    assert.ok(templates[category.id], `missing template for ${category.id}`);
    assert.ok(templates[category.id].scopePrompts.length > 0);
  }
  const fallback = templateForCategory(templates, 'not-a-category');
  assert.equal(fallback.defaultUnit, 'unit');
  assert.equal(Object.hasOwn(templates, 'not-a-category'), false);
});

test('taxonomy parser rejects a duplicate category id', () => {
  const taxonomy = parseTaxonomy(readConfig('taxonomy.json')) as unknown as {
    categories: Array<Record<string, unknown>>;
    buyerTypes: unknown;
    emirates: unknown;
    urgencies: unknown;
  };
  taxonomy.categories.push({ ...taxonomy.categories[0] });
  assert.throws(() => parseTaxonomy(taxonomy), /Duplicate categories id/);
});
