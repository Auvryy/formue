import type { ReactNode } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Inbox,
  LayoutGrid,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';

interface AppShellFrameProps {
  activeTemplate: PageTemplateId;
  title: string;
  subtitle?: string;
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  actions?: ReactNode;
  onSelectTemplate?: (id: PageTemplateId) => void;
  children: ReactNode;
}

const APP_NAV_ITEMS: ReadonlyArray<{
  id: PageTemplateId;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'ledger', label: 'Ledger', icon: Receipt },
  { id: 'pipeline', label: 'Pipeline', icon: TrendingUp },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'docs', label: 'Docs', icon: BookOpen },
  { id: 'storefront', label: 'Storefront', icon: ShoppingBag },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShellFrame({
  activeTemplate,
  title,
  subtitle,
  sidebarPreset,
  isMobileFrame,
  actions,
  onSelectTemplate,
  children,
}: AppShellFrameProps) {
  const showTopbarOnly = sidebarPreset === 'topbar-only' || isMobileFrame;
  const isFloatingRail = sidebarPreset === 'floating-rail' && !isMobileFrame;
  const isCompactIcon = sidebarPreset === 'compact-icon' && !isMobileFrame;

  const navContent = (
    <nav aria-label="Workspace pages" className="flex flex-col gap-0.5">
      {APP_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTemplate === item.id;
        return (
          <button
            key={item.id}
            type="button"
            data-active={active}
            title={isCompactIcon ? item.label : undefined}
            aria-label={item.label}
            onClick={() => onSelectTemplate?.(item.id)}
            className="pv-nav-item pressable flex items-center gap-2.5 px-2.5 py-2 text-left text-[13px] cursor-pointer"
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!isCompactIcon && <span className="truncate">{item.label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div
      className={`flex min-h-full flex-1 ${
        showTopbarOnly ? 'flex-col' : 'flex-row'
      } ${isFloatingRail ? 'gap-3 p-3' : ''}`}
    >
      {!showTopbarOnly && (
        <aside
          data-pv-sidebar={sidebarPreset}
          className={`pv-sidebar flex shrink-0 flex-col justify-between p-3 ${
            isCompactIcon ? 'w-[60px] items-center' : 'w-[204px]'
          }`}
        >
          <div className="w-full space-y-4">
            <div className={`flex items-center gap-2 ${isCompactIcon ? 'justify-center' : 'px-1.5'}`}>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-[11px] font-bold tracking-tight"
                style={{
                  backgroundColor: 'var(--pv-accent)',
                  color: 'var(--pv-accent-fg)',
                  borderRadius: 'var(--pv-btn-radius)',
                }}
              >
                P
              </span>
              {!isCompactIcon && (
                <div className="min-w-0">
                  <div className="pv-heading truncate text-[13px] font-semibold leading-tight">
                    Penwith Ops
                  </div>
                  <div className="pv-muted-text truncate text-[11px]">Workspace</div>
                </div>
              )}
            </div>
            {navContent}
          </div>

          {!isCompactIcon && (
            <div className="pv-sidebar-footer mt-4 pt-3">
              <div className="flex items-center gap-2 px-1">
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'var(--pv-surface-muted)',
                    color: 'var(--pv-text)',
                    border: '1px solid var(--pv-border)',
                  }}
                >
                  HJ
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium">Hanna Järvinen</div>
                  <div className="pv-muted-text truncate text-[10.5px]">Operations lead</div>
                </div>
              </div>
            </div>
          )}
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="pv-topbar flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {showTopbarOnly && (
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center text-[11px] font-bold"
                style={{
                  backgroundColor: 'var(--pv-accent)',
                  color: 'var(--pv-accent-fg)',
                  borderRadius: 'var(--pv-btn-radius)',
                }}
              >
                P
              </span>
            )}
            <div className="min-w-0">
              <h1 className="pv-heading truncate text-[17px] font-semibold leading-tight">
                {title}
              </h1>
              {subtitle && !isMobileFrame && (
                <p className="pv-muted-text truncate text-[12px]">{subtitle}</p>
              )}
            </div>
          </div>

          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>

        {showTopbarOnly && (
          <div className="flex items-center gap-1 overflow-x-auto border-b px-3 py-2 fm-no-scrollbar" style={{ borderColor: 'var(--pv-border)' }}>
            {APP_NAV_ITEMS.slice(0, 7).map((item) => {
              const active = activeTemplate === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active={active}
                  onClick={() => onSelectTemplate?.(item.id)}
                  className="pv-pill-filter pressable shrink-0 whitespace-nowrap px-2.5 py-1 text-[12px] cursor-pointer"
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        <div
          className="min-w-0 flex-1"
          style={{ padding: isMobileFrame ? '12px' : 'var(--pv-container-pad, 20px)' }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
