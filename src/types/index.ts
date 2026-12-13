export type NoticeKind = 'tender' | 'rfq';

export interface TaxonomyCategory {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

export interface BuyerType {
  id: string;
  label: string;
  enabled: boolean;
}

export interface Emirate {
  id: string;
  label: string;
}

export interface Urgency {
  id: string;
  label: string;
}

export interface Taxonomy {
  categories: TaxonomyCategory[];
  buyerTypes: BuyerType[];
  emirates: Emirate[];
  urgencies: Urgency[];
}

export type CrawlStatus = 'off' | 'tbd' | 'not-a-feed';

export interface PortalSource {
  id: string;
  name: string;
  url: string | null;
  coverage: string;
  crawlEnabled: boolean;
  crawlStatus: CrawlStatus;
  notes: string;
}

export interface SourceCatalog {
  sources: PortalSource[];
}

export interface RfqTemplate {
  defaultUnit: string;
  scopePrompts: string[];
}

export interface ProcurementNotice {
  id: string;
  kind: NoticeKind;
  isSample: true;
  reference: string;
  title: string;
  buyerName: string;
  buyerTypeId: string;
  categoryId: string;
  emirateId: string;
  location: string;
  summary: string;
  scopeItems: string[];
  illustrativeBudgetAed: number;
  deadline: string;
  urgencyId: string;
  contactName: string;
  contactRole: string;
  phone: string;
  whatsapp: string;
  email: string;
  postedDate: string;
  requirements: string[];
}

export interface SampleSupplier {
  id: string;
  isSample: true;
  name: string;
  categoryIds: string[];
  emirateId: string;
  phone: string;
  whatsapp: string;
  email: string;
  contactNote: string;
}

export interface NoticeFilters {
  query?: string;
  categoryId?: string;
  emirateId?: string;
  buyerTypeId?: string;
  urgencyId?: string;
  kind?: 'all' | NoticeKind;
}
