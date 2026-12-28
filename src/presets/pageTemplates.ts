import type { PageTemplateId, PageTemplateMeta } from './types';

export const PAGE_TEMPLATES: ReadonlyArray<PageTemplateMeta> = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', category: 'operations' },
  { id: 'storefront', label: 'Storefront', shortLabel: 'Storefront', category: 'commerce' },
  { id: 'inventory', label: 'Inventory', shortLabel: 'Inventory', category: 'commerce' },
  { id: 'tasks', label: 'Tasks', shortLabel: 'Tasks', category: 'workflow' },
  { id: 'ledger', label: 'Ledger', shortLabel: 'Ledger', category: 'operations' },
  { id: 'pipeline', label: 'Pipeline', shortLabel: 'Pipeline', category: 'workflow' },
  { id: 'inbox', label: 'Inbox', shortLabel: 'Inbox', category: 'workflow' },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', category: 'workflow' },
  { id: 'docs', label: 'Docs', shortLabel: 'Docs', category: 'knowledge' },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', category: 'operations' },
];

export function getPageTemplate(id: PageTemplateId): PageTemplateMeta {
  return PAGE_TEMPLATES.find((t) => t.id === id) ?? PAGE_TEMPLATES[0];
}
