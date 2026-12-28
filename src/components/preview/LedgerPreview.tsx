import { useMemo, useState } from 'react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';
import { AppShellFrame } from './AppShellFrame';

type PeriodId = '30d' | '90d' | 'YTD';
type InvoiceFilter = 'All' | 'Paid' | 'Pending' | 'Overdue';

interface InvoiceRow {
  id: string;
  client: string;
  issued: string;
  amount: number;
  status: Exclude<InvoiceFilter, 'All'>;
}

interface LedgerPreviewProps {
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
}

const PERIOD_BASE: Record<PeriodId, { settled: number; payoutDate: string }> = {
  '30d': { settled: 64200, payoutDate: 'Fri, Jan 2' },
  '90d': { settled: 192400, payoutDate: 'Fri, Jan 2' },
  YTD: { settled: 748900, payoutDate: 'Fri, Jan 2' },
};

const INITIAL_INVOICES: ReadonlyArray<InvoiceRow> = [
  { id: 'INV-4091', client: 'Bremner Paper', issued: 'Dec 18', amount: 14800, status: 'Paid' },
  { id: 'INV-4092', client: 'Ostenberg Mill', issued: 'Dec 20', amount: 11250, status: 'Pending' },
  { id: 'INV-4093', client: 'Haldor Freight', issued: 'Dec 08', amount: 8900, status: 'Overdue' },
  { id: 'INV-4094', client: 'Dalrymple Press', issued: 'Dec 21', amount: 16400, status: 'Paid' },
  { id: 'INV-4095', client: 'Maltby Kilns', issued: 'Dec 24', amount: 7400, status: 'Pending' },
];

export function LedgerPreview({
  sidebarPreset,
  isMobileFrame,
  onShowToast,
  onSelectTemplate,
}: LedgerPreviewProps) {
  const [period, setPeriod] = useState<PeriodId>('90d');
  const [statusFilter, setStatusFilter] = useState<InvoiceFilter>('All');
  const [invoices, setInvoices] = useState<InvoiceRow[]>(() =>
    INITIAL_INVOICES.map((inv) => ({ ...inv }))
  );

  const filtered = useMemo(
    () => invoices.filter((inv) => statusFilter === 'All' || inv.status === statusFilter),
    [invoices, statusFilter]
  );

  const openBalance = useMemo(
    () => invoices.filter((inv) => inv.status !== 'Paid').reduce((sum, inv) => sum + inv.amount, 0),
    [invoices]
  );

  const settledTotal = useMemo(() => {
    const paidDelta = invoices
      .filter((inv) => inv.status === 'Paid' && (inv.id === 'INV-4092' || inv.id === 'INV-4093' || inv.id === 'INV-4095'))
      .reduce((sum, inv) => sum + inv.amount, 0);
    return PERIOD_BASE[period].settled + paidDelta;
  }, [invoices, period]);

  const markPaid = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, status: 'Paid' } : inv))
    );
    onShowToast(`${id} marked as paid.`);
  };

  return (
    <AppShellFrame
      activeTemplate="ledger"
      title="Ledger"
      subtitle="Invoices, payouts, and reconciliation"
      sidebarPreset={sidebarPreset}
      isMobileFrame={isMobileFrame}
      onSelectTemplate={onSelectTemplate}
      actions={
        <div className="flex items-center gap-1">
          {(['30d', '90d', 'YTD'] as const).map((p) => (
            <button
              key={p}
              type="button"
              data-active={period === p}
              onClick={() => setPeriod(p)}
              className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-4">
        <div className={`grid gap-3 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-[1.4fr_1fr_1fr]'}`}>
          <div className="pv-card p-4">
            <div className="pv-muted-text text-[11.5px]">Net settled ({period})</div>
            <div className="pv-heading pv-mono mt-1 text-[24px] font-semibold">
              ${settledTotal.toLocaleString()}
            </div>
          </div>
          <div className="pv-card p-4">
            <div className="pv-muted-text text-[11.5px]">Open balance</div>
            <div className="pv-heading pv-mono mt-1 text-[24px] font-semibold">
              ${openBalance.toLocaleString()}
            </div>
          </div>
          <div className="pv-card p-4">
            <div className="pv-muted-text text-[11.5px]">Next payout</div>
            <div className="pv-heading mt-1 text-[19px] font-semibold">
              {PERIOD_BASE[period].payoutDate}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((s) => (
            <button
              key={s}
              type="button"
              data-active={statusFilter === s}
              onClick={() => setStatusFilter(s)}
              className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="pv-table-wrap overflow-x-auto">
          <table className="pv-table w-full min-w-[500px] border-collapse text-left text-[13px]">
            <thead>
              <tr>
                <th className="px-3.5 py-2.5 text-[11.5px] font-medium">Invoice</th>
                <th className="px-3.5 py-2.5 text-[11.5px] font-medium">Account</th>
                <th className="px-3.5 py-2.5 text-[11.5px] font-medium">Issued</th>
                <th className="px-3.5 py-2.5 text-right text-[11.5px] font-medium">Amount</th>
                <th className="px-3.5 py-2.5 text-[11.5px] font-medium">Status</th>
                <th className="px-3.5 py-2.5 text-right text-[11.5px] font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => {
                const badgeClass =
                  inv.status === 'Paid'
                    ? 'pv-badge pv-badge-success'
                    : inv.status === 'Pending'
                      ? 'pv-badge pv-badge-warning'
                      : 'pv-badge pv-badge-danger';
                return (
                  <tr key={inv.id}>
                    <td className="pv-mono px-3.5 py-2.5 text-[12px]">{inv.id}</td>
                    <td className="px-3.5 py-2.5 font-medium">{inv.client}</td>
                    <td className="pv-muted-text px-3.5 py-2.5">{inv.issued}</td>
                    <td className="pv-mono px-3.5 py-2.5 text-right">
                      ${inv.amount.toLocaleString()}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className={badgeClass}>{inv.status}</span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      {inv.status === 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => onShowToast(`Downloaded receipt for ${inv.id}.`)}
                          className="pv-btn-ghost pressable px-2 py-1 text-[11.5px] font-medium cursor-pointer"
                        >
                          Receipt
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => markPaid(inv.id)}
                          className="pv-btn-row pressable px-2 py-1 text-[11.5px] font-medium cursor-pointer"
                        >
                          Mark paid
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppShellFrame>
  );
}
