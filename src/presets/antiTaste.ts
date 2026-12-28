import type { AntiTasteRule } from './types';

export const ANTI_TASTE_RULES: AntiTasteRule[] = [
  {
    id: 'no-ai-gradients',
    label: 'No purple/neon AI gradients',
    shortRule: 'NEVER use purple/blue neon gradients, glowing buttons, or aurora mesh backgrounds.',
    category: 'visual',
    defaultEnabled: true,
  },
  {
    id: 'no-bouncy-hover',
    label: 'No bouncy hover animations',
    shortRule: 'NEVER apply spring-bounce, scale-up card jumps, or playful translate-y hover tricks.',
    category: 'motion',
    defaultEnabled: true,
  },
  {
    id: 'no-heavy-shadows',
    label: 'No heavy blurry drop shadows',
    shortRule:
      'NEVER use blurry multi-layered drop shadows or colored box-shadow glows (tokenized hard-offset or crisp hairline elevation is allowed).',
    category: 'visual',
    defaultEnabled: true,
  },
  {
    id: 'no-emoji-nav',
    label: 'No emoji icons in navigation',
    shortRule: 'NEVER place emojis in sidebars, buttons, headers, or table badges; use single-weight line icons.',
    category: 'content',
    defaultEnabled: true,
  },
  {
    id: 'no-arbitrary-spacing',
    label: 'No arbitrary pixel spacing values',
    shortRule: 'NEVER invent arbitrary pixel spacing (e.g. p-[13px], gap-[19px]); strictly obey the 4px/8px grid.',
    category: 'layout',
    defaultEnabled: true,
  },
  {
    id: 'no-filler-cards',
    label: 'No decorative filler cards',
    shortRule: 'NEVER pad grids with decorative stat cards, fake uptime claims, or placeholder company names.',
    category: 'content',
    defaultEnabled: true,
  },
  {
    id: 'no-pure-black',
    label: 'No pure black backgrounds',
    shortRule:
      'NEVER use pure zero-luminance black for dark surfaces; use calibrated matte charcoal or deep charcoal canvas tokens.',
    category: 'visual',
    defaultEnabled: true,
  },
  {
    id: 'no-nested-cards',
    label: 'No cards stacked inside cards',
    shortRule: 'NEVER nest bordered cards inside other bordered cards; use hairline dividers or flat sections instead.',
    category: 'layout',
    defaultEnabled: true,
  },
  {
    id: 'no-glassmorphism',
    label: 'No glassmorphism blur overload',
    shortRule: 'NEVER use translucent backdrop-blur panels over noisy backgrounds in operational app views.',
    category: 'visual',
    defaultEnabled: false,
  },
  {
    id: 'no-centered-dashboards',
    label: 'No centered dashboard copy',
    shortRule: 'NEVER center-align application headers, form labels, or table columns; keep strict left alignment.',
    category: 'layout',
    defaultEnabled: false,
  },
  {
    id: 'no-unlabeled-icons',
    label: 'No unlabeled icon actions',
    shortRule: 'NEVER ship icon-only buttons without a visible label, aria-label, and keyboard-accessible tooltip.',
    category: 'content',
    defaultEnabled: false,
  },
];

export const DEFAULT_BANNED_IDS = ANTI_TASTE_RULES.filter((r) => r.defaultEnabled).map((r) => r.id);
