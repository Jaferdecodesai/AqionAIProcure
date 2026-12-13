import type { NoticeFilters, ProcurementNotice, SampleSupplier, Taxonomy } from '../types';
import { buyerTypeById, categoryById, emirateById, enabledCategories, urgencyById } from './taxonomy';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function expectString(record: Record<string, unknown>, key: string, label: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${label} is missing ${key}`);
  }
  return value;
}

function expectStringList(record: Record<string, unknown>, key: string, label: string): string[] {
  const value = record[key];
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string' || item.trim() === '')) {
    throw new Error(`${label} is missing ${key}`);
  }
  return value;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseNotices(input: unknown): ProcurementNotice[] {
  if (!Array.isArray(input)) {
    throw new Error('Notices must be an array');
  }
  return input.map((row, index) => parseNotice(row, `notices[${index}]`));
}

function parseNotice(input: unknown, label: string): ProcurementNotice {
  if (!isRecord(input)) {
    throw new Error(`${label} must be an object`);
  }
  if (input.isSample !== true) {
    throw new Error(`${label} must be marked isSample: true`);
  }
  if (input.kind !== 'tender' && input.kind !== 'rfq') {
    throw new Error(`${label} kind must be tender or rfq`);
  }
  const budget = input.illustrativeBudgetAed;
  if (typeof budget !== 'number' || !Number.isFinite(budget) || budget < 0) {
    throw new Error(`${label} illustrativeBudgetAed must be a non-negative number`);
  }
  const deadline = expectString(input, 'deadline', label);
  const postedDate = expectString(input, 'postedDate', label);
  if (!DATE.test(deadline) || !DATE.test(postedDate)) {
    throw new Error(`${label} dates must be YYYY-MM-DD`);
  }
  const email = expectString(input, 'email', label);
  if (!email.endsWith('@example.com')) {
    throw new Error(`${label} email must use example.com so sample contacts stay obviously synthetic`);
  }
  return {
    id: expectString(input, 'id', label),
    kind: input.kind,
    isSample: true,
    reference: expectString(input, 'reference', label),
    title: expectString(input, 'title', label),
    buyerName: expectString(input, 'buyerName', label),
    buyerTypeId: expectString(input, 'buyerTypeId', label),
    categoryId: expectString(input, 'categoryId', label),
    emirateId: expectString(input, 'emirateId', label),
    location: expectString(input, 'location', label),
    summary: expectString(input, 'summary', label),
    scopeItems: expectStringList(input, 'scopeItems', label),
    illustrativeBudgetAed: budget,
    deadline,
    urgencyId: expectString(input, 'urgencyId', label),
    contactName: expectString(input, 'contactName', label),
    contactRole: expectString(input, 'contactRole', label),
    phone: expectString(input, 'phone', label),
    whatsapp: expectString(input, 'whatsapp', label),
    email,
    postedDate,
    requirements: expectStringList(input, 'requirements', label),
  };
}

export function parseSuppliers(input: unknown): SampleSupplier[] {
  if (!Array.isArray(input)) {
    throw new Error('Suppliers must be an array');
  }
  return input.map((row, index) => {
    const label = `suppliers[${index}]`;
    if (!isRecord(row)) throw new Error(`${label} must be an object`);
    if (row.isSample !== true) throw new Error(`${label} must be marked isSample: true`);
    const email = expectString(row, 'email', label);
    if (!email.endsWith('@example.com')) {
      throw new Error(`${label} email must use example.com`);
    }
    return {
      id: expectString(row, 'id', label),
      isSample: true,
      name: expectString(row, 'name', label),
      categoryIds: expectStringList(row, 'categoryIds', label),
      emirateId: expectString(row, 'emirateId', label),
      phone: expectString(row, 'phone', label),
      whatsapp: expectString(row, 'whatsapp', label),
      email,
      contactNote: expectString(row, 'contactNote', label),
    };
  });
}

export function daysUntil(deadline: string, today: Date = new Date()): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadline);
  if (!match) return Number.NaN;
  const target = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const start = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((target - start) / 86_400_000);
}

export function filterNotices(
  notices: ProcurementNotice[],
  filters: NoticeFilters,
  taxonomy: Taxonomy
): ProcurementNotice[] {
  const enabled = new Set(enabledCategories(taxonomy).map((category) => category.id));
  const query = filters.query?.trim().toLowerCase() ?? '';

  return notices.filter((notice) => {
    if (!enabled.has(notice.categoryId)) return false;
    if (filters.categoryId && filters.categoryId !== 'all' && notice.categoryId !== filters.categoryId) {
      return false;
    }
    if (filters.emirateId && filters.emirateId !== 'all' && notice.emirateId !== filters.emirateId) {
      return false;
    }
    if (filters.buyerTypeId && filters.buyerTypeId !== 'all' && notice.buyerTypeId !== filters.buyerTypeId) {
      return false;
    }
    if (filters.urgencyId && filters.urgencyId !== 'all' && notice.urgencyId !== filters.urgencyId) {
      return false;
    }
    if (filters.kind && filters.kind !== 'all' && notice.kind !== filters.kind) {
      return false;
    }
    if (!query) return true;

    const haystack = [
      notice.title,
      notice.buyerName,
      notice.summary,
      notice.reference,
      notice.location,
      notice.contactName,
      categoryById(taxonomy, notice.categoryId)?.label,
      buyerTypeById(taxonomy, notice.buyerTypeId)?.label,
      emirateById(taxonomy, notice.emirateId)?.label,
      urgencyById(taxonomy, notice.urgencyId)?.label,
      ...notice.scopeItems,
    ]
      .filter(Boolean)
      .join('\n')
      .toLowerCase();

    return haystack.includes(query);
  });
}

export function noticesToCsv(notices: ProcurementNotice[], taxonomy: Taxonomy): string {
  const headers = [
    'reference',
    'kind',
    'title',
    'buyer',
    'buyerType',
    'category',
    'emirate',
    'location',
    'illustrativeBudgetAed',
    'deadline',
    'urgency',
    'contactName',
    'phone',
    'email',
    'sample',
  ];
  const lines = [headers.join(',')];
  for (const notice of notices) {
    lines.push(
      [
        notice.reference,
        notice.kind,
        notice.title,
        notice.buyerName,
        buyerTypeById(taxonomy, notice.buyerTypeId)?.label ?? notice.buyerTypeId,
        categoryById(taxonomy, notice.categoryId)?.label ?? notice.categoryId,
        emirateById(taxonomy, notice.emirateId)?.label ?? notice.emirateId,
        notice.location,
        String(notice.illustrativeBudgetAed),
        notice.deadline,
        urgencyById(taxonomy, notice.urgencyId)?.label ?? notice.urgencyId,
        notice.contactName,
        notice.phone,
        notice.email,
        'sample',
      ]
        .map(csvCell)
        .join(',')
    );
  }
  return lines.join('\n');
}

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function whatsAppHref(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function noticeWhatsAppMessage(notice: ProcurementNotice): string {
  return `Hello ${notice.contactName} (${notice.buyerName}). This message was prepared from a sample AqionProcure record, ${notice.reference}: "${notice.title}" at ${notice.location}.`;
}

export function suppliersForCategory(suppliers: SampleSupplier[], categoryId: string): SampleSupplier[] {
  return suppliers.filter((supplier) => supplier.categoryIds.includes(categoryId));
}
