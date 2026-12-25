import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSemester } from '../contexts/SemesterContext';
import { toDateStr } from '../lib/studyGenerator';
import { campusTimetable, fromTime, toTime, weekdayOrder, weekdays } from '../lib/semesterPlan';
import { SemesterPage, SessionsList, failure, field } from '../components/SemesterUI';
import { card, muted, notice, primary, secondary, textLink } from '../components/hackathon/Planning';
import WeekTimetable from '../components/WeekTimetable';

export default function PersonalCalendar() {
  const { calendar, plan, storageError, updateCalendar } = useSemester();
  const [params] = useSearchParams();
  const [error, setError] = useState('');
  const [windowError, setWindowError] = useState('');
  const [message, setMessage] = useState('');
  const settings = useRef<HTMLDetailsElement>(null);
  const today = toDateStr(new Date());
  const needsReschedule = plan && JSON.stringify(plan.calendar) !== JSON.stringify(calendar);
  const sessions = needsReschedule ? [] : plan?.sessions ?? [];
  const upcoming = sessions.filter(({ date }) => date >= today);
  const canAddCampusTimetable = !calendar.busy.some((item) => campusTimetable.some(({ id }) => id === item.id));

  return (
    <SemesterPage wide title="Lịch cá nhân" description="Xem giờ lên lớp và lịch tự học trong cùng một tuần.">
      {params.has('plan') && <Link to="/create?step=study" className={textLink}>Quay lại lập kế hoạch</Link>}
      {storageError && <p className={failure} role="alert">Trình duyệt không lưu được lịch. Các thay đổi chỉ có hiệu lực trong phiên này.</p>}
      {needsReschedule && (
        <p className={notice}>Lịch cá nhân đã thay đổi. <Link to="/create?step=study" className={textLink}>Xếp lại các buổi tự học</Link> theo khung giờ mới.</p>
      )}
      <WeekTimetable calendar={calendar} sessions={sessions} today={today} onManage={() => {
        if (settings.current) {
          settings.current.open = true;
          settings.current.scrollIntoView({ block: 'start' });
          settings.current.querySelector('summary')?.focus({ preventScroll: true });
        }
      }} />
      <details ref={settings} className={card}>
        <summary className="cursor-pointer text-sm font-semibold">Chỉnh giờ bận và khung tự học</summary>
        {message && <p className={`mt-3 ${notice}`} role="status">{message}</p>}
        <section className="mt-4">
          <h2 className="font-semibold">Khung giờ có thể tự học</h2>
          <form className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const start = fromTime(String(data.get('start')));
            const end = fromTime(String(data.get('end')));
            if (end - start < 30) {
              setWindowError('Khung tự học cần dài ít nhất 30 phút và nằm trong cùng một ngày.');
              return;
            }
            updateCalendar({ ...calendar, start, end });
            setWindowError('');
            setMessage('Đã lưu khung giờ tự học.');
          }}>
            <label className="text-sm">Từ giờ<input name="start" type="time" required className={field} defaultValue={toTime(calendar.start)} /></label>
            <label className="text-sm">Đến giờ<input name="end" type="time" required className={field} defaultValue={toTime(calendar.end)} /></label>
            <button type="submit" className={secondary}>Lưu khung giờ</button>
          </form>
          {windowError && <p className={`mt-2 ${failure}`} role="alert">{windowError}</p>}
        </section>
        <section className="mt-5 border-t border-slate-200 pt-4 dark:border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Các buổi bận trong tuần</h2>
            {canAddCampusTimetable && <button type="button" className={secondary} onClick={() => {
              const openSlots = campusTimetable.filter((item) => !calendar.busy.some((slot) => (
                item.day === slot.day && item.start < slot.end && slot.start < item.end
              )));
              if (!openSlots.length) {
                setMessage('Các buổi trong lịch gợi ý đều trùng với khung đã đánh dấu bận.');
                return;
              }
              updateCalendar({ ...calendar, busy: [...calendar.busy, ...openSlots] });
              setMessage(`Đã thêm ${openSlots.length} buổi vào lịch.`);
            }}>Thêm lịch học gợi ý</button>}
          </div>
          <form className="mt-3 grid gap-3 sm:grid-cols-4" onSubmit={(event) => {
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
            updateCalendar({ ...calendar, busy: [...calendar.busy, { id: crypto.randomUUID(), label, day, start, end }] });
            form.reset();
            setError('');
            setMessage('Đã thêm buổi bận vào lịch.');
          }}>
            <label className="text-sm">Tên buổi bận<input name="label" className={field} placeholder="Ví dụ: Học trên trường" maxLength={80} required /></label>
            <label className="text-sm">Ngày trong tuần<select name="day" className={field} defaultValue="1">{weekdayOrder.map((day) => <option key={day} value={day}>{weekdays[day]}</option>)}</select></label>
            <label className="text-sm">Bắt đầu<input name="busy-start" type="time" className={field} required /></label>
            <label className="text-sm">Kết thúc<input name="busy-end" type="time" className={field} required /></label>
            <div className="sm:col-span-4"><button type="submit" className={primary}>Thêm buổi bận</button></div>
          </form>
          {error && <p className={`mt-2 ${failure}`} role="alert">{error}</p>}
          {calendar.busy.length > 0 && (
            <ul className="mt-3 divide-y divide-slate-200 dark:divide-white/10">
              {calendar.busy.map((slot) => (
                <li key={slot.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
                  <span><strong>{slot.label}</strong> · {weekdays[slot.day]} {toTime(slot.start)}–{toTime(slot.end)}</span>
                  <button type="button" className={textLink} aria-label={`Xóa buổi bận ${slot.label}`} onClick={() => {
                    updateCalendar({ ...calendar, busy: calendar.busy.filter(({ id }) => id !== slot.id) });
                    setMessage('Đã xóa buổi bận.');
                  }}>Xóa</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </details>
      {upcoming.length > 0 && (
        <details className={card}>
          <summary className="cursor-pointer text-sm font-semibold">Lịch tự học sắp tới · {upcoming.length} buổi</summary>
          <div className="mt-2"><SessionsList sessions={upcoming} /></div>
        </details>
      )}
    </SemesterPage>
  );
}
