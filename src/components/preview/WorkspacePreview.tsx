import { useMemo, useState } from 'react';
import { LayoutGrid, Plus, Search, Settings, Table2, X } from 'lucide-react';
import type { SidebarPresetId } from '../../presets';

type SitePage = 'overview' | 'orders' | 'settings';
type TableStatusFilter = 'All' | 'Active' | 'Review' | 'Paused';

interface WorkspacePreviewProps {
  sidebarPreset: SidebarPresetId;
  selectedBlocks: string[];
  selectedSet: Set<string>;
  isMobileFrame: boolean;
  fontName: string;
  densityName: string;
  onShowToast: (msg: string) => void;
  onOpenArchiveModal: (accountName: string, triggerEl: HTMLElement | null) => void;
  onInspectComponent: () => void;
}

const ORDERS = [
  {
    name: 'Bremner Paper',
    stage: 'Fulfillment ready',
    amount: '$24,600',
    value: 24600,
    due: 'Today',
    status: 'Active' as const,
  },
  {
    name: 'Ostenberg Mill',
    stage: 'Invoice issued',
    amount: '$18,200',
    value: 18200,
    due: 'Thu',
    status: 'Active' as const,
  },
  {
    name: 'Haldor Freight',
    stage: 'Customs review',
    amount: '$13,800',
    value: 13800,
    due: 'Fri',
    status: 'Review' as const,
  },
  {
    name: 'Dalrymple Press',
    stage: 'Proof approved',
    amount: '$11,400',
    value: 11400,
    due: 'Tue',
    status: 'Active' as const,
  },
  {
    name: 'Maltby Kilns',
    stage: 'Restock queued',
    amount: '$8,900',
    value: 8900,
    due: 'Mon',
    status: 'Paused' as const,
  },
];

const SITE_NAV_ITEMS: Array<{
  id: SitePage;
  label: string;
  icon: typeof LayoutGrid;
  count?: number;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'orders', label: 'Orders', icon: Table2, count: ORDERS.length },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function WorkspacePreview({
  sidebarPreset,
  selectedBlocks,
  selectedSet,
  isMobileFrame,
  fontName,
  densityName,
  onShowToast,
  onOpenArchiveModal,
  onInspectComponent,
}: WorkspacePreviewProps) {
  const [sitePage, setSitePage] = useState<SitePage>('overview');
  const [tableStatusFilter, setTableStatusFilter] = useState<TableStatusFilter>('All');
  const [tableSearch, setTableSearch] = useState('');
  const [tableSortDesc, setTableSortDesc] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState('https://hooks.penwith.test/tamar');
  const webhookInvalid = !webhookUrl.trim().startsWith('https://');

  const isIconRail = sidebarPreset === 'compact-icon';
  const isTopbarOnly = sidebarPreset === 'topbar-only';

  const hasTopBanner = selectedSet.has('overlays-feedback:top-banner');
  const hasInlineAlert = selectedSet.has('overlays-feedback:inline-alert');
  const hasEditorialFooter = selectedSet.has('headers-footers:editorial-footer');
  const hasStatusBar = selectedSet.has('headers-footers:app-status-bar');
  const hasPricingBlock = selectedBlocks.some((id) => id.startsWith('pricing:'));
  const hasChipBar = selectedSet.has('search-toolbar:active-chip-bar');
  const hasBentoSummary = selectedSet.has('kpi-activity:bento-summary');

  const filteredTableItems = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    const rows = ORDERS.filter((item) => {
      if (tableStatusFilter !== 'All' && item.status !== tableStatusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.stage.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
      );
    });
    return [...rows].sort((a, b) => (tableSortDesc ? b.value - a.value : a.value - b.value));
  }, [tableStatusFilter, tableSearch, tableSortDesc]);

  return (
    <div className="flex min-h-[620px] min-w-0 flex-1 flex-col">
      {hasTopBanner && (
        <div className="pv-block-status-bar flex flex-wrap items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-5 py-2 text-[12px]">
          <span>Penwith Goods Autumn Edition now ships across EU and US warehouses.</span>
          <span className="font-medium underline">Release notes →</span>
        </div>
      )}

      <div className="flex flex-1">
        {/* Simulated Workspace Sidebar */}
        {!isTopbarOnly && !isMobileFrame && (
          <div
            data-pv-sidebar={sidebarPreset}
            className="pv-sidebar hidden md:flex shrink-0 flex-col justify-between"
          >
            <div>
              <div
                className={`mb-5 flex items-center ${
                  isIconRail ? 'justify-center' : 'justify-between px-1.5'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
                    P
                  </span>
                  {!isIconRail && (
                    <span className="text-[14px] font-semibold tracking-[-0.01em]">Penwith</span>
                  )}
                </div>
                {!isIconRail && <Search className="pv-muted-text h-3.5 w-3.5" />}
              </div>

              <nav aria-label="Simulated app navigation" className="space-y-1">
                {SITE_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = sitePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      aria-label={item.label}
                      data-active={active}
                      onClick={() => setSitePage(item.id)}
                      className={`pv-nav-item flex w-full items-center ${
                        isIconRail ? 'justify-center px-0 py-2.5' : 'justify-between px-2.5 py-2'
                      } text-[13px] cursor-pointer`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 stroke-[1.7]" />
                        {!isIconRail && <span>{item.label}</span>}
                      </span>
                      {!isIconRail && item.count !== undefined && (
                        <span className="pv-muted-text pv-mono text-[11px]">{item.count}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div
              className={`pv-sidebar-footer flex items-center pt-3.5 ${
                isIconRail ? 'justify-center' : 'gap-2.5 px-1.5'
              }`}
            >
              <span className="pv-avatar flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-medium">
                NO
              </span>
              {!isIconRail && (
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-medium">Nadia Okafor</div>
                  <div className="pv-muted-text truncate text-[11px]">Product lead</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Workspace Area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {(isTopbarOnly || isMobileFrame) && (
            <div className="pv-topbar flex h-12 sm:h-13 items-center justify-between gap-2 px-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-6">
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <span className="pv-brand-mark flex h-6 w-6 items-center justify-center text-[11px] font-semibold">
                    P
                  </span>
                  <span className="text-[13.5px] sm:text-[14px] font-semibold">Penwith</span>
                </div>
                <nav
                  aria-label="Simulated app top navigation"
                  className="flex items-center gap-0.5 sm:gap-1"
                >
                  {SITE_NAV_ITEMS.map((item) => {
                    const active = sitePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-active={active}
                        onClick={() => setSitePage(item.id)}
                        className="pv-nav-item px-2 py-1 text-[12px] sm:px-2.5 sm:py-1.5 sm:text-[12.5px] cursor-pointer"
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </div>
              {!isMobileFrame && (
                <span className="pv-muted-text hidden sm:inline text-[12px]">Nadia Okafor</span>
              )}
            </div>
          )}

          {!isTopbarOnly && !isMobileFrame && (
            <div className="pv-topbar flex md:hidden h-12 items-center justify-between gap-2 px-3">
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="pv-brand-mark flex h-5 w-5 items-center justify-center text-[10px] font-semibold">
                  P
                </span>
                <span className="text-[13px] font-semibold">Penwith</span>
              </div>
              <nav aria-label="Simulated mobile app navigation" className="flex items-center gap-0.5">
                {SITE_NAV_ITEMS.map((item) => {
                  const active = sitePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-active={active}
                      onClick={() => setSitePage(item.id)}
                      className="pv-nav-item px-2 py-1 text-[11.5px] cursor-pointer"
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          )}

          <div className="pv-workspace flex-1">
            {sitePage === 'overview' && (
              <div className="pv-stack">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="pv-heading text-[26px] font-semibold leading-[1.15]">
                      Penwith Operations
                    </h1>
                    <p className="pv-muted-text mt-1 text-[14px]">
                      Live overview tracking trade accounts, Tamar Pay payouts, and fulfillment queues.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSitePage('orders')}
                      className="pv-btn-secondary pressable"
                    >
                      View orders
                    </button>
                    <button
                      type="button"
                      onClick={() => onShowToast('Draft trade order created.')}
                      className="pv-btn-primary pressable"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>New order</span>
                    </button>
                  </div>
                </div>

                {hasInlineAlert && (
                  <div className="pv-block-alert flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <div>
                      <div className="font-medium">Tamar Pay signing key rotates in 3 days</div>
                      <div className="pv-muted-text text-[12px]">
                        Generate a replacement key in Workspace Settings before expiration.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSitePage('settings')}
                      className="pv-btn-secondary"
                    >
                      Rotate key
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSitePage('orders')}
                    className="pv-input flex max-w-[440px] items-center justify-between gap-2 text-left text-[13px] cursor-pointer"
                  >
                    <span className="pv-muted-text flex min-w-0 items-center gap-2">
                      <Search className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">Search accounts, manifests, or invoices…</span>
                    </span>
                    <span className="pv-badge pv-mono shrink-0 text-[10.5px]">Orders</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="pv-badge pv-badge-success">
                      <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
                      Tamar Pay live
                    </span>
                    <span className="pv-badge pv-badge-warning">
                      <span className="pv-warning-dot h-1.5 w-1.5 rounded-full" />
                      1 review
                    </span>
                  </div>
                </div>

                {hasChipBar && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                    <span className="pv-badge">Status: Open</span>
                    <span className="pv-badge">Region: EU &amp; US</span>
                    <span className="pv-badge">Rail: Tamar Pay</span>
                  </div>
                )}

                {/* KPI Strip OR Bento Summary */}
                {hasBentoSummary ? (
                  <div
                    className={`pv-bento-summary ${isMobileFrame ? '' : 'pv-bento-summary-desktop'}`}
                  >
                    <div className="pv-card flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="pv-muted-text text-[12.5px] font-medium">
                          Open Order Pipeline
                        </span>
                        <span className="pv-badge pv-badge-success">+14.2% vs last month</span>
                      </div>
                      <div>
                        <div className="pv-heading pv-mono text-[38px] font-semibold leading-none">
                          $76,900
                        </div>
                        <p className="pv-muted-text mt-2 text-[12.5px]">
                          Across 5 trade accounts settling via Tamar Pay.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3.5">
                      <div className="pv-card pv-card-compact flex-1">
                        <div className="pv-muted-text text-[12px] font-medium">Active Accounts</div>
                        <div className="mt-1.5 flex items-baseline justify-between gap-2">
                          <span className="pv-heading pv-mono text-[22px] font-semibold">5</span>
                          <span className="pv-muted-text pv-mono text-[11.5px]">3 ready</span>
                        </div>
                      </div>
                      <div className="pv-card pv-card-compact flex-1">
                        <div className="pv-muted-text text-[12px] font-medium">Avg Dispatch</div>
                        <div className="mt-1.5 flex items-baseline justify-between gap-2">
                          <span className="pv-heading pv-mono text-[22px] font-semibold">14.2h</span>
                          <span className="pv-success-text pv-mono text-[11.5px] font-medium">
                            On target
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`grid grid-cols-1 gap-4 ${isMobileFrame ? '' : 'sm:grid-cols-3'}`}
                  >
                    <div className="pv-card pv-card-compact">
                      <div className="pv-muted-text text-[12px] font-medium">Open Pipeline</div>
                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <span className="pv-heading pv-mono text-[24px] font-semibold">
                          $76,900
                        </span>
                        <span className="pv-success-text pv-mono text-[12px] font-medium">
                          +14.2%
                        </span>
                      </div>
                    </div>
                    <div className="pv-card pv-card-compact">
                      <div className="pv-muted-text text-[12px] font-medium">Active Accounts</div>
                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <span className="pv-heading pv-mono text-[24px] font-semibold">5</span>
                        <span className="pv-muted-text pv-mono text-[12px]">3 shipping soon</span>
                      </div>
                    </div>
                    <div className="pv-card pv-card-compact">
                      <div className="pv-muted-text text-[12px] font-medium">Avg Fulfillment</div>
                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <span className="pv-heading pv-mono text-[24px] font-semibold">14.2h</span>
                        <span className="pv-success-text pv-mono text-[12px] font-medium">
                          On target
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Asymmetric Lower Section: Recent Orders + Activity Feed */}
                <div
                  className={`grid grid-cols-1 gap-5 ${isMobileFrame ? '' : 'lg:grid-cols-12'}`}
                >
                  <div className={isMobileFrame ? '' : 'lg:col-span-7'}>
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-[14px] font-medium">Recent Orders</h2>
                      <button
                        type="button"
                        onClick={() => setSitePage('orders')}
                        className="pv-muted-text text-[12.5px] font-medium cursor-pointer"
                      >
                        See all
                      </button>
                    </div>

                    <div className="pv-list-gap">
                      {ORDERS.map((item) => (
                        <div
                          key={item.name}
                          className="pv-card pv-card-compact flex items-center justify-between gap-4"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="pv-row-avatar flex h-8 w-8 shrink-0 items-center justify-center text-xs font-semibold">
                              {item.name[0]}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-[13.5px] font-medium">{item.name}</div>
                              <div className="pv-muted-text truncate text-[12px]">{item.stage}</div>
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <div className="pv-mono text-[13.5px] font-medium">{item.amount}</div>
                            <div className="pv-muted-text text-[12px]">{item.due}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={isMobileFrame ? '' : 'lg:col-span-5'}>
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-[14px] font-medium">Activity Feed</h2>
                      <button
                        type="button"
                        onClick={onInspectComponent}
                        className="pv-muted-text text-[12px] cursor-pointer"
                      >
                        Blocks →
                      </button>
                    </div>
                    <div className="pv-card space-y-3 text-[13px]">
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex items-start gap-2">
                          <span className="pv-success-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                          <span>
                            Invoice #1048 paid by Bremner Paper
                            <span className="pv-muted-text block text-[11.5px]">
                              $24,600 · Tamar Pay
                            </span>
                          </span>
                        </span>
                        <time className="pv-muted-text pv-mono shrink-0 text-[11px]">2m</time>
                      </div>
                      <div className="pv-divider-top flex items-start justify-between gap-3 pt-3">
                        <span className="flex items-start gap-2">
                          <span className="pv-warning-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                          <span>
                            Haldor Freight awaiting customs manifest
                            <span className="pv-muted-text block text-[11.5px]">Due Fri</span>
                          </span>
                        </span>
                        <time className="pv-muted-text pv-mono shrink-0 text-[11px]">19m</time>
                      </div>
                      <div className="pv-divider-top flex items-start justify-between gap-3 pt-3">
                        <span className="flex items-start gap-2">
                          <span className="pv-success-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                          <span>
                            Task Lamp No. 4 restocked (42 units)
                            <span className="pv-muted-text block text-[11.5px]">
                              Logged by Hanna Järvinen
                            </span>
                          </span>
                        </span>
                        <time className="pv-muted-text pv-mono shrink-0 text-[11px]">1h</time>
                      </div>
                      <div className="pv-divider-top pt-3">
                        <div className="pv-muted-text text-[11.5px]">Active system pairing</div>
                        <div className="pv-heading mt-1 text-[16px] font-semibold">
                          {fontName} · {densityName}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {hasPricingBlock && (
                  <div className="pv-divider-top pt-6">
                    <h2 className="pv-heading text-[18px] font-semibold">Workspace Plans</h2>
                    <div
                      className={`mt-4 grid grid-cols-1 gap-4 ${
                        isMobileFrame ? '' : 'sm:grid-cols-2'
                      }`}
                    >
                      <div className="pv-card flex flex-col justify-between gap-4">
                        <div>
                          <div className="text-[14px] font-medium">Starter</div>
                          <div className="pv-heading pv-mono mt-1 text-[26px] font-semibold">
                            $0
                          </div>
                          <p className="pv-muted-text mt-1 text-[12.5px]">
                            3 active storefronts and standard Tamar Pay webhooks.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onShowToast('Starter plan selected.')}
                          className="pv-btn-secondary w-full justify-center"
                        >
                          Start free
                        </button>
                      </div>
                      <div className="pv-block-featured flex flex-col justify-between gap-4 p-5">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[14px] font-semibold">Operations</span>
                            <span className="pv-badge">Recommended</span>
                          </div>
                          <div className="pv-heading pv-mono mt-1 text-[26px] font-semibold">
                            $49 / mo
                          </div>
                          <p className="pv-muted-text mt-1 text-[12.5px]">
                            Unlimited seats, audit logs, and automated payout matching.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onShowToast('Operations plan selected.')}
                          className="pv-btn-primary w-full justify-center"
                        >
                          Upgrade plan
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {sitePage === 'orders' && (
              <div className="pv-stack">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="pv-heading text-[24px] font-semibold">Orders</h1>
                    <p className="pv-muted-text mt-1 text-[13.5px]">
                      Searchable, filterable table preview powered by your active table preset.
                    </p>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    role="group"
                    aria-label="Filter accounts by status"
                  >
                    {(['All', 'Active', 'Review', 'Paused'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        data-active={tableStatusFilter === status ? 'true' : 'false'}
                        onClick={() => setTableStatusFilter(status)}
                        className="pv-btn-row pressable"
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative max-w-[360px]">
                  <label htmlFor="pv-orders-search" className="sr-only">
                    Search orders by account or stage
                  </label>
                  <Search className="pv-muted-text pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
                  <input
                    id="pv-orders-search"
                    type="search"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Filter accounts or stage…"
                    className="pv-input pv-input-search"
                  />
                  {tableSearch && (
                    <button
                      type="button"
                      aria-label="Clear table search"
                      onClick={() => setTableSearch('')}
                      className="pv-muted-text absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {filteredTableItems.length === 0 ? (
                  <div className="pv-block-empty flex flex-col items-start gap-3 p-8">
                    <div className="text-[14px] font-medium">No matching accounts</div>
                    <p className="pv-muted-text text-[13px]">
                      Clear your search query or switch back to all statuses.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setTableSearch('');
                        setTableStatusFilter('All');
                      }}
                      className="pv-btn-secondary"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="pv-table-wrap">
                    <table className="pv-table">
                      <thead>
                        <tr>
                          <th>Account</th>
                          <th>Status</th>
                          <th>
                            <button
                              type="button"
                              onClick={() => setTableSortDesc((v) => !v)}
                              className="inline-flex items-center gap-1 font-medium cursor-pointer"
                            >
                              <span>Value</span>
                              <span aria-hidden="true">{tableSortDesc ? '↓' : '↑'}</span>
                            </button>
                          </th>
                          <th>Due</th>
                          <th className="text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTableItems.map((item, idx) => (
                          <tr key={item.name}>
                            <td className="font-medium">
                              <div>{item.name}</div>
                              <div className="pv-muted-text text-[11.5px] font-normal">
                                {item.stage}
                              </div>
                            </td>
                            <td>
                              <span
                                className={`pv-badge ${
                                  item.status === 'Active'
                                    ? 'pv-badge-success'
                                    : item.status === 'Review'
                                      ? 'pv-badge-warning'
                                      : ''
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="pv-mono">{item.amount}</td>
                            <td className="pv-muted-text">{item.due}</td>
                            <td className="text-right">
                              <button
                                type="button"
                                data-testid={idx === 0 ? 'preview-trigger-modal' : undefined}
                                onClick={(e) => onOpenArchiveModal(item.name, e.currentTarget)}
                                className="pv-btn-row pressable"
                              >
                                Archive
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {sitePage === 'settings' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (webhookInvalid) {
                    onShowToast('Fix the webhook URL (must start with https://) before saving.');
                    return;
                  }
                  onShowToast('Workspace settings saved.');
                }}
                className="pv-stack max-w-[560px]"
              >
                <div>
                  <h1 className="pv-heading text-[24px] font-semibold">Workspace Settings</h1>
                  <p className="pv-muted-text mt-1 text-[13.5px]">
                    Manage Penwith Goods defaults, notification switches, and Tamar Pay webhooks.
                  </p>
                </div>

                <div className="pv-card flex flex-col gap-4">
                  <div>
                    <label
                      htmlFor="pv-workspace-name"
                      className="mb-1.5 block text-[13px] font-medium"
                    >
                      Workspace name
                    </label>
                    <input
                      id="pv-workspace-name"
                      type="text"
                      defaultValue="Penwith Goods"
                      className="pv-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pv-workspace-webhook"
                      className="mb-1.5 block text-[13px] font-medium"
                    >
                      Tamar Pay webhook endpoint
                    </label>
                    <input
                      id="pv-workspace-webhook"
                      type="text"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      aria-invalid={webhookInvalid}
                      className={webhookInvalid ? 'pv-input pv-input-error' : 'pv-input'}
                    />
                    {webhookInvalid ? (
                      <div className="pv-danger-text mt-1 text-[11.5px]" role="alert">
                        Endpoint must use HTTPS before enabling retries.
                      </div>
                    ) : (
                      <div className="pv-muted-text mt-1 text-[11.5px]">
                        Verified HTTPS endpoint for Tamar Pay payout events.
                      </div>
                    )}
                  </div>

                  <div className="pv-divider-top flex items-center justify-between pt-3">
                    <div>
                      <div className="text-[13px] font-medium">Auto-archive shipped orders</div>
                      <div className="pv-muted-text text-[12px]">
                        Move delivered orders out of active queue after 14 days
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-label="Auto-archive shipped orders"
                      aria-checked={autoSave}
                      onClick={() => setAutoSave((v) => !v)}
                      className="pv-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full cursor-pointer"
                    >
                      <span className="pv-switch-thumb inline-block h-3.5 w-3.5 rounded-full" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[13px] font-medium">Weekly digest</div>
                      <div className="pv-muted-text text-[12px]">
                        Sent to Nadia Okafor &amp; Hanna Järvinen every Monday
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-label="Weekly digest"
                      aria-checked={weeklyDigest}
                      onClick={() => setWeeklyDigest((v) => !v)}
                      className="pv-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full cursor-pointer"
                    >
                      <span className="pv-switch-thumb inline-block h-3.5 w-3.5 rounded-full" />
                    </button>
                  </div>

                  <div className="pv-divider-top flex flex-wrap items-center justify-end gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setSitePage('overview')}
                      className="pv-btn-secondary pressable"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      data-testid="preview-trigger-toast"
                      className="pv-btn-primary pressable"
                    >
                      Save changes
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {hasEditorialFooter ? (
            <footer className="pv-divider-top mt-auto px-6 py-8 text-[12.5px]">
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
                  <div className="font-medium">Operations</div>
                  <div className="pv-muted-text">Orders</div>
                  <div className="pv-muted-text">Tamar Pay</div>
                </div>
                <div className="space-y-1">
                  <div className="font-medium">Resources</div>
                  <div className="pv-muted-text">Spec sheets</div>
                  <div className="pv-muted-text">Status</div>
                </div>
                <div className="space-y-1">
                  <div className="font-medium">Studio</div>
                  <div className="pv-muted-text">Privacy</div>
                  <div className="pv-muted-text">Contact</div>
                </div>
              </div>
            </footer>
          ) : hasStatusBar ? (
            <footer className="pv-block-status-bar pv-mono mt-auto flex items-center justify-between rounded-none border-x-0 border-b-0 px-5 py-2 text-[11px]">
              <span className="flex items-center gap-1.5">
                <span className="pv-success-dot h-1.5 w-1.5 rounded-full" />
                <span>Synced · production</span>
              </span>
              <span className="pv-muted-text">Penwith v2.6</span>
            </footer>
          ) : (
            <footer className="pv-divider-top mt-auto flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-[12px]">
              <span className="pv-muted-text">Penwith Goods · Preview workspace</span>
              <span className="pv-muted-text">Privacy · Terms · Status</span>
            </footer>
          )}
        </div>
      </div>
    </div>
  );
}
