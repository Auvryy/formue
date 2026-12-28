import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';
import { AppShellFrame } from './AppShellFrame';

type InboxFilter = 'All' | 'Unread' | 'Flagged';

interface MessageItem {
  id: string;
  author: string;
  body: string;
  time: string;
  mine: boolean;
}

interface ThreadItem {
  id: string;
  sender: string;
  subject: string;
  time: string;
  unread: boolean;
  flagged: boolean;
  messages: MessageItem[];
}

interface InboxPreviewProps {
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
}

const INITIAL_THREADS: ReadonlyArray<ThreadItem> = [
  {
    id: 'th-1',
    sender: 'Nadia Okafor',
    subject: 'Revised proof for autumn folio',
    time: '09:42',
    unread: true,
    flagged: true,
    messages: [
      {
        id: 'm-1',
        author: 'Nadia Okafor',
        body: 'Uploaded the updated cotton-rag cover proof. Margin spacing is tightened to 24mm.',
        time: '09:42',
        mine: false,
      },
      {
        id: 'm-2',
        author: 'You',
        body: 'Reviewing with the pressroom shortly and confirming before noon.',
        time: '09:50',
        mine: true,
      },
    ],
  },
  {
    id: 'th-2',
    sender: 'Tomas Lind',
    subject: 'Ghent depot pallet schedule',
    time: '08:15',
    unread: true,
    flagged: false,
    messages: [
      {
        id: 'm-3',
        author: 'Tomas Lind',
        body: 'Two crates of turned lamp bases cleared customs early and arrive Thursday morning.',
        time: '08:15',
        mine: false,
      },
    ],
  },
  {
    id: 'th-3',
    sender: 'Claire Dupont',
    subject: 'Invoice INV-4092 remittance',
    time: 'Yesterday',
    unread: false,
    flagged: false,
    messages: [
      {
        id: 'm-4',
        author: 'Claire Dupont',
        body: 'Finance scheduled the transfer for Friday settlement. Reference stays INV-4092.',
        time: 'Yesterday',
        mine: false,
      },
    ],
  },
];

export function InboxPreview({
  sidebarPreset,
  isMobileFrame,
  onShowToast,
  onSelectTemplate,
}: InboxPreviewProps) {
  const [threads, setThreads] = useState<ThreadItem[]>(() =>
    INITIAL_THREADS.map((t) => ({ ...t, messages: t.messages.map((m) => ({ ...m })) }))
  );
  const [filter, setFilter] = useState<InboxFilter>('All');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_THREADS[0].id);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');

  const filtered = useMemo(() => {
    return threads.filter((t) => {
      if (filter === 'Unread') return t.unread;
      if (filter === 'Flagged') return t.flagged;
      return true;
    });
  }, [threads, filter]);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === selectedId) ?? threads[0],
    [threads, selectedId]
  );

  const openThread = (id: string) => {
    setSelectedId(id);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: false } : t)));
    if (isMobileFrame) setMobileShowDetail(true);
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const clean = replyDraft.trim();
    if (!clean || !activeThread) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  author: 'You',
                  body: clean,
                  time: 'Just now',
                  mine: true,
                },
              ],
            }
          : t
      )
    );
    setReplyDraft('');
    onShowToast(`Reply sent to ${activeThread.sender}.`);
  };

  const showList = !isMobileFrame || !mobileShowDetail;
  const showDetail = !isMobileFrame || mobileShowDetail;

  return (
    <AppShellFrame
      activeTemplate="inbox"
      title="Inbox"
      subtitle="Supplier, pressroom, and account threads"
      sidebarPreset={sidebarPreset}
      isMobileFrame={isMobileFrame}
      onSelectTemplate={onSelectTemplate}
    >
      <div className="space-y-3">
        <div className="flex items-center gap-1.5">
          {(['All', 'Unread', 'Flagged'] as const).map((f) => (
            <button
              key={f}
              type="button"
              data-active={filter === f}
              onClick={() => setFilter(f)}
              className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
            >
              {f}
            </button>
          ))}
        </div>

        <div className={`grid gap-3 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-[270px_1fr]'}`}>
          {showList && (
            <div className="pv-card divide-y overflow-hidden" style={{ borderColor: 'var(--pv-border)' }}>
              {filtered.map((thread) => {
                const active = activeThread?.id === thread.id;
                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => openThread(thread.id)}
                    className="flex w-full flex-col gap-1 px-3.5 py-3 text-left cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--pv-surface-muted)' : 'transparent',
                      borderColor: 'var(--pv-border)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-[13px] font-medium">
                        {thread.unread && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: 'var(--pv-accent)' }}
                          />
                        )}
                        <span className="truncate">{thread.sender}</span>
                      </span>
                      <span className="pv-muted-text pv-mono shrink-0 text-[10.5px]">
                        {thread.time}
                      </span>
                    </div>
                    <div className="pv-muted-text truncate text-[12px]">{thread.subject}</div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="pv-muted-text px-4 py-8 text-center text-[12.5px]">
                  No threads in this view.
                </div>
              )}
            </div>
          )}

          {showDetail && activeThread && (
            <section className="pv-card flex flex-col justify-between overflow-hidden">
              <div>
                <div
                  className="flex items-center justify-between gap-2 border-b px-4 py-3"
                  style={{ borderColor: 'var(--pv-border)' }}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {isMobileFrame && (
                      <button
                        type="button"
                        onClick={() => setMobileShowDetail(false)}
                        className="pressable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border cursor-pointer"
                        style={{
                          borderColor: 'var(--pv-border)',
                          backgroundColor: 'var(--pv-surface-muted)',
                          color: 'var(--pv-text)',
                        }}
                        aria-label="Back to thread list"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                    )}
                    <div className="min-w-0">
                      <h2 className="pv-heading truncate text-[14px] font-semibold">
                        {activeThread.subject}
                      </h2>
                      <div className="pv-muted-text text-[11.5px]">{activeThread.sender}</div>
                    </div>
                  </div>
                  {activeThread.flagged && (
                    <span className="pv-badge pv-badge-warning shrink-0 text-[11px]">Flagged</span>
                  )}
                </div>

                <div className="space-y-3 p-4">
                  {activeThread.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className="max-w-[85%] rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed"
                        style={
                          msg.mine
                            ? {
                                backgroundColor: 'var(--pv-accent)',
                                color: 'var(--pv-accent-fg)',
                              }
                            : {
                                backgroundColor: 'var(--pv-surface-muted)',
                                color: 'var(--pv-text)',
                                border: '1px solid var(--pv-border)',
                              }
                        }
                      >
                        {msg.body}
                      </div>
                      <span className="pv-muted-text pv-mono mt-1 text-[10.5px]">
                        {msg.author} · {msg.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t px-4 py-3"
                style={{ borderColor: 'var(--pv-border)' }}
              >
                <input
                  type="text"
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder="Write a reply…"
                  className="pv-input min-w-0 flex-1 px-3 text-[12.5px]"
                />
                <button
                  type="submit"
                  disabled={!replyDraft.trim()}
                  className="pv-btn-primary pressable inline-flex shrink-0 items-center gap-1.5 text-[12.5px] disabled:opacity-45 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </section>
          )}
        </div>
      </div>
    </AppShellFrame>
  );
}
