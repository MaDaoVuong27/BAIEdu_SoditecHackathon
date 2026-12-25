import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  ChevronDown,
  Clock,
  ListChecks,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useSemester } from '../contexts/SemesterContext';
import { toDateStr } from '../lib/studyGenerator';
import { campusTimetable, fromTime, toTime, weekdayOrder, weekdays } from '../lib/semesterPlan';
import { SemesterPage, SessionsList, failure, field } from '../components/SemesterUI';
import { card, notice, primary, secondary, textLink } from '../components/hackathon/Planning';
import WeekTimetable from '../components/WeekTimetable';

const WINDOW_PRESETS = [
  { label: 'Buổi tối (18:00–22:00)', start: 18 * 60, end: 22 * 60 },
  { label: 'Tối muộn (19:00–23:00)', start: 19 * 60, end: 23 * 60 },
  { label: 'Cả ngày (08:00–21:00)', start: 8 * 60, end: 21 * 60 },
];

export default function PersonalCalendar() {
  const { calendar, plan, storageError, updateCalendar } = useSemester();
  const [params] = useSearchParams();
  const [error, setError] = useState('');
  const [windowError, setWindowError] = useState('');
  const [message, setMessage] = useState('');
  const [manageOpen, setManageOpen] = useState(false);
  const [manageTab, setManageTab] = useState<'busy' | 'window'>('busy');
  const [upcomingOpen, setUpcomingOpen] = useState(false);
  const settingsRef = useRef<HTMLElement>(null);

  const today = toDateStr(new Date());
  const needsReschedule = plan && JSON.stringify(plan.calendar) !== JSON.stringify(calendar);
  const sessions = needsReschedule ? [] : plan?.sessions ?? [];
  const upcoming = sessions.filter(({ date }) => date >= today);
  const canAddCampusTimetable = !calendar.busy.some((item) =>
    campusTimetable.some(({ id }) => id === item.id),
  );

  const openManagePanel = () => {
    setManageOpen(true);
    window.setTimeout(() => {
      settingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  return (
    <SemesterPage
      wide
      badge="Thời khóa biểu & Lịch cá nhân"
      title="Lịch cá nhân"
      description="Theo dõi giờ lên lớp, lịch bận cố định và các buổi tự học trong cùng một lưới thời gian."
      action={
        params.has('plan') ? (
          <Link to="/create?step=study" className={`${secondary} text-xs`}>
            <ArrowLeft size={14} aria-hidden="true" /> Quay lại lập kế hoạch
          </Link>
        ) : (
          <Link to="/create" className={`${primary} text-xs`}>
            <Sparkles size={14} aria-hidden="true" /> Lập kế hoạch học kỳ
          </Link>
        )
      }
    >
      {storageError && (
        <p className={failure} role="alert">
          Trình duyệt không lưu được lịch. Các thay đổi chỉ có hiệu lực trong phiên này.
        </p>
      )}

      {needsReschedule && (
        <div className={notice}>
          Lịch cá nhân vừa thay đổi so với kế hoạch đã lưu.{' '}
          <Link to="/create?step=study" className={textLink}>
            Xếp lại các buổi tự học
          </Link>{' '}
          theo khung giờ mới.
        </div>
      )}

      <WeekTimetable
        calendar={calendar}
        sessions={sessions}
        today={today}
        onManage={openManagePanel}
      />

      {/* Manage Busy Slots & Study Window Panel */}
      <section ref={settingsRef} className={`${card} !p-0 overflow-hidden`}>
        <button
          type="button"
          aria-expanded={manageOpen}
          onClick={() => setManageOpen((o) => !o)}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03] sm:px-6"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
              <SlidersHorizontal size={17} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Chỉnh giờ bận & khung giờ tự học
                </h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {calendar.busy.length} buổi bận · Khung {toTime(calendar.start)}–{toTime(calendar.end)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Thêm/xóa giờ học trên trường hoặc điều chỉnh khung giờ rảnh để tự học
              </p>
            </div>
          </div>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 text-slate-400 transition-transform duration-200 ${manageOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {manageOpen && (
          <div className="border-t border-slate-200/80 px-5 pb-6 pt-4 dark:border-white/10 sm:px-6 space-y-5">
            {message && (
              <p className={notice} role="status">
                {message}
              </p>
            )}

            {/* Tabs inside settings panel */}
            <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
              <button
                type="button"
                onClick={() => setManageTab('busy')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  manageTab === 'busy'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <CalendarPlus size={14} aria-hidden="true" /> Giờ bận trong tuần ({calendar.busy.length})
              </button>
              <button
                type="button"
                onClick={() => setManageTab('window')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  manageTab === 'window'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Clock size={14} aria-hidden="true" /> Khung giờ tự học
              </button>
            </div>

            {manageTab === 'window' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {WINDOW_PRESETS.map((preset) => {
                    const active =
                      calendar.start === preset.start && calendar.end === preset.end;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          updateCalendar({ ...calendar, start: preset.start, end: preset.end });
                          setWindowError('');
                          setMessage(`Đã chọn khung tự học ${toTime(preset.start)}–${toTime(preset.end)}.`);
                        }}
                        className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-violet-600 bg-violet-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <form
                  key={`${calendar.start}-${calendar.end}`}
                  className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    const start = fromTime(String(data.get('start')));
                    const end = fromTime(String(data.get('end')));
                    if (end - start < 30) {
                      setWindowError(
                        'Khung tự học cần dài ít nhất 30 phút và nằm trong cùng một ngày.',
                      );
                      return;
                    }
                    updateCalendar({ ...calendar, start, end });
                    setWindowError('');
                    setMessage('Đã lưu khung giờ tự học.');
                  }}
                >
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Từ giờ
                    <input
                      name="start"
                      type="time"
                      required
                      className={field}
                      defaultValue={toTime(calendar.start)}
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Đến giờ
                    <input
                      name="end"
                      type="time"
                      required
                      className={field}
                      defaultValue={toTime(calendar.end)}
                    />
                  </label>
                  <button type="submit" className={primary}>
                    Lưu khung giờ
                  </button>
                </form>
                {windowError && (
                  <p className={failure} role="alert">
                    {windowError}
                  </p>
                )}
              </div>
            )}

            {manageTab === 'busy' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Các buổi bận lặp lại hằng tuần sẽ được tránh tự động khi xếp lịch tự học.
                  </p>
                  {canAddCampusTimetable && (
                    <button
                      type="button"
                      className={`${secondary} !px-3 !py-1.5 text-xs`}
                      onClick={() => {
                        const openSlots = campusTimetable.filter(
                          (item) =>
                            !calendar.busy.some(
                              (slot) =>
                                item.day === slot.day &&
                                item.start < slot.end &&
                                slot.start < item.end,
                            ),
                        );
                        if (!openSlots.length) {
                          setMessage(
                            'Các buổi trong lịch gợi ý đều trùng với khung đã đánh dấu bận.',
                          );
                          return;
                        }
                        updateCalendar({ ...calendar, busy: [...calendar.busy, ...openSlots] });
                        setMessage(`Đã thêm ${openSlots.length} buổi học gợi ý vào lịch.`);
                      }}
                    >
                      <Sparkles size={13} aria-hidden="true" /> Thêm lịch học gợi ý
                    </button>
                  )}
                </div>

                <form
                  className="grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-4 dark:border-white/10 dark:bg-white/[0.02]"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = event.currentTarget;
                    const data = new FormData(form);
                    const label = String(data.get('label')).trim();
                    const day = Number(data.get('day'));
                    const start = fromTime(String(data.get('busy-start')));
                    const end = fromTime(String(data.get('busy-end')));
                    if (!label || end <= start) {
                      setError('Nhập tên buổi bận và giờ kết thúc sau giờ bắt đầu.');
                      return;
                    }
                    updateCalendar({
                      ...calendar,
                      busy: [
                        ...calendar.busy,
                        { id: crypto.randomUUID(), label, day, start, end },
                      ],
                    });
                    form.reset();
                    setError('');
                    setMessage('Đã thêm buổi bận vào lịch.');
                  }}
                >
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Tên buổi bận
                    <input
                      name="label"
                      className={field}
                      placeholder="Ví dụ: Học trên trường"
                      maxLength={80}
                      required
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Ngày trong tuần
                    <select name="day" className={field} defaultValue="1">
                      {weekdayOrder.map((day) => (
                        <option key={day} value={day}>
                          {weekdays[day]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Bắt đầu
                    <input name="busy-start" type="time" className={field} required />
                  </label>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Kết thúc
                    <input name="busy-end" type="time" className={field} required />
                  </label>
                  <div className="sm:col-span-4">
                    <button type="submit" className={`${primary} !py-2 text-xs`}>
                      <Plus size={14} aria-hidden="true" /> Thêm buổi bận
                    </button>
                  </div>
                </form>

                {error && (
                  <p className={failure} role="alert">
                    {error}
                  </p>
                )}

                {calendar.busy.length > 0 && (
                  <ul className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    {calendar.busy.map((slot) => (
                      <li
                        key={slot.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-slate-900/80"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900 dark:text-white">
                            {slot.label}
                          </div>
                          <div className="mt-0.5 text-slate-500 tabular-nums dark:text-slate-400">
                            {weekdays[slot.day]} · {toTime(slot.start)}–{toTime(slot.end)}
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Xóa buổi bận ${slot.label}`}
                          onClick={() => {
                            updateCalendar({
                              ...calendar,
                              busy: calendar.busy.filter(({ id }) => id !== slot.id),
                            });
                            setMessage('Đã xóa buổi bận.');
                          }}
                          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Upcoming Self-Study Sessions Accordion */}
      {upcoming.length > 0 && (
        <section className={`${card} !p-0 overflow-hidden`}>
          <button
            type="button"
            aria-expanded={upcomingOpen}
            onClick={() => setUpcomingOpen((o) => !o)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03] sm:px-6"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <ListChecks size={18} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Danh sách buổi tự học sắp tới
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {upcoming.length} buổi đã xếp lịch từ hôm nay
                </p>
              </div>
            </div>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`shrink-0 text-slate-400 transition-transform duration-200 ${upcomingOpen ? 'rotate-180' : ''}`}
            />
          </button>
          {upcomingOpen && (
            <div className="border-t border-slate-200/80 px-5 pb-5 pt-2 dark:border-white/10 sm:px-6">
              <SessionsList sessions={upcoming} />
            </div>
          )}
        </section>
      )}
    </SemesterPage>
  );
}
