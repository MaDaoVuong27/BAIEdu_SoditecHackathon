import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { addDays } from '../lib/studyGenerator';
import { dayOfWeek, toTime, weekdays, type Calendar, type Session } from '../lib/semesterPlan';
import { card, muted, secondary } from './hackathon/Planning';

type Entry = { key: string; date: string; title: string; start: number; end: number; course?: string };
type PlacedEntry = Entry & { lane: number; lanes: number };
const dayLabels = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
const fullDayLabels = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const stepMinutes = 60;
const rowHeight = 46;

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

export default function WeekTimetable({
  calendar,
  sessions,
  today,
  onManage,
}: {
  calendar: Calendar;
  sessions: Session[];
  today: string;
  onManage: () => void;
}) {
  const [firstDay, setFirstDay] = useState(() => monday(today));
  const [activeKey, setActiveKey] = useState('');
  const dates = Array.from({ length: 7 }, (_, index) => addDays(firstDay, index));
  const days = dates.map((date) => {
    const busy: Entry[] = calendar.busy
      .filter((item) => item.day === dayOfWeek(date))
      .map((item) => ({
        key: `${date}-${item.id}`,
        date,
        title: item.label,
        start: item.start,
        end: item.end,
      }));
    const study: Entry[] = sessions
      .filter((item) => item.date === date)
      .map((item) => ({
        key: `${date}-study-${item.start}`,
        date,
        title: item.activity,
        start: item.start,
        end: item.end,
        course: item.code,
      }));
    return placeEntries([...busy, ...study]);
  });
  const events = days.flat();
  const busyCount = events.filter((e) => !e.course).length;
  const studyCount = events.filter((e) => Boolean(e.course)).length;
  const firstHour =
    Math.floor(Math.min(7 * 60, calendar.start, ...events.map((item) => item.start)) / stepMinutes) *
    stepMinutes;
  const lastHour =
    Math.ceil(Math.max(22 * 60, calendar.end, ...events.map((item) => item.end)) / stepMinutes) *
    stepMinutes;
  const hours = Array.from(
    { length: (lastHour - firstHour) / stepMinutes },
    (_, index) => firstHour + index * stepMinutes,
  );
  const offset = (minutes: number) => ((minutes - firstHour) * rowHeight) / stepMinutes;
  const current = events.find((event) => event.key === activeKey);

  return (
    <section className={`${card} space-y-4`} aria-labelledby="week-timetable">
      {/* Header & Week Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <CalendarDays size={20} aria-hidden="true" />
          </div>
          <div>
            <h2 id="week-timetable" className="text-base font-bold text-slate-900 dark:text-white">
              Thời khóa biểu tuần
            </h2>
            <p className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400" aria-live="polite">
              {fullDate(firstDay)} – {fullDate(dates[6])}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented week navigator */}
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50/80 p-0.5 dark:border-white/15 dark:bg-white/[0.04]">
            <button
              type="button"
              aria-label="Tuần trước"
              onClick={() => setFirstDay(addDays(firstDay, -7))}
              className="cursor-pointer rounded-lg p-2 text-slate-600 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ChevronLeft size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setFirstDay(monday(today))}
              className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-white hover:text-violet-700 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-violet-300"
            >
              Tuần này
            </button>
            <button
              type="button"
              aria-label="Tuần sau"
              onClick={() => setFirstDay(addDays(firstDay, 7))}
              className="cursor-pointer rounded-lg p-2 text-slate-600 transition-colors hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>

          <button type="button" className={`${secondary} !px-3.5 !py-2 text-xs`} onClick={onManage}>
            <SlidersHorizontal size={14} aria-hidden="true" /> Chỉnh lịch
          </button>
        </div>
      </div>

      {/* Legend pills */}
      <ul
        className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300"
        aria-label="Chú giải lịch"
      >
        <li className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/80 px-2.5 py-1 text-violet-800 dark:border-violet-500/25 dark:bg-violet-500/15 dark:text-violet-200">
          <span className="inline-block size-2 rounded-full bg-violet-500" />
          Giờ bận ({busyCount})
        </li>
        <li className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-1 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-200">
          <span className="inline-block size-2 rounded-full bg-emerald-500" />
          Buổi tự học ({studyCount})
        </li>
        <li className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300">
          <span className="inline-block size-2 rounded-xs border border-slate-400 bg-slate-200 dark:bg-slate-600" />
          Khung tự học {toTime(calendar.start)}–{toTime(calendar.end)}
        </li>
      </ul>

      <p className={`lg:hidden text-xs ${muted}`}>Vuốt ngang bảng để xem đủ 7 ngày trong tuần.</p>

      {/* Timetable Grid */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Lịch tuần từ thứ Hai đến Chủ nhật"
        className="relative isolate max-h-[min(68vh,42rem)] overflow-auto rounded-xl border border-slate-200 bg-white focus-visible:outline-2 focus-visible:outline-violet-500 dark:border-white/10 dark:bg-slate-950/55"
      >
        <div className="grid min-w-[52rem] grid-cols-[3.75rem_repeat(7,minmax(0,1fr))]">
          {/* Sticky top-left corner */}
          <div className="sticky left-0 top-0 z-30 flex items-center justify-center border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400">
            Giờ
          </div>

          {/* Sticky weekday headers */}
          {dates.map((date, index) => {
            const isToday = date === today;
            return (
              <div
                key={date}
                aria-current={isToday ? 'date' : undefined}
                className={`sticky top-0 z-20 border-b border-l border-slate-200 px-2 py-2 text-center text-xs dark:border-white/10 ${
                  isToday
                    ? 'bg-violet-50/95 dark:bg-violet-950/60'
                    : 'bg-slate-50 dark:bg-slate-900'
                }`}
              >
                <span
                  className={`block font-bold ${
                    isToday
                      ? 'text-violet-700 dark:text-violet-300'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {dayLabels[index]}
                </span>
                <time
                  dateTime={date}
                  className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                    isToday
                      ? 'bg-violet-600 font-bold text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {shortDate(date)}
                </time>
              </div>
            );
          })}

          {/* Sticky left hour axis */}
          <div className="sticky left-0 z-10 bg-slate-50 text-right text-[11px] font-medium tabular-nums text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            {hours.map((hour) => (
              <div
                key={hour}
                className="border-t border-slate-200/80 px-2 pt-1 dark:border-white/10"
                style={{ height: rowHeight }}
              >
                {toTime(hour)}
              </div>
            ))}
          </div>

          {/* 7 day columns */}
          {dates.map((date, index) => {
            const isToday = date === today;
            return (
              <div
                key={date}
                role="group"
                aria-label={`${fullDayLabels[index]} ${fullDate(date)}`}
                className={`relative border-l border-slate-200/80 dark:border-white/10 ${
                  isToday ? 'bg-violet-500/[0.03] dark:bg-violet-400/[0.04]' : ''
                }`}
              >
                {/* Study window highlight */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bg-slate-100/75 dark:bg-white/[0.04]"
                  style={{
                    top: offset(calendar.start),
                    height: offset(calendar.end) - offset(calendar.start),
                  }}
                />

                {/* Hour divider lines */}
                {hours.map((hour) => (
                  <div
                    key={hour}
                    aria-hidden="true"
                    className="relative border-t border-slate-200/70 dark:border-white/[0.07]"
                    style={{ height: rowHeight }}
                  />
                ))}

                {/* Placed events */}
                {days[index].map((entry) => {
                  const length = entry.end - entry.start;
                  const range = `${toTime(entry.start)}–${toTime(entry.end)}`;
                  const name = entry.course ? `${entry.course} · ${entry.title}` : entry.title;
                  const isSelected = activeKey === entry.key;

                  return (
                    <button
                      type="button"
                      key={entry.key}
                      aria-label={`${entry.course ? 'Buổi tự học' : 'Giờ bận'}: ${name}, ${range}`}
                      aria-pressed={isSelected}
                      title={`${name} · ${range}`}
                      onClick={() => setActiveKey(isSelected ? '' : entry.key)}
                      className={`absolute z-[1] cursor-pointer overflow-hidden rounded-lg border-l-[3px] px-1.5 py-0.5 text-left text-[11px] font-semibold leading-snug transition-all focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 ${
                        entry.course
                          ? 'border-emerald-500 bg-emerald-100/95 text-emerald-950 hover:bg-emerald-200/90 dark:border-emerald-400 dark:bg-emerald-500/25 dark:text-emerald-100 dark:hover:bg-emerald-500/35'
                          : 'border-violet-500 bg-violet-100/95 text-violet-950 hover:bg-violet-200/90 dark:border-violet-400 dark:bg-violet-500/25 dark:text-violet-100 dark:hover:bg-violet-500/35'
                      } ${
                        isSelected
                          ? 'z-[2] ring-2 ring-inset ring-slate-900/40 dark:ring-white/70'
                          : ''
                      }`}
                      style={{
                        top: offset(entry.start) + 1,
                        height: Math.max(20, (length * rowHeight) / stepMinutes - 2),
                        left: `calc(${(100 * entry.lane) / entry.lanes}% + 2px)`,
                        width: `calc(${100 / entry.lanes}% - 4px)`,
                      }}
                    >
                      <span className={`block ${length >= 85 ? 'line-clamp-2' : 'truncate'}`}>
                        {name}
                      </span>
                      {length >= 50 && (
                        <span className="block truncate text-[10px] font-normal opacity-80 tabular-nums">
                          {range}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Event Detail Strip */}
      {current && (
        <div
          role="status"
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-sm ${
            current.course
              ? 'border-emerald-200 bg-emerald-50/90 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-100'
              : 'border-violet-200 bg-violet-50/90 text-violet-950 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-100'
          }`}
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                  current.course
                    ? 'bg-emerald-600 text-white'
                    : 'bg-violet-600 text-white'
                }`}
              >
                {current.course ? `Tự học · ${current.course}` : 'Giờ bận'}
              </span>
              <strong className="font-bold">{current.title}</strong>
            </div>
            <p className="text-xs opacity-85 tabular-nums">
              {weekdays[dayOfWeek(current.date)]}, {shortDate(current.date)} ·{' '}
              {toTime(current.start)}–{toTime(current.end)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {current.course && (
              <Link
                to={
                  current.course === 'CNXH'
                    ? '/plan/cnxh'
                    : `/library?code=${encodeURIComponent(current.course)}`
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                {current.course === 'CNXH' ? 'Vào buổi ôn CNXH' : 'Mở học liệu'}
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              aria-label="Đóng chi tiết sự kiện"
              onClick={() => setActiveKey('')}
              className="cursor-pointer rounded-lg p-1.5 opacity-70 hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
