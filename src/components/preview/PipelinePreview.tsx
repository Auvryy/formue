import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';
import { AppShellFrame } from './AppShellFrame';

type DealStage = 'Discovery' | 'Proposal' | 'Negotiation' | 'Closing';
type StageFilter = 'All' | DealStage;

interface DealItem {
  id: string;
  account: string;
  owner: string;
  value: number;
  stage: DealStage;
  closeDate: string;
}

interface PipelinePreviewProps {
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
}

const STAGES: ReadonlyArray<DealStage> = ['Discovery', 'Proposal', 'Negotiation', 'Closing'];

const STAGE_PROB: Record<DealStage, number> = {
  Discovery: 25,
  Proposal: 50,
  Negotiation: 75,
  Closing: 90,
};

const INITIAL_DEALS: ReadonlyArray<DealItem> = [
  { id: 'DL-201', account: 'Kestrel Archival', owner: 'HJ', value: 42000, stage: 'Negotiation', closeDate: 'Jan 18' },
  { id: 'DL-202', account: 'Bremner Paper', owner: 'NO', value: 28500, stage: 'Closing', closeDate: 'Jan 09' },
  { id: 'DL-203', account: 'Sable Objects', owner: 'TL', value: 36000, stage: 'Proposal', closeDate: 'Feb 04' },
  { id: 'DL-204', account: 'Tamar Foundry', owner: 'CD', value: 19000, stage: 'Discovery', closeDate: 'Feb 19' },
  { id: 'DL-205', account: 'Ostenberg Mill', owner: 'HJ', value: 54000, stage: 'Proposal', closeDate: 'Jan 29' },
];

export function PipelinePreview({
  sidebarPreset,
  isMobileFrame,
  onShowToast,
  onSelectTemplate,
}: PipelinePreviewProps) {
  const [deals, setDeals] = useState<DealItem[]>(() => INITIAL_DEALS.map((d) => ({ ...d })));
  const [stageFilter, setStageFilter] = useState<StageFilter>('All');

  const totalValue = useMemo(() => deals.reduce((s, d) => s + d.value, 0), [deals]);
  const weightedForecast = useMemo(
    () => Math.round(deals.reduce((s, d) => s + (d.value * STAGE_PROB[d.stage]) / 100, 0)),
    [deals]
  );

  const stageTotals = useMemo(
    () =>
      STAGES.map((stage) => ({
        stage,
        value: deals.filter((d) => d.stage === stage).reduce((s, d) => s + d.value, 0),
      })),
    [deals]
  );

  const filtered = useMemo(
    () => deals.filter((d) => stageFilter === 'All' || d.stage === stageFilter),
    [deals, stageFilter]
  );

  const advanceDeal = (deal: DealItem) => {
    const idx = STAGES.indexOf(deal.stage);
    const nextStage = STAGES[(idx + 1) % STAGES.length];
    setDeals((prev) => prev.map((d) => (d.id === deal.id ? { ...d, stage: nextStage } : d)));
    onShowToast(`${deal.account} moved to ${nextStage}.`);
  };

  return (
    <AppShellFrame
      activeTemplate="pipeline"
      title="Pipeline"
      subtitle="Weighted forecast and active account deals"
      sidebarPreset={sidebarPreset}
      isMobileFrame={isMobileFrame}
      onSelectTemplate={onSelectTemplate}
    >
      <div className="space-y-4">
        <div className="pv-card space-y-3 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="pv-muted-text text-[11.5px]">Weighted forecast</div>
              <div className="pv-heading pv-mono text-[24px] font-semibold">
                ${weightedForecast.toLocaleString()}
              </div>
            </div>
            <div className="pv-muted-text pv-mono text-[12px]">
              Total pipeline ${totalValue.toLocaleString()}
            </div>
          </div>

          <div
            className="flex h-3 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: 'var(--pv-surface-muted)' }}
          >
            {stageTotals.map((st, idx) => {
              const pct = totalValue > 0 ? (st.value / totalValue) * 100 : 0;
              if (pct === 0) return null;
              const opacity = [0.35, 0.55, 0.78, 1][idx];
              return (
                <span
                  key={st.stage}
                  title={`${st.stage}: $${st.value.toLocaleString()}`}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: 'var(--pv-accent)',
                    opacity,
                  }}
                />
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stageTotals.map((st) => (
              <div key={st.stage} className="text-[11.5px]">
                <span className="pv-muted-text">{st.stage}</span>
                <div className="pv-mono font-medium">${st.value.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...STAGES] as const).map((s) => (
            <button
              key={s}
              type="button"
              data-active={stageFilter === s}
              onClick={() => setStageFilter(s)}
              className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        <div className={`grid gap-3 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {filtered.map((deal) => {
            const prob = STAGE_PROB[deal.stage];
            return (
              <article key={deal.id} className="pv-card flex flex-col justify-between gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="pv-heading truncate text-[14.5px] font-semibold">
                      {deal.account}
                    </div>
                    <div className="pv-muted-text mt-0.5 text-[12px]">
                      {deal.id} · Close {deal.closeDate}
                    </div>
                  </div>
                  <span className="pv-badge shrink-0 text-[11px]">{deal.stage}</span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t pt-3" style={{ borderColor: 'var(--pv-border)' }}>
                  <div className="flex items-baseline gap-2">
                    <span className="pv-mono text-[16px] font-semibold">
                      ${deal.value.toLocaleString()}
                    </span>
                    <span className="pv-muted-text pv-mono text-[11.5px]">{prob}%</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => advanceDeal(deal)}
                    className="pv-btn-row pressable inline-flex items-center gap-1 px-2.5 py-1 text-[12px] font-medium cursor-pointer"
                  >
                    <span>{deal.stage === 'Closing' ? 'Cycle' : 'Advance'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </AppShellFrame>
  );
}
