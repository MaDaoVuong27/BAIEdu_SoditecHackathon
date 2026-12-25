import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays } from '../lib/studyGenerator';
import { dayOfWeek, toTime, weekdays, type Calendar, type Session } from '../lib/semesterPlan';
import { card, muted, secondary, textLink } from './hackathon/Planning';

type Entry = { key: string; date: string; title: string; start: number; end: number; course?: string };
type PlacedEntry = Entry & { lane: number; lanes: number };
const dayLabels = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const stepMinutes = 60;
const rowHeight = 42;

function monday(date: string) {
  return addDays(date, -((dayOfWeek(date) + 6) % 7));
}

function placeEntries(entries: Entry[]): PlacedEntry[] {
  const placed: PlacedEntry[] = [];
  let group: PlacedEntry[] = [];
  let laneEnds: number[] = [];
  let groupEnd = -1;
  function finishGroup() {
    for (const entry of group) placed.push({ ...entry, lanes: laneEnds.length });
    group = [];
    laneEnds = [];
  }
  for (const entry of [...entries].sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (entry.start >= groupEnd) {
      finishGroup();
      groupEnd = entry.end;
    }
    const available = laneEnds.findIndex((end) => end <= entry.start);
    const lane = available === -1 ? laneEnds.length : available;
    laneEnds[lane] = entry.end;
    groupEnd = Math.max(groupEnd, entry.end);
    group.push({ ...entry, lane, lanes: 1 });
  }
  finishGroup();
  return placed;
}

const fullDate = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
const shortDate = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}`;

export default function WeekTimetable({ calendar, sessions, today, onManage }: {
  calendar: Calendar;
  sessions: Session[];
  today: string;
  onManage: () => void;
}) {
  const [firstDay, setFirstDay] = useState(() => monday(today));
  const [activeKey, setActiveKey] = useState('');
  const dates = Array.from({ length: 7 }, (_, index) => addDays(firstDay, index));
  const days = dates.map((date) => {
    const busy: Entry[] = calendar.busy.filter((item) => item.day === dayOfWeek(date)).map((item) => ({
      key: `${date}-${item.id}`, date, title: item.label, start: item.start, end: item.end,
    }));
    const study: Entry[] = sessions.filter((item) => item.date === date).map((item) => ({
      key: `${date}-study-${item.start}`, date, title: item.activity, start: item.start, end: item.end, course: item.code,
    }));
    return placeEntries([...busy, ...study]);
  });
  const events = days.flat();
  const firstHour = Math.floor(Math.min(7 * 60, calendar.start, ...events.map((item) => item.start)) / stepMinutes) * stepMinutes;
  const lastHour = Math.ceil(Math.max(22 * 60, calendar.end, ...events.map((item) => item.end)) / stepMinutes) * stepMinutes;
  const hours = Array.from({ length: (lastHour - firstHour) / stepMinutes }, (_, index) => firstHour + index * stepMinutes);
  const offset = (minutes: number) => (minutes - firstHour) * rowHeight / stepMinutes;
  const current = events.find((event) => event.key === activeKey);

  return (
    <section className={card} aria-labelledby="week-timetable">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="week-timetable" className="font-bold">Thời khóa biểu</h2>
          <p className={muted} aria-live="polite">{fullDate(firstDay)} – {fullDate(dates[6])}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={secondary} aria-label="Tuần trước" onClick={() => setFirstDay(addDays(firstDay, -7))}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" className={secondary} onClick={() => setFirstDay(monday(today))}>Tuần này</button>
          <button type="button" className={secondary} aria-label="Tuần sau" onClick={() => setFirstDay(addDays(firstDay, 7))}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button type="button" className={secondary} onClick={onManage}>Chỉnh lịch</button>
        </div>
      </div>
      <ul className={`my-3 flex flex-wrap gap-x-4 gap-y-1 ${muted}`} aria-label="Chú giải lịch">
        <li><span className="me-1 inline-block size-2 rounded-sm bg-violet-500" />Giờ bận</li>
        <li><span className="me-1 inline-block size-2 rounded-sm bg-emerald-500" />Buổi tự học</li>
        <li><span className="me-1 inline-block size-2 rounded-sm border border-slate-400 bg-slate-100 dark:bg-slate-600" />Khung tự học {toTime(calendar.start)}–{toTime(calendar.end)}</li>
      </ul>
      <p className={`mb-2 lg:hidden ${muted}`}>Cuộn ngang để xem đủ bảy ngày.</p>
      <div tabIndex={0} role="region" aria-label="Lịch tuần từ thứ Hai đến Chủ nhật" className="relative isolate max-h-[min(72vh,45rem)] overflow-auto rounded-xl border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-violet-500 dark:border-white/10 dark:bg-slate-950/45">
        <div className="grid min-w-[52rem] grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
          <div className="sticky left-0 top-0 z-30 flex items-center justify-center border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300">Giờ</div>
          {dates.map((date, index) => (
            <div key={date} aria-current={date === today ? 'date' : undefined} className="sticky top-0 z-20 border-b border-l border-slate-200 bg-slate-50 px-2 py-2 text-center text-xs dark:border-white/10 dark:bg-slate-900">
              <span className="block font-semibold">{dayLabels[index]}</span>
              <time dateTime={date} className={`mt-0.5 inline-block rounded-full px-2 py-0.5 ${date === today ? 'bg-violet-700 font-bold text-white' : 'text-slate-600 dark:text-slate-300'}`}>{shortDate(date)}</time>
            </div>
          ))}
          <div className="sticky left-0 z-10 bg-slate-50 text-right text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            {hours.map((hour) => <div key={hour} className="border-t border-slate-200 px-2 pt-1 dark:border-white/10" style={{ height: rowHeight }}>{toTime(hour)}</div>)}
          </div>
          {dates.map((date, index) => (
            <div key={date} role="group" aria-label={`${dayLabels[index]} ${fullDate(date)}`} className="relative border-l border-slate-200 dark:border-white/10">
              <div aria-hidden="true" className="absolute inset-x-0 bg-slate-100/80 dark:bg-white/5" style={{ top: offset(calendar.start), height: offset(calendar.end) - offset(calendar.start) }} />
              {hours.map((hour) => <div key={hour} aria-hidden="true" className="relative border-t border-slate-200/80 dark:border-white/10" style={{ height: rowHeight }} />)}
              {days[index].map((entry) => {
                const length = entry.end - entry.start;
                const range = `${toTime(entry.start)}–${toTime(entry.end)}`;
                const name = entry.course ? `${entry.course} · ${entry.title}` : entry.title;
                return (
                  <button
                    type="button"
                    key={entry.key}
                    aria-label={`${entry.course ? 'Buổi tự học' : 'Giờ bận'}: ${name}, ${range}`}
                    aria-pressed={activeKey === entry.key}
                    title={`${name} · ${range}`}
                    onClick={() => setActiveKey(activeKey === entry.key ? '' : entry.key)}
                    className={`absolute z-[1] overflow-hidden rounded-md border-l-2 px-1 text-left text-[11px] font-semibold leading-tight focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 aria-pressed:ring-2 aria-pressed:ring-inset ${entry.course
                      ? 'border-emerald-500 bg-emerald-100 text-emerald-950 ring-emerald-600 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-400'
                      : 'border-violet-500 bg-violet-100 text-violet-950 ring-violet-600 dark:bg-violet-950 dark:text-violet-100 dark:ring-violet-400'}`}
                    style={{
                      top: offset(entry.start) + 1,
                      height: Math.max(1, length * rowHeight / stepMinutes - 2),
                      left: `calc(${100 * entry.lane / entry.lanes}% + 2px)`,
                      width: `calc(${100 / entry.lanes}% - 4px)`,
                    }}
                  >
                    <span className={`block ${length >= 85 ? 'line-clamp-2' : 'truncate'}`}>{name}</span>
                    {length >= 50 && <span className="block truncate font-normal">{range}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {current && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm" role="status">
          <p><strong>{current.course && `${current.course} · `}{current.title}</strong> · {weekdays[dayOfWeek(current.date)]} {shortDate(current.date)} · {toTime(current.start)}–{toTime(current.end)}</p>
          {current.course && <Link to={current.course === 'CNXH' ? '/plan/cnxh' : `/library?code=${encodeURIComponent(current.course)}`} className={textLink}>Mở học liệu</Link>}
        </div>
      )}
    </section>
  );
}
