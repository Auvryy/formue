import { useState } from 'react';
import { Copy } from 'lucide-react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';
import { AppShellFrame } from './AppShellFrame';

type SettingsTab = 'general' | 'members' | 'security';
type MemberRole = 'Owner' | 'Editor' | 'Viewer';

interface MemberRow {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
}

interface SettingsPreviewProps {
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
}

const ROLES: ReadonlyArray<MemberRole> = ['Owner', 'Editor', 'Viewer'];

const INITIAL_MEMBERS: ReadonlyArray<MemberRow> = [
  { id: 'u-1', name: 'Hanna Järvinen', email: 'hanna@penwith.example', role: 'Owner' },
  { id: 'u-2', name: 'Nadia Okafor', email: 'nadia@penwith.example', role: 'Editor' },
  { id: 'u-3', name: 'Tomas Lind', email: 'tomas@penwith.example', role: 'Editor' },
  { id: 'u-4', name: 'Claire Dupont', email: 'claire@penwith.example', role: 'Viewer' },
];

export function SettingsPreview({
  sidebarPreset,
  isMobileFrame,
  onShowToast,
  onSelectTemplate,
}: SettingsPreviewProps) {
  const [section, setSection] = useState<SettingsTab>('general');
  const [workspaceName, setWorkspaceName] = useState('Penwith Ops');
  const [region, setRegion] = useState('EU-West (Ghent)');
  const [autoArchive, setAutoArchive] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [quietAlerts, setQuietAlerts] = useState(false);
  const [enforceSso, setEnforceSso] = useState(true);
  const [retention, setRetention] = useState('90 days');
  const [members, setMembers] = useState<MemberRow[]>(() =>
    INITIAL_MEMBERS.map((m) => ({ ...m }))
  );

  const cycleRole = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextRole = ROLES[(ROLES.indexOf(m.role) + 1) % ROLES.length];
        onShowToast(`Updated ${m.name} to ${nextRole}.`);
        return { ...m, role: nextRole };
      })
    );
  };

  return (
    <AppShellFrame
      activeTemplate="settings"
      title="Settings"
      subtitle="Preferences, access roles, and security policy"
      sidebarPreset={sidebarPreset}
      isMobileFrame={isMobileFrame}
      onSelectTemplate={onSelectTemplate}
    >
      <div className="max-w-[720px] space-y-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['general', 'General'],
            ['members', 'Members'],
            ['security', 'Security'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-active={section === id}
              onClick={() => setSection(id)}
              className="pv-pill-filter pressable px-3 py-1 text-[12.5px] cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>

        {section === 'general' && (
          <div className="pv-card space-y-4 p-5">
            <div className={`grid gap-3 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <label className="space-y-1.5 text-[12.5px]">
                <span className="pv-muted-text block">Workspace name</span>
                <input
                  type="text"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="pv-input w-full px-3 text-[13px]"
                />
              </label>

              <label className="space-y-1.5 text-[12.5px]">
                <span className="pv-muted-text block">Primary depot region</span>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="pv-input w-full px-3 text-[13px]"
                >
                  <option>EU-West (Ghent)</option>
                  <option>UK-South (Bristol)</option>
                  <option>UK-North (Leeds)</option>
                </select>
              </label>
            </div>

            <div className="divide-y border-t pt-2" style={{ borderColor: 'var(--pv-border)' }}>
              {([
                ['Auto-archive fulfilled orders', 'Move completed shipments out of active view', autoArchive, setAutoArchive],
                ['Weekly digest', 'Summary email every Monday at 08:00', weeklyDigest, setWeeklyDigest],
                ['Quiet notifications', 'Batch low-priority alerts hourly', quietAlerts, setQuietAlerts],
              ] as const).map(([label, desc, checked, setter]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 py-3"
                  style={{ borderColor: 'var(--pv-border)' }}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium">{label}</div>
                    <div className="pv-muted-text text-[12px]">{desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={label}
                    onClick={() => setter(!checked)}
                    className="pv-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full cursor-pointer"
                  >
                    <span className="pv-switch-thumb inline-block h-3.5 w-3.5 rounded-full" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onShowToast(`Saved settings for ${workspaceName}.`)}
                className="pv-btn-primary pressable text-[12.5px] cursor-pointer"
              >
                Save changes
              </button>
            </div>
          </div>
        )}

        {section === 'members' && (
          <div className="pv-table-wrap overflow-x-auto">
            <table className="pv-table w-full min-w-[440px] border-collapse text-left text-[13px]">
              <thead>
                <tr>
                  <th className="px-4 py-2.5 text-[11.5px] font-medium">Member</th>
                  <th className="px-4 py-2.5 text-[11.5px] font-medium">Email</th>
                  <th className="px-4 py-2.5 text-[11.5px] font-medium">Role</th>
                  <th className="px-4 py-2.5 text-right text-[11.5px] font-medium">Access</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 font-medium">{m.name}</td>
                    <td className="pv-muted-text pv-mono px-4 py-2.5 text-[12px]">{m.email}</td>
                    <td className="px-4 py-2.5">
                      <span className="pv-badge text-[11px]">{m.role}</span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => cycleRole(m.id)}
                        className="pv-btn-row pressable px-2 py-1 text-[11.5px] font-medium cursor-pointer"
                      >
                        Cycle role
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {section === 'security' && (
          <div className="pv-card space-y-4 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[13px] font-medium">Single sign-on</div>
                <div className="pv-muted-text text-[12px]">Require SSO for all team sessions</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enforceSso}
                aria-label="Single sign-on"
                onClick={() => setEnforceSso(!enforceSso)}
                className="pv-switch relative inline-flex h-5 w-9 shrink-0 items-center rounded-full cursor-pointer"
              >
                <span className="pv-switch-thumb inline-block h-3.5 w-3.5 rounded-full" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4" style={{ borderColor: 'var(--pv-border)' }}>
              <span className="text-[13px] font-medium">Audit log retention</span>
              <div className="flex items-center gap-1.5">
                {(['30 days', '90 days', '1 year'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    data-active={retention === r}
                    onClick={() => setRetention(r)}
                    className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4" style={{ borderColor: 'var(--pv-border)' }}>
              <div>
                <div className="text-[13px] font-medium">Workspace API key</div>
                <div className="pv-mono pv-muted-text mt-0.5 text-[12px]">pw_live_••••_9f4a</div>
              </div>
              <button
                type="button"
                onClick={() => onShowToast('Copied masked key identifier.')}
                className="pv-btn-secondary pressable inline-flex items-center gap-1.5 text-[12px] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShellFrame>
  );
}
