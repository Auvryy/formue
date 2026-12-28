import { useMemo, useState } from 'react';
import { PackagePlus, Search } from 'lucide-react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';
import { AppShellFrame } from './AppShellFrame';

type WarehouseFilter = 'All' | 'Bristol' | 'Leeds' | 'Ghent';

interface InventoryRow {
  sku: string;
  item: string;
  warehouse: Exclude<WarehouseFilter, 'All'>;
  unitCost: number;
  qty: number;
  reorderPoint: number;
}

interface InventoryPreviewProps {
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
}

const INITIAL_STOCK: ReadonlyArray<InventoryRow> = [
  { sku: 'PW-104', item: 'Turned aluminum lamp base', warehouse: 'Bristol', unitCost: 68, qty: 112, reorderPoint: 30 },
  { sku: 'PW-219', item: 'Matte stoneware carafe', warehouse: 'Leeds', unitCost: 34, qty: 18, reorderPoint: 25 },
  { sku: 'PW-308', item: 'Laid 120gsm cotton folio', warehouse: 'Ghent', unitCost: 14, qty: 240, reorderPoint: 60 },
  { sku: 'PW-412', item: 'Anodized brass drafting rule', warehouse: 'Bristol', unitCost: 29, qty: 9, reorderPoint: 20 },
  { sku: 'PW-506', item: 'Ash wood tray insert', warehouse: 'Leeds', unitCost: 41, qty: 64, reorderPoint: 25 },
  { sku: 'PW-615', item: 'Smoked glass inkwell', warehouse: 'Ghent', unitCost: 22, qty: 15, reorderPoint: 20 },
];

const WAREHOUSES: ReadonlyArray<WarehouseFilter> = ['All', 'Bristol', 'Leeds', 'Ghent'];

function getStockStatus(row: InventoryRow): 'In stock' | 'Low stock' | 'Reorder' {
  if (row.qty <= Math.floor(row.reorderPoint * 0.5)) return 'Reorder';
  if (row.qty < row.reorderPoint) return 'Low stock';
  return 'In stock';
}

export function InventoryPreview({
  sidebarPreset,
  isMobileFrame,
  onShowToast,
  onSelectTemplate,
}: InventoryPreviewProps) {
  const [rows, setRows] = useState<InventoryRow[]>(() => INITIAL_STOCK.map((r) => ({ ...r })));
  const [warehouse, setWarehouse] = useState<WarehouseFilter>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (warehouse !== 'All' && row.warehouse !== warehouse) return false;
      if (!q) return true;
      return row.item.toLowerCase().includes(q) || row.sku.toLowerCase().includes(q);
    });
  }, [rows, warehouse, query]);

  const metrics = useMemo(() => {
    const totalUnits = rows.reduce((sum, r) => sum + r.qty, 0);
    const totalValue = rows.reduce((sum, r) => sum + r.qty * r.unitCost, 0);
    const lowCount = rows.filter((r) => r.qty < r.reorderPoint).length;
    return { totalUnits, totalValue, lowCount };
  }, [rows]);

  const handleRestock = (sku: string) => {
    setRows((prev) =>
      prev.map((row) => (row.sku === sku ? { ...row, qty: row.qty + 25 } : row))
    );
    onShowToast(`Added 25 units to ${sku}.`);
  };

  return (
    <AppShellFrame
      activeTemplate="inventory"
      title="Inventory"
      subtitle="Live stock across three fulfillment depots"
      sidebarPreset={sidebarPreset}
      isMobileFrame={isMobileFrame}
      onSelectTemplate={onSelectTemplate}
      actions={
        <button
          type="button"
          onClick={() => onShowToast('Purchase draft queued for review.')}
          className="pv-btn-primary pressable inline-flex items-center gap-1.5 text-[12.5px] cursor-pointer"
        >
          <PackagePlus className="h-3.5 w-3.5" />
          <span>New PO</span>
        </button>
      }
    >
      <div className="space-y-4">
        <div className={`grid gap-3 ${isMobileFrame ? 'grid-cols-2' : 'grid-cols-4'}`}>
          <div className="pv-card p-3.5">
            <div className="pv-muted-text text-[11.5px]">Units on hand</div>
            <div className="pv-heading pv-mono mt-1 text-[20px] font-semibold">
              {metrics.totalUnits}
            </div>
          </div>
          <div className="pv-card p-3.5">
            <div className="pv-muted-text text-[11.5px]">Low / reorder</div>
            <div className="pv-heading pv-mono mt-1 text-[20px] font-semibold">
              {metrics.lowCount}
            </div>
          </div>
          <div className="pv-card p-3.5">
            <div className="pv-muted-text text-[11.5px]">Active depots</div>
            <div className="pv-heading pv-mono mt-1 text-[20px] font-semibold">3</div>
          </div>
          <div className="pv-card p-3.5">
            <div className="pv-muted-text text-[11.5px]">Stock value</div>
            <div className="pv-heading pv-mono mt-1 text-[20px] font-semibold">
              ${metrics.totalValue.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {WAREHOUSES.map((w) => (
              <button
                key={w}
                type="button"
                data-active={warehouse === w}
                onClick={() => setWarehouse(w)}
                className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
              >
                {w}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-[252px]">
            <Search className="pv-muted-text pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter SKU or item…"
              className="pv-input pv-input-search w-full pl-8 pr-2.5 text-[12.5px]"
            />
          </div>
        </div>

        {isMobileFrame ? (
          <div className="space-y-2.5">
            {filtered.map((row) => {
              const status = getStockStatus(row);
              const badgeClass =
                status === 'In stock'
                  ? 'pv-badge pv-badge-success'
                  : status === 'Low stock'
                    ? 'pv-badge pv-badge-warning'
                    : 'pv-badge pv-badge-danger';
              return (
                <article key={row.sku} className="pv-card space-y-2.5 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="pv-mono pv-muted-text text-[11px]">
                        {row.sku} · {row.warehouse}
                      </div>
                      <div className="mt-0.5 text-[13.5px] font-medium leading-snug">
                        {row.item}
                      </div>
                    </div>
                    <span className={`${badgeClass} shrink-0`}>{status}</span>
                  </div>
                  <div
                    className="flex items-center justify-between gap-2 border-t pt-2.5"
                    style={{ borderColor: 'var(--pv-border)' }}
                  >
                    <div className="text-[12.5px]">
                      <span className="pv-muted-text">Qty </span>
                      <span className="pv-mono font-semibold">{row.qty}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestock(row.sku)}
                      className="pv-btn-row pressable px-2.5 py-1 text-[12px] font-medium cursor-pointer"
                    >
                      +25 units
                    </button>
                  </div>
                </article>
              );
            })}
            {filtered.length === 0 && (
              <div className="pv-card pv-muted-text px-3.5 py-8 text-center text-[13px]">
                No inventory items match the current filter.
              </div>
            )}
          </div>
        ) : (
          <div className="pv-table-wrap overflow-x-auto">
            <table className="pv-table w-full min-w-[520px] border-collapse text-left text-[13px]">
              <thead>
                <tr>
                  <th className="px-3.5 py-2.5 text-[11.5px] font-medium">SKU</th>
                  <th className="px-3.5 py-2.5 text-[11.5px] font-medium">Item</th>
                  <th className="px-3.5 py-2.5 text-[11.5px] font-medium">Depot</th>
                  <th className="px-3.5 py-2.5 text-right text-[11.5px] font-medium">Qty</th>
                  <th className="px-3.5 py-2.5 text-[11.5px] font-medium">Status</th>
                  <th className="px-3.5 py-2.5 text-right text-[11.5px] font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const status = getStockStatus(row);
                  const badgeClass =
                    status === 'In stock'
                      ? 'pv-badge pv-badge-success'
                      : status === 'Low stock'
                        ? 'pv-badge pv-badge-warning'
                        : 'pv-badge pv-badge-danger';
                  return (
                    <tr key={row.sku}>
                      <td className="pv-mono px-3.5 py-2.5 text-[12px]">{row.sku}</td>
                      <td className="px-3.5 py-2.5 font-medium">{row.item}</td>
                      <td className="pv-muted-text px-3.5 py-2.5">{row.warehouse}</td>
                      <td className="pv-mono px-3.5 py-2.5 text-right">{row.qty}</td>
                      <td className="px-3.5 py-2.5">
                        <span className={badgeClass}>{status}</span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRestock(row.sku)}
                          className="pv-btn-row pressable px-2 py-1 text-[11.5px] font-medium cursor-pointer"
                        >
                          +25 units
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="pv-muted-text px-3.5 py-8 text-center text-[13px]">
                      No inventory items match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShellFrame>
  );
}
