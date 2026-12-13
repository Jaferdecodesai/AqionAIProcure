import type {
  BuyerType,
  Emirate,
  PortalSource,
  RfqTemplate,
  SourceCatalog,
  Taxonomy,
  TaxonomyCategory,
  Urgency,
} from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function expectString(record: Record<string, unknown>, key: string, label: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${label} is missing a non-empty ${key}`);
  }
  return value;
}

function expectBoolean(record: Record<string, unknown>, key: string, label: string): boolean {
  const value = record[key];
  if (typeof value !== 'boolean') {
    throw new Error(`${label} is missing boolean ${key}`);
  }
  return value;
}

function uniqueIds(ids: string[], label: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) {
      throw new Error(`Duplicate ${label} id: ${id}`);
    }
    seen.add(id);
  }
}

export function parseTaxonomy(input: unknown): Taxonomy {
  if (!isRecord(input)) {
    throw new Error('Taxonomy config must be an object');
  }

  const categories = parseNamed(input.categories, 'categories', true);
  const buyerTypes = parseNamed(input.buyerTypes, 'buyerTypes', true);
  const emirates = parseNamed(input.emirates, 'emirates', false);
  const urgencies = parseNamed(input.urgencies, 'urgencies', false);

  if (categories.length === 0) throw new Error('Taxonomy needs at least one category');
  if (emirates.length === 0) throw new Error('Taxonomy needs at least one emirate');
  if (buyerTypes.length === 0) throw new Error('Taxonomy needs at least one buyer type');

  return {
    categories: categories as unknown as TaxonomyCategory[],
    buyerTypes: buyerTypes as unknown as BuyerType[],
    emirates: emirates as unknown as Emirate[],
    urgencies: urgencies as unknown as Urgency[],
  };
}

function parseNamed(
  value: unknown,
  label: string,
  withEnabled: boolean
): Array<Record<string, unknown>> {
  if (!Array.isArray(value)) {
    throw new Error(`Taxonomy ${label} must be an array`);
  }
  const rows = value.map((row, index) => {
    if (!isRecord(row)) {
      throw new Error(`Taxonomy ${label}[${index}] must be an object`);
    }
    const id = expectString(row, 'id', `${label}[${index}]`);
    const name = expectString(row, 'label', `${label}[${index}]`);
    const parsed: Record<string, unknown> = { id, label: name };
    if (typeof row.description === 'string') {
      parsed.description = row.description;
    } else if (label === 'categories') {
      throw new Error(`${label}[${index}] is missing description`);
    }
    if (withEnabled) {
      parsed.enabled = expectBoolean(row, 'enabled', `${label}[${index}]`);
    }
    return parsed;
  });
  uniqueIds(rows.map((row) => String(row.id)), label);
  return rows;
}

export function parseSources(input: unknown): SourceCatalog {
  if (!isRecord(input) || !Array.isArray(input.sources)) {
    throw new Error('Sources config must be an object with a sources array');
  }
  const sources = input.sources.map((row, index): PortalSource => {
    if (!isRecord(row)) {
      throw new Error(`sources[${index}] must be an object`);
    }
    const url = row.url;
    if (url !== null && typeof url !== 'string') {
      throw new Error(`sources[${index}] url must be a string or null`);
    }
    if (typeof url === 'string' && !url.startsWith('https://')) {
      throw new Error(`sources[${index}] url must use https`);
    }
    const crawlStatus = row.crawlStatus;
    if (crawlStatus !== 'off' && crawlStatus !== 'tbd' && crawlStatus !== 'not-a-feed') {
      throw new Error(`sources[${index}] has an unknown crawlStatus`);
    }
    return {
      id: expectString(row, 'id', `sources[${index}]`),
      name: expectString(row, 'name', `sources[${index}]`),
      url: url === null ? null : url,
      coverage: expectString(row, 'coverage', `sources[${index}]`),
      crawlEnabled: expectBoolean(row, 'crawlEnabled', `sources[${index}]`),
      crawlStatus,
      notes: expectString(row, 'notes', `sources[${index}]`),
    };
  });
  uniqueIds(sources.map((source) => source.id), 'sources');
  return { sources };
}

export function parseRfqTemplates(input: unknown): Record<string, RfqTemplate> {
  if (!isRecord(input)) {
    throw new Error('RFQ templates must be an object keyed by category id');
  }
  const templates: Record<string, RfqTemplate> = {};
  for (const [categoryId, value] of Object.entries(input)) {
    if (!isRecord(value) || typeof value.defaultUnit !== 'string' || !Array.isArray(value.scopePrompts)) {
      throw new Error(`RFQ template ${categoryId} is incomplete`);
    }
    const scopePrompts = value.scopePrompts.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
    if (scopePrompts.length === 0) {
      throw new Error(`RFQ template ${categoryId} needs at least one scope prompt`);
    }
    templates[categoryId] = { defaultUnit: value.defaultUnit, scopePrompts };
  }
  return templates;
}

export function enabledCategories(taxonomy: Taxonomy): TaxonomyCategory[] {
  return taxonomy.categories.filter((category) => category.enabled);
}

export function enabledBuyerTypes(taxonomy: Taxonomy): BuyerType[] {
  return taxonomy.buyerTypes.filter((buyerType) => buyerType.enabled);
}

export function categoryById(taxonomy: Taxonomy, id: string): TaxonomyCategory | undefined {
  return taxonomy.categories.find((category) => category.id === id);
}

export function buyerTypeById(taxonomy: Taxonomy, id: string): BuyerType | undefined {
  return taxonomy.buyerTypes.find((buyerType) => buyerType.id === id);
}

export function emirateById(taxonomy: Taxonomy, id: string): Emirate | undefined {
  return taxonomy.emirates.find((emirate) => emirate.id === id);
}

export function urgencyById(taxonomy: Taxonomy, id: string): Urgency | undefined {
  return taxonomy.urgencies.find((urgency) => urgency.id === id);
}

export const genericRfqTemplate: RfqTemplate = {
  defaultUnit: 'unit',
  scopePrompts: [
    'Describe the goods or services to be priced',
    'State quantities, the delivery emirate, and the date you need them',
    'List the documents the bidder must return with the quote',
  ],
};

export function templateForCategory(
  templates: Record<string, RfqTemplate>,
  categoryId: string
): RfqTemplate {
  return templates[categoryId] ?? genericRfqTemplate;
}
