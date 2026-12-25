import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookPlus,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Info,
  Sparkles,
} from 'lucide-react';
import { useSemester } from '../contexts/SemesterContext';
import { builtinMaterials } from '../lib/courseLibrary';
import {
  courses,
  formatDay,
  gradePlan,
  gradeScaleLabel,
  parseCodes,
  point,
  schedulePlan,
  toTime,
  type Preference,
  type StudyCourse,
} from '../lib/semesterPlan';
import { addDays, toDateStr } from '../lib/studyGenerator';
import { SemesterPage, SessionsList, failure, field } from '../components/SemesterUI';
import { card, muted, notice, primary, secondary, textLink } from '../components/hackathon/Planning';

function defaultPreference(firstDay: string, checkpoint: Preference['checkpoint'] = 'midterm'): Preference {
  return {
    minutesPerWeek: 120,
    checkpoint,
    deadline: addDays(firstDay, checkpoint === 'midterm' ? 14 : 28),
    midtermScore: null,
  };
}

export default function SemesterPlanner() {
  const {
    draft,
    record,
    calendar,
    plan,
    library,
    libraryStatus,
    storageError,
    updateDraft,
    savePlan,
  } = useSemester();
  const [query, setQuery] = useSearchParams();
  const [formError, setFormError] = useState('');
  const [codesInput, setCodesInput] = useState(draft.codes);
  const [showScale, setShowScale] = useState(false);
  const [showAllSessions, setShowAllSessions] = useState(false);

  const firstDay = addDays(toDateStr(new Date()), 1);
  const firstExam = addDays(firstDay, 1);
  const lastExam = addDays(firstDay, 120);
  const codes = parseCodes(draft.codes);
  const selectedInInput = parseCodes(codesInput);
  const catalogue = [...courses, ...library.map((material) => material.course)];
  const availableCodes = new Set([
    ...builtinMaterials.map((item) => item.code),
    ...library.map((item) => item.course.code),
  ]);
  const missing = codes.filter((code) => !availableCodes.has(code));
  const studyCourses = codes.flatMap((code) => {
    const item = catalogue.find((course) => course.code === code);
    return item ? [{ ...item, ...(draft.preferences[code] ?? defaultPreference(firstDay)) }] : [];
  });
  const started = Boolean(query.get('step') && codes.length);
  const preferencesValid = studyCourses.every(
    (course) =>
      course.deadline >= firstExam &&
      course.deadline <= lastExam &&
      course.minutesPerWeek >= 30 &&
      course.minutesPerWeek <= 24 * 60 &&
      (course.midtermScore === null || (course.midtermScore >= 0 && course.midtermScore <= 10)),
  );
  const isPreview = started && query.get('step') === 'preview' && !missing.length && preferencesValid;
  const changePreference = (
    code: string,
    { minutesPerWeek, checkpoint, deadline, midtermScore }: Preference,
  ) =>
    updateDraft({
      ...draft,
      preferences: {
        ...draft.preferences,
        [code]: { minutesPerWeek, checkpoint, deadline, midtermScore },
      },
    });
  const scorePlan = isPreview ? gradePlan(studyCourses, draft.goals, record) : undefined;
  const schedule = isPreview ? schedulePlan(studyCourses, calendar, firstDay) : undefined;
  const complete =
    plan &&
    query.get('saved') === 'yes' &&
    JSON.stringify(plan.sessions) === JSON.stringify(schedule?.sessions) &&
    JSON.stringify(plan.record) === JSON.stringify(record) &&
    JSON.stringify(plan.goals) === JSON.stringify(draft.goals);

  const steps = ['Học phần & mục tiêu', 'Thời gian & mốc thi', 'Duyệt kế hoạch'];
  const activeStepIndex = isPreview ? 2 : started && !missing.length ? 1 : 0;

  const toggleQuickCode = (code: string) => {
    const current = parseCodes(codesInput);
    const next = current.includes(code) ? current.filter((c) => c !== code) : [...current, code];
    setCodesInput(next.join(', '));
    setFormError('');
  };

  return (
    <SemesterPage
      badge="Lập kế hoạch học kỳ · GPA/CPA"
      title="Tạo kế hoạch học kỳ"
      description="Đặt mục tiêu GPA/CPA, tính điểm cần đạt từng môn và tự động xếp lịch tự học tránh giờ bận."
      action={
        <Link to="/create/material" className={`${secondary} text-xs`}>
          <FileText size={14} aria-hidden="true" /> Tạo từ 1 bài giảng lẻ
        </Link>
      }
    >
      {/* 3-step stepper */}
      <ol
        className="grid grid-cols-3 gap-2.5 text-xs font-semibold sm:text-sm"
        aria-label="Các bước tạo kế hoạch học kỳ"
      >
        {steps.map((step, index) => {
          const isCurrent = index === activeStepIndex;
          const isDone = index < activeStepIndex;
          return (
            <li
              key={step}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2.5 text-center transition-all ${
                isCurrent
                  ? 'border-violet-600 bg-violet-600 text-white shadow-sm shadow-violet-600/25'
                  : isDone
                    ? 'border-emerald-300/80 bg-emerald-50/80 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-500 dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-400'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  isCurrent
                    ? 'bg-white/20 text-white'
                    : isDone
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                }`}
              >
                {isDone ? <Check size={12} aria-hidden="true" /> : index + 1}
              </span>
              <span className="truncate">{step}</span>
            </li>
          );
        })}
      </ol>

      {storageError && (
        <p className={failure} role="alert">
          Trình duyệt không lưu được các thay đổi. Dữ liệu hiện chỉ có trong phiên này.
        </p>
      )}

      {/* Step 1: Course codes & GPA/CPA goals */}
      {!started && (
        <section className={`${card} space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Chọn học phần và đặt mục tiêu điểm
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Chọn nhanh môn có sẵn hoặc nhập mã học phần phân cách bằng dấu phẩy.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
              Hiện tại: GPA {point(record.previousGpa)} · CPA {point(record.cpa)} ({record.credits} TC)
            </span>
          </div>

          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const entered = parseCodes(String(data.get('codes')));
              if (!entered.length || entered.some((code) => !/^[A-Z0-9][A-Z0-9_-]{1,19}$/.test(code))) {
                setFormError(
                  'Nhập ít nhất một mã học phần hợp lệ, phân cách bằng dấu phẩy hoặc xuống dòng.',
                );
                return;
              }
              setFormError('');
              updateDraft({
                ...draft,
                codes: entered.join(', '),
                goals: { gpa: Number(data.get('gpa')), cpa: Number(data.get('cpa')) },
              });
              setQuery({ step: 'study' });
            }}
          >
            {/* Quick-pick subject chips */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Gợi ý học phần nhanh
              </span>
              <div className="flex flex-wrap gap-2">
                {courses.map((course) => {
                  const active = selectedInInput.includes(course.code);
                  const hasDocs = availableCodes.has(course.code);
                  return (
                    <button
                      key={course.code}
                      type="button"
                      onClick={() => toggleQuickCode(course.code)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'border-violet-600 bg-violet-600 text-white shadow-xs'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-300 hover:bg-violet-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-violet-400/50'
                      }`}
                    >
                      <span>{course.code}</span>
                      <span className={active ? 'text-white/80' : 'text-slate-400'}>
                        · {course.name} ({course.credits} TC)
                      </span>
                      {!hasDocs && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] ${
                            active
                              ? 'bg-white/20 text-white'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                          }`}
                        >
                          Cần tài liệu
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Danh sách mã học phần
                <textarea
                  name="codes"
                  value={codesInput}
                  onChange={(e) => setCodesInput(e.target.value)}
                  placeholder="Ví dụ: CNXH, TRIET"
                  rows={2}
                  className={field}
                  required
                />
              </label>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Phân cách bằng dấu phẩy hoặc xuống dòng. Các môn chưa có tài liệu sẽ được nhắc bổ sung ở bước tiếp theo.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                GPA mong muốn (thang 4.0)
                <input
                  name="gpa"
                  type="number"
                  className={field}
                  min="0"
                  max="4"
                  step="0.01"
                  defaultValue={draft.goals.gpa}
                  required
                />
              </label>
              <label className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                CPA mong muốn (thang 4.0)
                <input
                  name="cpa"
                  type="number"
                  className={field}
                  min="0"
                  max="4"
                  step="0.01"
                  defaultValue={draft.goals.cpa}
                  required
                />
              </label>
            </div>

            {formError && (
              <p className={failure} role="alert">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button type="submit" className={primary}>
                Kiểm tra học liệu & Tiếp tục <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}

      {started && libraryStatus === 'loading' && (
        <p className={muted} role="status">
          Đang kiểm tra kho học liệu…
        </p>
      )}

      {/* Missing materials warning */}
      {started && libraryStatus !== 'loading' && missing.length > 0 && (
        <section className={`${card} space-y-4`}>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <BookPlus size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Cần bổ sung học liệu cho {missing.length} học phần
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                Các môn dưới đây chưa có tài liệu trong kho. Bổ sung tài liệu để đưa vào kế hoạch học kỳ.
              </p>
            </div>
          </div>

          <ul className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 bg-slate-50/70 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.02]">
            {missing.map((code) => {
              const name = catalogue.find((course) => course.code === code)?.name;
              return (
                <li
                  key={code}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <span className="font-semibold text-slate-900 dark:text-white">
                    <span className="mr-2 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                      {code}
                    </span>
                    {name}
                  </span>
                  <Link
                    to={`/library?code=${encodeURIComponent(code)}&plan=yes`}
                    className={textLink}
                  >
                    Bổ sung tại kho học liệu →
                  </Link>
                </li>
              );
            })}
          </ul>

          <button type="button" className={secondary} onClick={() => setQuery({})}>
            <ArrowLeft size={15} aria-hidden="true" /> Sửa danh sách học phần
          </button>
        </section>
      )}

      {/* Step 2: Study hours & exam checkpoints */}
      {started && libraryStatus !== 'loading' && !missing.length && !isPreview && (
        <form
          className={`${card} space-y-5`}
          onSubmit={(event) => {
            event.preventDefault();
            if (preferencesValid) setQuery({ step: 'preview' });
          }}
        >
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Thiết lập thời gian tự học và mốc thi
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              Chọn quỹ giờ mỗi tuần và mốc giữa kỳ/cuối kỳ cho từng môn. Hệ thống sẽ xếp lịch kết thúc trước ngày thi.
            </p>
          </div>

          <div className="space-y-3.5">
            {studyCourses.map((course) => (
              <CoursePreferences
                key={course.code}
                course={course}
                firstDay={firstDay}
                firstExam={firstExam}
                lastExam={lastExam}
                onChange={(preference) => changePreference(course.code, preference)}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-sm dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <CalendarClock size={16} className="text-violet-500 shrink-0" aria-hidden="true" />
              <span>
                Khung tự học <strong>{toTime(calendar.start)}–{toTime(calendar.end)}</strong> ·{' '}
                {calendar.busy.length} buổi bận/tuần
              </span>
            </div>
            <Link to="/calendar?plan=yes" className={`text-xs ${textLink}`}>
              Chỉnh lịch cá nhân →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button type="submit" className={primary}>
              Tính điểm và xếp lịch <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button type="button" className={secondary} onClick={() => setQuery({})}>
              <ArrowLeft size={15} aria-hidden="true" /> Quay lại mục tiêu
            </button>
          </div>
        </form>
      )}

      {/* Step 3: Preview score plan & schedule */}
      {scorePlan && schedule && (
        <div className="space-y-5">
          {/* Score plan card */}
          <section className={`${card} space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Điểm mục tiêu cần đạt theo từng môn
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Tính dựa trên {record.credits} tín chỉ đã tích lũy và CPA hiện tại {point(record.cpa)}.
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  scorePlan.feasible
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }`}
              >
                {scorePlan.feasible ? (
                  <>
                    <CheckCircle2 size={14} aria-hidden="true" /> Mục tiêu khả thi
                  </>
                ) : (
                  <>
                    <AlertTriangle size={14} aria-hidden="true" /> Vượt mức tối đa
                  </>
                )}
              </span>
            </div>

            {/* Target vs Projected metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-violet-200/80 bg-violet-50/70 p-3.5 dark:border-violet-500/25 dark:bg-violet-500/10">
                <div className="text-xs font-semibold text-violet-800/80 dark:text-violet-200/80">
                  GPA học kỳ (Dự kiến / Mục tiêu)
                </div>
                <div className="mt-1 text-xl font-extrabold tabular-nums text-violet-950 dark:text-white">
                  {point(scorePlan.gpa)}{' '}
                  <span className="text-sm font-medium text-violet-700/70 dark:text-violet-300/80">
                    / {point(draft.goals.gpa)}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 dark:border-indigo-500/25 dark:bg-indigo-500/10">
                <div className="text-xs font-semibold text-indigo-800/80 dark:text-indigo-200/80">
                  CPA tích lũy (Dự kiến / Mục tiêu)
                </div>
                <div className="mt-1 text-xl font-extrabold tabular-nums text-indigo-950 dark:text-white">
                  {point(scorePlan.cpa)}{' '}
                  <span className="text-sm font-medium text-indigo-700/70 dark:text-indigo-300/80">
                    / {point(draft.goals.cpa)}
                  </span>
                </div>
              </div>
            </div>

            {/* Per-course breakdown */}
            <ul className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 bg-slate-50/60 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.02]">
              {scorePlan.grades.map((grade) => {
                const course = studyCourses.find(({ code }) => code === grade.code)!;
                return (
                  <li
                    key={grade.code}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
                        {grade.code}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {grade.name}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {grade.credits} TC
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        {course.checkpoint === 'midterm' ? 'Giữa kỳ' : 'Cuối kỳ'} ≥{' '}
                        <strong className="text-sm tabular-nums text-slate-900 dark:text-white">
                          {point(grade.examScore)}/10
                        </strong>
                      </span>
                      <span className="inline-flex min-w-[2.25rem] justify-center rounded-lg bg-emerald-500/15 px-2 py-0.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                        {grade.letter}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Collapsible grading rule */}
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/50 dark:border-white/10 dark:bg-white/[0.02]">
              <button
                type="button"
                aria-expanded={showScale}
                onClick={() => setShowScale((s) => !s)}
                className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Info size={14} className="text-violet-500" aria-hidden="true" />
                  Cách tính điểm & quy đổi thang 4
                </span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform ${showScale ? 'rotate-180' : ''}`}
                />
              </button>
              {showScale && (
                <div className="border-t border-slate-200/70 px-3.5 py-3 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300 space-y-1.5">
                  <p>
                    Mỗi môn dùng tỷ trọng giữa kỳ 40% và cuối kỳ 60%. Khi chưa có điểm giữa kỳ, mức đề xuất giả định hai mốc cùng đạt ngưỡng.
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {gradeScaleLabel}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Proposed study schedule card */}
          <section className={`${card} space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Lịch tự học đề xuất
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {schedule.sessions.length} buổi từ {formatDay(firstDay)}, tự động tránh các giờ bận trong tuần.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <Sparkles size={12} aria-hidden="true" /> {schedule.sessions.length} buổi
              </span>
            </div>

            {Object.keys(schedule.unmet).length > 0 && (
              <p className={notice}>
                Chưa đủ giờ trống trước mốc thi:{' '}
                {Object.entries(schedule.unmet)
                  .map(([code, minutes]) => `${code} thiếu ${minutes} phút`)
                  .join(', ')}
                . Bạn có thể giảm quỹ giờ hoặc mở rộng khung tự học.
              </p>
            )}

            <SessionsList
              sessions={showAllSessions ? schedule.sessions : schedule.sessions.slice(0, 6)}
            />

            {schedule.sessions.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllSessions((s) => !s)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-violet-700 hover:text-violet-600 dark:text-violet-300"
              >
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`transition-transform ${showAllSessions ? 'rotate-180' : ''}`}
                />
                {showAllSessions
                  ? 'Thu gọn danh sách buổi học'
                  : `Xem thêm ${schedule.sessions.length - 6} buổi còn lại`}
              </button>
            )}
          </section>

          {/* Action bar */}
          {complete ? (
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300/80 bg-emerald-50/90 p-4 text-sm font-medium text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-100"
              role="status"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                {storageError ? 'Đã giữ kế hoạch trong phiên này.' : 'Đã lưu kế hoạch học kỳ thành công!'}
              </span>
              <Link to="/calendar" className={primary}>
                Mở Thời khóa biểu <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                className={primary}
                disabled={!schedule.sessions.length}
                onClick={() => {
                  savePlan({
                    goals: draft.goals,
                    record,
                    gpa: scorePlan.gpa,
                    cpa: scorePlan.cpa,
                    feasible: scorePlan.feasible,
                    calendar,
                    sessions: schedule.sessions,
                  });
                  setQuery({ step: 'preview', saved: 'yes' });
                }}
              >
                {Object.keys(schedule.unmet).length || !scorePlan.feasible
                  ? 'Lưu phương án hiện tại'
                  : 'Lưu kế hoạch học kỳ'}
              </button>
              <button
                type="button"
                className={secondary}
                onClick={() => setQuery({ step: 'study' })}
              >
                <ArrowLeft size={15} aria-hidden="true" /> Chỉnh thời gian & mốc thi
              </button>
            </div>
          )}
        </div>
      )}
    </SemesterPage>
  );
}

function CoursePreferences({
  course,
  firstDay,
  firstExam,
  lastExam,
  onChange,
}: {
  course: StudyCourse;
  firstDay: string;
  firstExam: string;
  lastExam: string;
  onChange: (preference: Preference) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/[0.02] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
            {course.code}
          </span>
          <span className="text-sm font-bold text-slate-900 dark:text-white">{course.name}</span>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {course.credits} tín chỉ
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Giờ tự học mỗi tuần
          <input
            className={field}
            type="number"
            min="0.5"
            max="24"
            step="0.5"
            required
            value={course.minutesPerWeek ? course.minutesPerWeek / 60 : ''}
            onChange={(event) =>
              onChange({ ...course, minutesPerWeek: Number(event.target.value) * 60 })
            }
          />
        </label>
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Mốc thi
          <select
            className={field}
            value={course.checkpoint}
            onChange={(event) => {
              const checkpoint = event.target.value === 'final' ? 'final' : 'midterm';
              onChange({
                ...course,
                ...defaultPreference(firstDay, checkpoint),
                minutesPerWeek: course.minutesPerWeek,
              });
            }}
          >
            <option value="midterm">Giữa kỳ</option>
            <option value="final">Cuối kỳ</option>
          </select>
        </label>
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Ngày thi
          <input
            className={field}
            type="date"
            required
            value={course.deadline}
            min={firstExam}
            max={lastExam}
            onChange={(event) => onChange({ ...course, deadline: event.target.value })}
          />
        </label>
        {course.checkpoint === 'final' && (
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 sm:col-span-3">
            Điểm giữa kỳ nếu đã có (tùy chọn)
            <input
              className={field}
              type="number"
              min="0"
              max="10"
              step="0.01"
              placeholder="Ví dụ: 8.5"
              value={course.midtermScore ?? ''}
              onChange={(event) =>
                onChange({
                  ...course,
                  midtermScore: event.target.value ? Number(event.target.value) : null,
                })
              }
            />
          </label>
        )}
      </div>
    </div>
  );
}
