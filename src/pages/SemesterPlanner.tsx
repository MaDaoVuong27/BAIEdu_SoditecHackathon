import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSemester } from '../contexts/SemesterContext';
import { builtinMaterials } from '../lib/courseLibrary';
import {
  courses, formatDay, gradePlan, gradeScaleLabel, parseCodes, point, schedulePlan, toTime, type Preference, type StudyCourse,
} from '../lib/semesterPlan';
import { addDays, toDateStr } from '../lib/studyGenerator';
import { SemesterPage, SessionsList, failure, field } from '../components/SemesterUI';
import { card, muted, notice, primary, secondary, textLink } from '../components/hackathon/Planning';

function defaultPreference(firstDay: string, checkpoint: Preference['checkpoint'] = 'midterm'): Preference {
  return { minutesPerWeek: 120, checkpoint, deadline: addDays(firstDay, checkpoint === 'midterm' ? 14 : 28), midtermScore: null };
}

export default function SemesterPlanner() {
  const {
    draft, record, calendar, plan, library, libraryStatus, storageError, updateDraft, savePlan,
  } = useSemester();
  const [query, setQuery] = useSearchParams();
  const [formError, setFormError] = useState('');
  const firstDay = addDays(toDateStr(new Date()), 1);
  const firstExam = addDays(firstDay, 1);
  const lastExam = addDays(firstDay, 120);
  const codes = parseCodes(draft.codes);
  const catalogue = [...courses, ...library.map((material) => material.course)];
  const availableCodes = new Set([...builtinMaterials.map((item) => item.code), ...library.map((item) => item.course.code)]);
  const missing = codes.filter((code) => !availableCodes.has(code));
  const studyCourses = codes.flatMap((code) => {
    const item = catalogue.find((course) => course.code === code);
    return item ? [{ ...item, ...(draft.preferences[code] ?? defaultPreference(firstDay)) }] : [];
  });
  const started = Boolean(query.get('step') && codes.length);
  const preferencesValid = studyCourses.every((course) =>
    course.deadline >= firstExam && course.deadline <= lastExam
    && course.minutesPerWeek >= 30 && course.minutesPerWeek <= 24 * 60
    && (course.midtermScore === null || course.midtermScore >= 0 && course.midtermScore <= 10));
  const isPreview = started && query.get('step') === 'preview' && !missing.length && preferencesValid;
  const changePreference = (code: string, { minutesPerWeek, checkpoint, deadline, midtermScore }: Preference) =>
    updateDraft({ ...draft, preferences: { ...draft.preferences, [code]: { minutesPerWeek, checkpoint, deadline, midtermScore } } });
  const scorePlan = isPreview ? gradePlan(studyCourses, draft.goals, record) : undefined;
  const schedule = isPreview ? schedulePlan(studyCourses, calendar, firstDay) : undefined;
  const complete = plan && query.get('saved') === 'yes'
    && JSON.stringify(plan.sessions) === JSON.stringify(schedule?.sessions)
    && JSON.stringify(plan.record) === JSON.stringify(record)
    && JSON.stringify(plan.goals) === JSON.stringify(draft.goals);
  const steps = ['Học phần & mục tiêu', 'Thời gian & mốc thi', 'Duyệt kế hoạch'];

  return (
    <SemesterPage title="Tạo kế hoạch học kỳ" description="Đặt mục tiêu điểm và xếp các buổi tự học quanh lịch cá nhân.">
      <ol className="grid grid-cols-3 gap-2 text-sm font-semibold" aria-label="Các bước tạo kế hoạch học kỳ">
        {steps.map((step, index) => {
          const current = index === (isPreview ? 2 : started && !missing.length ? 1 : 0);
          return <li key={step} aria-current={current ? 'step' : undefined} className={`rounded-xl border px-2 py-2 text-center ${current
            ? 'border-violet-700 bg-violet-700 text-white'
            : 'border-slate-200 dark:border-white/15'}`}>{step}</li>;
        })}
      </ol>
      {storageError && <p className={failure} role="alert">Trình duyệt không lưu được các thay đổi. Dữ liệu hiện chỉ có trong phiên này.</p>}
      {!started && (
        <section className={card}>
          <h2 className="font-semibold">Mã học phần và mục tiêu điểm</h2>
          <form className="mt-3 space-y-4" onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const entered = parseCodes(String(data.get('codes')));
            if (!entered.length || entered.some((code) => !/^[A-Z0-9][A-Z0-9_-]{1,19}$/.test(code))) {
              setFormError('Nhập ít nhất một mã học phần hợp lệ, phân cách bằng dấu phẩy hoặc xuống dòng.');
              return;
            }
            setFormError('');
            updateDraft({
              ...draft,
              codes: entered.join(', '),
              goals: { gpa: Number(data.get('gpa')), cpa: Number(data.get('cpa')) },
            });
            setQuery({ step: 'study' });
          }}>
            <label className="block text-sm font-medium">Mã học phần
              <textarea name="codes" defaultValue={draft.codes} placeholder="Ví dụ: CNXH, TRIET, CSDL" rows={3} className={field} required />
            </label>
            <p className={muted}>Phân cách bằng dấu phẩy hoặc xuống dòng.</p>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium">GPA mong muốn<input name="gpa" type="number" className={field} min="0" max="4" step="0.01" defaultValue={draft.goals.gpa} required /></label>
              <label className="text-sm font-medium">CPA mong muốn<input name="cpa" type="number" className={field} min="0" max="4" step="0.01" defaultValue={draft.goals.cpa} required /></label>
            </div>
            {formError && <p className={failure} role="alert">{formError}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className={primary}>Kiểm tra học liệu</button>
              <Link to="/create/material" className={`text-sm ${textLink}`}>Tạo từ một bài giảng</Link>
            </div>
          </form>
        </section>
      )}
      {started && libraryStatus === 'loading' && <p className={muted} role="status">Đang kiểm tra kho học liệu…</p>}
      {started && libraryStatus !== 'loading' && missing.length > 0 && (
        <section className={card}>
          <h2 className="font-semibold">Cần bổ sung học liệu</h2>
          <p className={`mt-1 ${muted}`}>Các học phần sau chưa có tài liệu trong kho. Thêm học liệu để đưa môn vào kế hoạch.</p>
          <ul className="my-3 divide-y divide-slate-200 dark:divide-white/10">
            {missing.map((code) => {
              const name = catalogue.find((course) => course.code === code)?.name;
              return (
                <li key={code} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <strong>{code}{name && ` · ${name}`}</strong>
                  <Link to={`/library?code=${encodeURIComponent(code)}&plan=yes`} className={textLink}>Bổ sung tại kho học liệu</Link>
                </li>
              );
            })}
          </ul>
          <button type="button" className={secondary} onClick={() => setQuery({})}>Sửa danh sách học phần</button>
        </section>
      )}
      {started && libraryStatus !== 'loading' && !missing.length && !isPreview && (
        <form className={`${card} space-y-4`} onSubmit={(event) => {
          event.preventDefault();
          if (preferencesValid) setQuery({ step: 'preview' });
        }}>
          <h2 className="font-semibold">Thời gian học và mốc thi</h2>
          <p className={muted}>Mỗi môn dùng một mốc giữa kỳ hoặc cuối kỳ để xếp lịch. Các buổi kết thúc trước ngày thi.</p>
          {studyCourses.map((course) => (
            <CoursePreferences key={course.code} course={course} firstDay={firstDay} firstExam={firstExam} lastExam={lastExam} onChange={(preference) => changePreference(course.code, preference)} />
          ))}
          <p className={muted}>
            Khung tự học {toTime(calendar.start)}–{toTime(calendar.end)} · {calendar.busy.length} buổi bận mỗi tuần.
            {' '}<Link to="/calendar?plan=yes" className={textLink}>Chỉnh lịch cá nhân</Link>
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={primary}>Tính điểm và xếp lịch</button>
            <button type="button" className={secondary} onClick={() => setQuery({})}>Quay lại mục tiêu</button>
          </div>
        </form>
      )}
      {scorePlan && schedule && (
        <div className="space-y-4">
          <section className={card}>
            <h2 className="font-semibold">Điểm cần đạt</h2>
            <p className={`mt-1 ${muted}`}>
              GPA kỳ này mục tiêu {point(draft.goals.gpa)} · CPA mục tiêu {point(draft.goals.cpa)}.
              {' '}Tính theo {record.credits} tín chỉ đã tích lũy và CPA hiện tại {point(record.cpa)}.
            </p>
            <div className={`my-3 ${notice}`}>
              <strong>{scorePlan.feasible ? 'Phương án dự kiến' : 'Mục tiêu vượt mức khả thi'}</strong>
              <p className="mt-1">GPA {point(scorePlan.gpa)} · CPA {point(scorePlan.cpa)} {scorePlan.feasible ? 'nếu đạt các điểm chữ mục tiêu.' : 'là mức tối đa theo điểm và tín chỉ hiện tại.'}</p>
            </div>
            <ul className="divide-y divide-slate-200 dark:divide-white/10">
              {scorePlan.grades.map((grade) => {
                const course = studyCourses.find(({ code }) => code === grade.code)!;
                return (
                  <li key={grade.code} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-2 text-sm">
                    <span><strong>{grade.code}</strong> · {grade.name} · {grade.credits} TC</span>
                    <span>{course.checkpoint === 'midterm' ? 'Giữa kỳ' : 'Cuối kỳ'} ≥ <strong>{point(grade.examScore)}/10</strong> · đích {grade.letter}</span>
                  </li>
                );
              })}
            </ul>
            <details className={`mt-3 ${muted}`}>
              <summary className="cursor-pointer font-medium">Cách tính điểm</summary>
              <p className="mt-2">Mỗi môn dùng tỷ trọng giữa kỳ 40% và cuối kỳ 60%. Khi chưa có điểm giữa kỳ, mức đề xuất giả định hai mốc cùng đạt ngưỡng. GPA và CPA được tính theo tín chỉ và thang điểm 4.</p>
              <p className="mt-2">{gradeScaleLabel}</p>
            </details>
          </section>
          <section className={card}>
            <h2 className="font-semibold">Lịch tự học đề xuất</h2>
            <p className={`mb-2 mt-1 ${muted}`}>{schedule.sessions.length} buổi từ {formatDay(firstDay)}, trong khung tự học và ngoài các khoảng đã đánh dấu bận.</p>
            {Object.keys(schedule.unmet).length > 0 && (
              <p className={`mb-2 ${notice}`}>Chưa đủ giờ trống trước mốc thi: {Object.entries(schedule.unmet).map(([code, minutes]) => `${code} thiếu ${minutes} phút`).join(', ')}. Bạn có thể đổi quỹ giờ hoặc mở rộng khung tự học.</p>
            )}
            <SessionsList sessions={schedule.sessions.slice(0, 6)} />
            {schedule.sessions.length > 6 && <details className="mt-2 text-sm"><summary className="cursor-pointer font-medium">Xem {schedule.sessions.length - 6} buổi còn lại</summary><SessionsList sessions={schedule.sessions.slice(6)} /></details>}
          </section>
          {complete ? (
            <p className={notice} role="status">{storageError ? 'Đã giữ kế hoạch trong phiên này.' : 'Đã lưu kế hoạch học kỳ.'} <Link to="/calendar" className={textLink}>Mở lịch cá nhân</Link></p>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={primary} disabled={!schedule.sessions.length} onClick={() => {
                savePlan({ goals: draft.goals, record, gpa: scorePlan.gpa, cpa: scorePlan.cpa, feasible: scorePlan.feasible, calendar, sessions: schedule.sessions });
                setQuery({ step: 'preview', saved: 'yes' });
              }}>{Object.keys(schedule.unmet).length || !scorePlan.feasible ? 'Lưu phương án hiện tại' : 'Lưu kế hoạch'}</button>
              <button type="button" className={secondary} onClick={() => setQuery({ step: 'study' })}>Chỉnh thời gian và mốc thi</button>
            </div>
          )}
        </div>
      )}
    </SemesterPage>
  );
}

function CoursePreferences({ course, firstDay, firstExam, lastExam, onChange }: {
  course: StudyCourse;
  firstDay: string;
  firstExam: string;
  lastExam: string;
  onChange: (preference: Preference) => void;
}) {
  return (
    <fieldset className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-3 dark:border-white/15">
      <legend className="px-1 text-sm font-semibold">{course.code} · {course.name}</legend>
      <label className="text-sm">Giờ tự học mỗi tuần
        <input className={field} type="number" min="0.5" max="24" step="0.5" required value={course.minutesPerWeek ? course.minutesPerWeek / 60 : ''}
          onChange={(event) => onChange({ ...course, minutesPerWeek: Number(event.target.value) * 60 })} />
      </label>
      <label className="text-sm">Mốc thi
        <select className={field} value={course.checkpoint} onChange={(event) => {
          const checkpoint = event.target.value === 'final' ? 'final' : 'midterm';
          onChange({ ...course, ...defaultPreference(firstDay, checkpoint), minutesPerWeek: course.minutesPerWeek });
        }}>
          <option value="midterm">Giữa kỳ</option><option value="final">Cuối kỳ</option>
        </select>
      </label>
      <label className="text-sm">Ngày thi
        <input className={field} type="date" required value={course.deadline} min={firstExam} max={lastExam}
          onChange={(event) => onChange({ ...course, deadline: event.target.value })} />
      </label>
      {course.checkpoint === 'final' && <label className="text-sm sm:col-span-3">Điểm giữa kỳ nếu đã có
        <input className={field} type="number" min="0" max="10" step="0.01" value={course.midtermScore ?? ''}
          onChange={(event) => onChange({ ...course, midtermScore: event.target.value ? Number(event.target.value) : null })} />
      </label>}
    </fieldset>
  );
}
