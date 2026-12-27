import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { FontPairing } from '../../presets';
import type { PreviewArchetype } from './StorefrontPreview';

type EssayCategory = 'All' | 'Materials' | 'Interfaces' | 'Craft' | 'Typography';

interface EssayItem {
  id: string;
  title: string;
  category: Exclude<EssayCategory, 'All'>;
  readTime: string;
  deck: string;
  date: string;
  author: string;
  excerpt: string;
  image?: string;
  alt?: string;
}

interface EditorialPreviewProps {
  fonts: FontPairing;
  selectedSet: Set<string>;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSwitchArchetype: (next: PreviewArchetype) => void;
}

const BASE = import.meta.env.BASE_URL;

const ESSAY_CATEGORIES: ReadonlyArray<EssayCategory> = [
  'All',
  'Materials',
  'Interfaces',
  'Craft',
  'Typography',
];

const ESSAYS: ReadonlyArray<EssayItem> = [
  {
    id: 'matte-paper',
    title: 'Why matte paper softens glare longer than tinted glass',
    category: 'Materials',
    readTime: '6 min',
    deck: 'Notes on cotton rag reflectance, ink tooth, and afternoon desk light.',
    date: 'Oct 14, 2026',
    author: 'Hanna Järvinen',
    excerpt:
      'Laid 120 gsm rag scatters raking daylight across shallow cotton fibers instead of bouncing a specular edge straight back into the eye. Paired with warm gray ink, contrast holds steady from overcast morning light through late dusk without fatigue.',
    image: `${BASE}images/specimen-desk.jpg`,
    alt: 'Minimal silver mechanical keyboard frame and cloth-bound notebook resting on ash wood desk',
  },
  {
    id: 'hairlines-shadows',
    title: 'Hairlines over shadows: spacing calm dashboards',
    category: 'Interfaces',
    readTime: '5 min',
    deck: 'How 1px borders and consistent vertical rhythm replace nested card chrome.',
    date: 'Sep 29, 2026',
    author: 'Nadia Okafor',
    excerpt:
      'When every panel casts an elevation blur, hierarchy dissolves into soft noise. Replacing stacked borders with single horizontal rules and deliberate padding jumps lets numbers and statuses carry the frame effortlessly.',
  },
  {
    id: 'brass-tolerances',
    title: 'Turning brass tolerances by ear on a manual lathe',
    category: 'Craft',
    readTime: '8 min',
    deck: 'Inside a twelve-piece batch of pocket rulers machined without CNC presets.',
    date: 'Sep 11, 2026',
    author: 'Hanna Järvinen',
    excerpt:
      'Solid C360 bar stock changes pitch the instant a carbide bit begins to chatter. Each 150 mm scale ruler leaves the fixture lightly chamfered so the metric and pica graduations stay legible even as the surface patinates.',
  },
  {
    id: 'tabular-numerals',
    title: 'Setting tabular numerals for quiet financial ledgers',
    category: 'Typography',
    readTime: '4 min',
    deck: 'Practical pairings and alignment checks for multi-currency balance columns.',
    date: 'Aug 26, 2026',
    author: 'Nadia Okafor',
    excerpt:
      'Proportional digits feel graceful inside essays, yet drift awkwardly inside order totals. Switching price columns and timestamps to fixed-width lining figures locks vertical scanning down to the decimal point.',
  },
];

export function EditorialPreview({
  fonts,
  selectedSet,
  isMobileFrame,
  onShowToast,
  onSwitchArchetype,
}: EditorialPreviewProps) {
  const [category, setCategory] = useState<EssayCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const hasTopBanner = selectedSet.has('overlays-feedback:top-banner');
  const hasEditorialFooter = selectedSet.has('headers-footers:editorial-footer');
  const hasStatusBar = selectedSet.has('headers-footers:app-status-bar');

  const filteredEssays = useMemo(() => {
    if (category === 'All') return ESSAYS;
    return ESSAYS.filter((essay) => essay.category === category);
  }, [category]);

  const leadEssay = filteredEssays[0] ?? ESSAYS[0];
  const secondaryEssays = filteredEssays.slice(1);

  const handleDispatchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError('Enter an email address to receive the monthly dispatch.');
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(trimmed)) {
      setEmailError('Enter a valid email address (for example, name@studio.org).');
      return;
    }
    setEmailError(null);
    setSubscribedEmail(trimmed);
    setEmail('');
    onShowToast(`Subscribed ${trimmed} to the Penwith dispatch.`);
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {hasTopBanner && (
        <div className="pv-block-status-bar flex flex-wrap items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-5 py-2 text-[12px]">
          <span>Issue 12 print monograph ships in November with laid cotton wrap.</span>
          <span className="font-medium underline">Reserve copy →</span>
        </div>
      )}

      {/* Minimal Monograph Header */}
      <header className="pv-topbar flex h-13 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
            P
          </span>
          <span className="pv-heading text-[15px] font-semibold tracking-[-0.01em]">
            Penwith Journal
          </span>
        </div>
        <div className="flex items-center gap-4 text-[12.5px]">
          <span className="pv-mono pv-muted-text hidden sm:inline">Issue 12 · Autumn 2026</span>
          <button
            type="button"
            onClick={() => onSwitchArchetype('storefront')}
            className="font-medium cursor-pointer"
          >
            Shop objects →
          </button>
        </div>
      </header>

      <div className="pv-workspace pv-stack flex-1">
        {/* Masthead & Active Typography Pairing Readout */}
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[52ch]">
              <span className="pv-eyebrow">Monograph · Essays &amp; Field Notes</span>
              <h1 className="pv-heading mt-2 text-[32px] font-semibold leading-[1.06] sm:text-[42px]">
                Quiet notes on material, type, and toolmaking.
              </h1>
            </div>
            <div className="pv-muted-text pv-mono text-[11.5px]">
              4 essays · Updated Oct 2026
            </div>
          </div>

          <div className="pv-type-specimen-band flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[12.5px]">
              <div>
                <span className="pv-eyebrow mr-2">Heading</span>
                <span className="pv-heading font-semibold">{fonts.headingFont}</span>
              </div>
              <div>
                <span className="pv-eyebrow mr-2">Body</span>
                <span>{fonts.bodyFont}</span>
              </div>
              <div>
                <span className="pv-eyebrow mr-2">Mono</span>
                <span className="pv-mono">{fonts.monoFont}</span>
              </div>
            </div>
            <div className="pv-mono pv-muted-text text-[11.5px]">
              {fonts.name} · tracking {fonts.headingTracking}
            </div>
          </div>
        </section>

        {/* Category Filter Row */}
        <div
          role="group"
          aria-label="Filter essays by topic"
          className="pv-hairline-bottom flex flex-wrap items-center gap-1.5 pb-4"
        >
          {ESSAY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              data-active={category === cat ? 'true' : 'false'}
              onClick={() => setCategory(cat)}
              className="pv-pill-filter"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Asymmetric Featured Essay Layout */}
        <article
          className={`pv-editorial-split ${isMobileFrame ? '' : 'pv-editorial-split-desktop'}`}
        >
          <div className="flex flex-col gap-3.5">
            <div className="pv-mono pv-muted-text flex flex-wrap items-center gap-2 text-[11.5px]">
              <span className="pv-badge">{leadEssay.category}</span>
              <span>{leadEssay.date}</span>
              <span aria-hidden="true">·</span>
              <span>{leadEssay.readTime} read</span>
            </div>
            <h2 className="pv-heading text-[26px] font-semibold leading-[1.12] sm:text-[32px]">
              {leadEssay.title}
            </h2>
            <p className="pv-muted-text max-w-[48ch] text-[15px] leading-relaxed">
              {leadEssay.deck}
            </p>
            {expandedId === leadEssay.id && (
              <p className="pv-hairline-top max-w-[54ch] pt-3 text-[14px] leading-relaxed">
                {leadEssay.excerpt}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-[13px]">
              <button
                type="button"
                aria-expanded={expandedId === leadEssay.id}
                onClick={() =>
                  setExpandedId((prev) => (prev === leadEssay.id ? null : leadEssay.id))
                }
                className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4 cursor-pointer"
              >
                <span>{expandedId === leadEssay.id ? 'Close note' : 'Read excerpt'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <span className="pv-muted-text">By {leadEssay.author}</span>
            </div>
          </div>

          <div className="pv-block-media aspect-[4/3] overflow-hidden">
            <img
              src={leadEssay.image ?? `${BASE}images/specimen-lamp.jpg`}
              alt={leadEssay.alt ?? 'Turned aluminum architectural task lamp on stone surface'}
              className="h-full w-full object-cover"
            />
          </div>
        </article>

        {/* Remaining Essays Hairline Index */}
        {secondaryEssays.length > 0 && (
          <section className="pv-hairline-top pt-2">
            <div className="divide-y divide-[var(--pv-border)]">
              {secondaryEssays.map((essay) => (
                <article
                  key={essay.id}
                  className="flex flex-col gap-2 py-5"
                >
                  <div
                    className={`flex flex-wrap items-baseline justify-between gap-2 ${
                      isMobileFrame ? '' : 'sm:flex-nowrap'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="pv-mono pv-muted-text mb-1 flex flex-wrap items-center gap-2 text-[11px]">
                        <span>{essay.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{essay.readTime}</span>
                        <span aria-hidden="true">·</span>
                        <span>{essay.author}</span>
                      </div>
                      <h3 className="pv-heading text-[19px] font-semibold leading-snug">
                        {essay.title}
                      </h3>
                      <p className="pv-muted-text mt-1 max-w-[56ch] text-[13.5px]">{essay.deck}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 pt-1 sm:pt-0">
                      <time className="pv-mono pv-muted-text text-[12px]">{essay.date}</time>
                      <button
                        type="button"
                        aria-expanded={expandedId === essay.id}
                        onClick={() =>
                          setExpandedId((prev) => (prev === essay.id ? null : essay.id))
                        }
                        className="text-[12.5px] font-medium underline underline-offset-4 cursor-pointer"
                      >
                        {expandedId === essay.id ? 'Close' : 'Read'}
                      </button>
                    </div>
                  </div>
                  {expandedId === essay.id && (
                    <p className="pv-muted-text mt-1 max-w-[60ch] text-[13.5px] leading-relaxed">
                      {essay.excerpt}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Hairline Pull-Quote */}
        <figure className="pv-pullquote">
          <blockquote className="pv-heading text-[22px] font-medium leading-[1.3] sm:text-[26px]">
            “A well-spaced hairline tells the eye where to pause without asking for applause.”
          </blockquote>
          <figcaption className="pv-muted-text pv-mono mt-3 text-[11.5px]">
            — Hanna Järvinen, Field Notes on Interfaces (Issue 12)
          </figcaption>
        </figure>

        {/* Interactive Newsletter / Dispatch Form */}
        <section className="pv-dispatch-card">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-[40ch]">
              <span className="pv-eyebrow">Monthly Dispatch</span>
              <h2 className="pv-heading mt-1 text-[20px] font-semibold">
                One quiet note per batch release.
              </h2>
              <p className="pv-muted-text mt-1 text-[13px] leading-relaxed">
                New essays, mill stock updates, and paper specimens. No tracking pixels.
              </p>
            </div>

            {subscribedEmail ? (
              <div
                role="status"
                className="flex flex-wrap items-center gap-3 text-[13px]"
              >
                <span className="pv-badge pv-badge-success">
                  <Check className="h-3.5 w-3.5" />
                  Subscribed
                </span>
                <span className="pv-muted-text">{subscribedEmail}</span>
                <button
                  type="button"
                  onClick={() => setSubscribedEmail(null)}
                  className="text-[12px] font-medium underline underline-offset-4 cursor-pointer"
                >
                  Change email
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleDispatchSubmit}
                noValidate
                className="w-full max-w-[380px] space-y-1.5"
              >
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label htmlFor="pv-dispatch-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="pv-dispatch-email"
                    type="email"
                    value={email}
                    autoComplete="email"
                    aria-invalid={emailError ? 'true' : 'false'}
                    aria-describedby={emailError ? 'pv-dispatch-error' : undefined}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="name@studio.org"
                    className={`pv-input flex-1 ${emailError ? 'pv-input-error' : ''}`}
                  />
                  <button type="submit" className="pv-btn-primary shrink-0 justify-center pressable">
                    Subscribe
                  </button>
                </div>
                {emailError && (
                  <p id="pv-dispatch-error" role="alert" className="pv-danger-text text-[12px]">
                    {emailError}
                  </p>
                )}
              </form>
            )}
          </div>
        </section>
      </div>

      {/* Footer */}
      {hasEditorialFooter ? (
        <footer className="pv-divider-top px-6 py-8 text-[12.5px]">
          <div className={`grid grid-cols-2 gap-6 ${isMobileFrame ? '' : 'sm:grid-cols-4'}`}>
            <div>
              <div className="flex items-center gap-2 font-semibold">
                <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px]">
                  P
                </span>
                <span>Penwith</span>
              </div>
              <p className="pv-muted-text mt-2 text-[12px]">
                Quiet tools, archival paper, and small-batch desk objects.
              </p>
            </div>
            <div className="space-y-1">
              <div className="font-medium">Topics</div>
              <div className="pv-muted-text">Materials</div>
              <div className="pv-muted-text">Interfaces</div>
            </div>
            <div className="space-y-1">
              <div className="font-medium">Archive</div>
              <div className="pv-muted-text">Issue 12</div>
              <div className="pv-muted-text">Issue 11</div>
            </div>
            <div className="space-y-1">
              <div className="font-medium">Studio</div>
              <div className="pv-muted-text">Colophon</div>
              <div className="pv-muted-text">Dispatch</div>
            </div>
          </div>
        </footer>
      ) : hasStatusBar ? (
        <footer className="pv-block-status-bar pv-mono flex items-center justify-between rounded-none border-x-0 border-b-0 px-5 py-2 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
            <span>Issue 12 · Print &amp; Digital</span>
          </span>
          <span className="pv-muted-text">Penwith Journal</span>
        </footer>
      ) : (
        <footer className="pv-divider-top flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-[12px]">
          <span className="pv-muted-text">Penwith Journal · Preview edition</span>
          <span className="pv-muted-text">ISSN 2754-8104 · Colophon</span>
        </footer>
      )}
    </div>
  );
}
