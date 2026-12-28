import { useMemo, useState } from 'react';
import { Check, Clock } from 'lucide-react';
import type { PageTemplateId, SidebarPresetId } from '../../presets';
import { AppShellFrame } from './AppShellFrame';

type TrackFilter = 'All' | 'Design' | 'Operations' | 'Shipping';
type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

interface ScheduleEvent {
  id: string;
  day: Weekday;
  time: string;
  title: string;
  track: Exclude<TrackFilter, 'All'>;
  room: string;
  attendees: string;
}

interface CalendarPreviewProps {
  sidebarPreset: SidebarPresetId;
  isMobileFrame: boolean;
  onShowToast: (msg: string) => void;
  onSelectTemplate: (id: PageTemplateId) => void;
}

const DAYS: ReadonlyArray<Weekday> = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const EVENTS: ReadonlyArray<ScheduleEvent> = [
  { id: 'ev-1', day: 'Mon', time: '09:30', title: 'Material swatch review', track: 'Design', room: 'Studio B', attendees: 'Hanna, Nadia' },
  { id: 'ev-2', day: 'Mon', time: '14:00', title: 'Weekly depot sync', track: 'Operations', room: 'Room 204', attendees: 'Hanna, Tomas' },
  { id: 'ev-3', day: 'Tue', time: '11:00', title: 'Ghent carrier handoff', track: 'Shipping', room: 'Loading Bay', attendees: 'Tomas, Claire' },
  { id: 'ev-4', day: 'Wed', time: '10:00', title: 'Packaging dieline sign-off', track: 'Design', room: 'Studio A', attendees: 'Nadia, Claire' },
  { id: 'ev-5', day: 'Thu', time: '13:30', title: 'Q1 reorder planning', track: 'Operations', room: 'Room 204', attendees: 'Hanna, Tomas, Claire' },
  { id: 'ev-6', day: 'Fri', time: '15:00', title: 'Freight customs check', track: 'Shipping', room: 'Remote', attendees: 'Tomas' },
];

export function CalendarPreview({
  sidebarPreset,
  isMobileFrame,
  onShowToast,
  onSelectTemplate,
}: CalendarPreviewProps) {
  const [track, setTrack] = useState<TrackFilter>('All');
  const [mobileDay, setMobileDay] = useState<Weekday>('Mon');
  const [selectedId, setSelectedId] = useState<string>(EVENTS[0].id);
  const [confirmedIds, setConfirmedIds] = useState<string[]>(['ev-1']);

  const filtered = useMemo(
    () => EVENTS.filter((ev) => track === 'All' || ev.track === track),
    [track]
  );

  const activeEvent = useMemo(
    () => EVENTS.find((ev) => ev.id === selectedId) ?? EVENTS[0],
    [selectedId]
  );

  const toggleConfirm = (ev: ScheduleEvent) => {
    setConfirmedIds((prev) => {
      const exists = prev.includes(ev.id);
      onShowToast(
        exists ? `Marked tentative for ${ev.title}.` : `Confirmed attendance for ${ev.title}.`
      );
      return exists ? prev.filter((id) => id !== ev.id) : [...prev, ev.id];
    });
  };

  const daysToShow = isMobileFrame ? [mobileDay] : DAYS;
  const isConfirmed = confirmedIds.includes(activeEvent.id);

  return (
    <AppShellFrame
      activeTemplate="calendar"
      title="Calendar"
      subtitle="Week of December 28 · Shared studio schedule"
      sidebarPreset={sidebarPreset}
      isMobileFrame={isMobileFrame}
      onSelectTemplate={onSelectTemplate}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Design', 'Operations', 'Shipping'] as const).map((t) => (
              <button
                key={t}
                type="button"
                data-active={track === t}
                onClick={() => setTrack(t)}
                className="pv-pill-filter pressable px-2.5 py-1 text-[12px] cursor-pointer"
              >
                {t}
              </button>
            ))}
          </div>

          {isMobileFrame && (
            <div className="flex w-full items-center gap-1">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  data-active={mobileDay === d}
                  onClick={() => setMobileDay(d)}
                  className="pv-pill-filter pressable flex-1 py-1 text-[11.5px] cursor-pointer"
                >
                  {d}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={`grid gap-3.5 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-[1fr_240px]'}`}>
          <div className={`grid gap-2.5 ${isMobileFrame ? 'grid-cols-1' : 'grid-cols-5'}`}>
            {daysToShow.map((day) => {
              const dayEvents = filtered.filter((ev) => ev.day === day);
              return (
                <div
                  key={day}
                  className="flex min-h-[160px] flex-col gap-2 rounded-lg p-2.5"
                  style={{
                    backgroundColor: 'var(--pv-surface-muted)',
                    border: '1px solid var(--pv-border)',
                    borderRadius: 'var(--pv-card-radius)',
                  }}
                >
                  <div className="pv-heading px-1 text-[12px] font-semibold">{day}</div>
                  {dayEvents.map((ev) => {
                    const active = activeEvent.id === ev.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedId(ev.id)}
                        className="pv-card pressable flex flex-col gap-1 p-2.5 text-left cursor-pointer"
                        style={
                          active
                            ? {
                                borderColor: 'var(--pv-accent)',
                                boxShadow: '0 0 0 1px var(--pv-accent)',
                              }
                            : undefined
                        }
                      >
                        <span className="pv-mono pv-muted-text text-[10.5px]">{ev.time}</span>
                        <span className="text-[12px] font-medium leading-snug">{ev.title}</span>
                        <span className="pv-badge self-start text-[10px]">{ev.track}</span>
                      </button>
                    );
                  })}
                  {dayEvents.length === 0 && (
                    <div className="pv-muted-text px-1 py-4 text-[11.5px]">Open</div>
                  )}
                </div>
              );
            })}
          </div>

          <aside className="pv-card flex flex-col justify-between gap-4 p-4">
            <div className="space-y-2.5">
              <span className="pv-badge text-[10.5px]">{activeEvent.track}</span>
              <h2 className="pv-heading text-[16px] font-semibold leading-snug">
                {activeEvent.title}
              </h2>
              <div className="pv-muted-text flex items-center gap-1.5 text-[12.5px]">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span className="pv-mono">
                  {activeEvent.day} · {activeEvent.time}
                </span>
              </div>
              <div className="space-y-1 border-t pt-2.5 text-[12.5px]" style={{ borderColor: 'var(--pv-border)' }}>
                <div>
                  <span className="pv-muted-text">Location: </span>
                  <span className="font-medium">{activeEvent.room}</span>
                </div>
                <div>
                  <span className="pv-muted-text">People: </span>
                  <span className="font-medium">{activeEvent.attendees}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleConfirm(activeEvent)}
              className={
                isConfirmed
                  ? 'pv-btn-secondary pressable inline-flex w-full items-center justify-center gap-1.5 text-[12.5px] cursor-pointer'
                  : 'pv-btn-primary pressable inline-flex w-full items-center justify-center gap-1.5 text-[12.5px] cursor-pointer'
              }
            >
              {isConfirmed && <Check className="h-3.5 w-3.5" />}
              <span>{isConfirmed ? 'Attending' : 'Confirm attendance'}</span>
            </button>
          </aside>
        </div>
      </div>
    </AppShellFrame>
  );
}
