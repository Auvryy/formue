import { validateDomainAddon, type DomainSkillAddonV1 } from '../core/schema';

const CURATED_ADDON_ORDER = [
  'data-table-ergonomics',
  'form-settings-hygiene',
  'keyboard-ops-focus',
];

const rawAddonModules = import.meta.glob<unknown>('/registry/addons/*.json', {
  eager: true,
  import: 'default',
});

function loadValidatedAddons(): DomainSkillAddonV1[] {
  const valid: DomainSkillAddonV1[] = [];
  for (const raw of Object.values(rawAddonModules)) {
    const res = validateDomainAddon(raw);
    if (res.ok && res.value) {
      valid.push(res.value);
    }
  }

  return valid.sort((a, b) => {
    const idxA = CURATED_ADDON_ORDER.indexOf(a.slug);
    const idxB = CURATED_ADDON_ORDER.indexOf(b.slug);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.slug.localeCompare(b.slug);
  });
}

export const DOMAIN_ADDONS: ReadonlyArray<DomainSkillAddonV1> = loadValidatedAddons();

export function getDomainAddon(slug: string | null | undefined): DomainSkillAddonV1 | null {
  if (!slug) return null;
  return DOMAIN_ADDONS.find((a) => a.slug === slug) ?? null;
}
