import { useMemo, useState, type FormEvent } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';
import { AppShellFrame } from './AppShellFrame';

type TaskColumn = 'queued' | 'progress' | 'review';
type PriorityFilter = 'All' | 'High' | 'Normal';

interface TaskItem {
  id: string;
  title: string;
  owner: string;
  priority: 'High' | 'Normal';
  column: TaskColumn;
}

interface TasksPreviewProps {
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
}

const COLUMNS: ReadonlyArray<{ id: TaskColumn; label: string }> = [
  { id: 'queued', label: 'Queued' },
  { id: 'progress', label: 'In progress' },
  { id: 'review', label: 'Review' },
];

const INITIAL_TASKS: ReadonlyArray<TaskItem> = [
  { id: 'OPS-142', title: 'Audit glaze tolerance on autumn carafes', owner: 'NO', priority: 'High', column: 'queued' },
  { id: 'OPS-145', title: 'Prepare freight labels for Ghent drop', owner: 'TL', priority: 'Normal', column: 'queued' },
  { id: 'OPS-139', title: 'Reconcile supplier proof for brass rule', owner: 'HJ', priority: 'High', column: 'progress' },
  { id: 'OPS-141', title: 'Update packaging insert dimensions', owner: 'CD', priority: 'Normal', column: 'progress' },
  { id: 'OPS-134', title: 'Approve studio photography color sheet', owner: 'HJ', priority: 'Normal', column: 'review' },
];

const NEXT_COLUMN: Record<TaskColumn, TaskColumn> = {
  queued: 'progress',
  progress: 'review',
  review: 'queued',
};

export function TasksPreview({
  sidebarPreset,
  isMobileFrame,
  onShowToast,
  onSelectTemplate,
}: TasksPreviewProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(() => INITIAL_TASKS.map((t) => ({ ...t })));
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [draftTitle, setDraftTitle] = useState('');
  const [nextNum, setNextNum] = useState(146);

  const visibleTasks = useMemo(
    () => tasks.filter((t) => priorityFilter === 'All' || t.priority === priorityFilter),
    [tasks, priorityFilter]
  );

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const clean = draftTitle.trim();
    if (!clean) return;
    const id = `OPS-${nextNum}`;
    setNextNum((n) => n + 1);
    setTasks((prev) => [{ id, title: clean, owner: 'HJ', priority: 'Normal', column: 'queued' }, ...prev]);
    setDraftTitle('');
    onShowToast(`Added ${id} to Queued.`);
  };

  const handleMove = (task: TaskItem) => {
    const dest = NEXT_COLUMN[task.column];
    const destLabel = COLUMNS.find((c) => c.id === dest)?.label ?? dest;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, column: dest } : t)));
    onShowToast(`Moved ${task.id} to ${destLabel}.`);
  };

  return (
    <AppShellFrame
      activeTemplate="tasks"
      title="Tasks"
      subtitle="Sprint board for production and shipping"
      sidebarPreset={sidebarPreset}
      isMobileFrame={isMobileFrame}
      onSelectTemplate={onSelectTemplate}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(['All', 'High', 'Normal'] as const).map((p) => (
              <button
                key={p}
                type="button"
                data-active={priorityFilter === p}
                onClick={() => setPriorityFilter(p)}
                className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          <form onSubmit={handleAdd} className="flex w-full sm:w-auto items-center gap-1.5">
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="New task title…"
              className="pv-input min-w-0 flex-1 sm:w-[220px] px-2.5 text-[12.5px]"
            />
            <button
              type="submit"
              disabled={!draftTitle.trim()}
              className="pv-btn-primary pressable inline-flex shrink-0 items-center gap-1 text-[12.5px] disabled:opacity-45 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>

        <div className={`grid gap-3.5 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-3'}`}>
          {COLUMNS.map((col) => {
            const colTasks = visibleTasks.filter((t) => t.column === col.id);
            return (
              <div
                key={col.id}
                className="flex flex-col gap-2.5 rounded-lg p-2.5"
                style={{
                  backgroundColor: 'var(--pv-surface-muted)',
                  border: '1px solid var(--pv-border)',
                  borderRadius: 'var(--pv-card-radius)',
                }}
              >
                <div className="flex items-center justify-between px-1">
                  <span className="pv-heading text-[12.5px] font-semibold">{col.label}</span>
                  <span className="pv-badge pv-mono text-[11px]">{colTasks.length}</span>
                </div>

                {colTasks.map((task) => (
                  <article key={task.id} className="pv-card space-y-2.5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="pv-mono pv-muted-text text-[11px]">{task.id}</span>
                      <span
                        className={
                          task.priority === 'High'
                            ? 'pv-badge pv-badge-warning text-[10.5px]'
                            : 'pv-badge text-[10.5px]'
                        }
                      >
                        {task.priority}
                      </span>
                    </div>

                    <p className="text-[13px] font-medium leading-snug">{task.title}</p>

                    <div className="flex items-center justify-between pt-0.5">
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--pv-surface-muted)',
                          color: 'var(--pv-text)',
                          border: '1px solid var(--pv-border)',
                        }}
                      >
                        {task.owner}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMove(task)}
                        className="pv-btn-row pressable inline-flex items-center gap-1 px-2 py-1 text-[11.5px] font-medium cursor-pointer"
                      >
                        <span>{task.column === 'review' ? 'Requeue' : 'Move'}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </article>
                ))}

                {colTasks.length === 0 && (
                  <div className="pv-muted-text px-2 py-6 text-center text-[12px]">
                    No tasks here
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShellFrame>
  );
}
