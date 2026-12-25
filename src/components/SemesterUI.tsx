import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  PencilLine,
  Sparkles,
  Target,
} from 'lucide-react';
import { card, muted, primary, textLink } from './hackathon/Planning';
import { useSemester } from '../contexts/SemesterContext';
import { formatDay, point, toTime, weekdays, dayOfWeek, type Session } from '../lib/semesterPlan';

export const field =
  'mt-1.5 block w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 transition-colors focus:border-violet-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-violet-400 dark:focus:bg-slate-950';
export const failure =
  'rounded-xl border border-rose-200/80 bg-rose-50 p-3.5 text-sm font-medium text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200';

export function SemesterPage({
  title,
  description,
  children,
  wide = false,
  badge,
  action,
}: {
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
  badge?: string;
  action?: ReactNode;
}) {
  return (
    <div
      className={`mx-auto space-y-6 px-4 pb-24 pt-6 text-slate-900 sm:px-8 sm:pt-8 dark:text-slate-100 ${
        wide ? 'max-w-7xl' : 'max-w-4xl'
      }`}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          {badge && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-0.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
              <Sparkles size={12} aria-hidden="true" />
              {badge}
            </div>
          )}
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
          <p className={muted}>{description}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      {children}
    </div>
  );
}

export function AcademicOverview() {
  const { record, plan, updateRecord } = useSemester();
  const [editing, setEditing] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const forecastIsCurrent = plan && JSON.stringify(plan.record) === JSON.stringify(record);

  return (
    <section className={card} aria-labelledby="academic-overview">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <Award size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white" id="academic-overview">
                Kết quả học tập & Mục tiêu GPA/CPA
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                {record.credits} tín chỉ tích lũy
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Thang điểm 4.0 · Tự động liên kết với kế hoạch học kỳ và thời khóa biểu
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/10"
          >
            <PencilLine size={13} aria-hidden="true" />
            Cập nhật điểm
            <ChevronDown
              size={13}
              aria-hidden="true"
              className={`transition-transform ${editing ? 'rotate-180' : ''}`}
            />
          </button>
          <Link
            to={plan ? '/calendar' : '/create'}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600/10 px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-600 hover:text-white dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500 dark:hover:text-white"
          >
            {plan ? (
              <>
                <CalendarDays size={13} aria-hidden="true" /> Xem lịch học
              </>
            ) : (
              <>
                <Target size={13} aria-hidden="true" /> Đặt mục tiêu kỳ
              </>
            )}
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* GPA & CPA Metric Tiles */}
      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            GPA kỳ gần nhất
          </dt>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <dd className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {point(record.previousGpa)}
              <span className="ml-1 text-sm font-medium text-slate-400">/ 4,00</span>
            </dd>
            {plan && (
              <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
                Mục tiêu {point(plan.goals.gpa)}
              </span>
            )}
          </div>
          {plan && forecastIsCurrent && (
            <dd className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Dự kiến theo kế hoạch: <strong>{point(plan.gpa)}</strong>
            </dd>
          )}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            CPA tích lũy hiện tại
          </dt>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <dd className="text-3xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {record.credits ? point(record.cpa) : '—'}
              {record.credits > 0 && (
                <span className="ml-1 text-sm font-medium text-slate-400">/ 4,00</span>
              )}
            </dd>
            {plan && (
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
                Mục tiêu {point(plan.goals.cpa)}
              </span>
            )}
          </div>
          {plan && forecastIsCurrent && (
            <dd className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Dự kiến sau học kỳ: <strong>{point(plan.cpa)}</strong>
            </dd>
          )}
        </div>
      </dl>

      {plan && !forecastIsCurrent && (
        <p className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          Bảng điểm vừa thay đổi.{' '}
          <Link className={textLink} to="/create?step=study">
            Tính lại mức điểm cần đạt
          </Link>{' '}
          để đồng bộ dự báo GPA/CPA.
        </p>
      )}

      {savedToast && !editing && (
        <p
          role="status"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
        >
          <CheckCircle2 size={14} aria-hidden="true" /> Đã cập nhật bảng điểm học tập!
        </p>
      )}

      {/* Collapsible Edit Form */}
      {editing && (
        <form
          className="mt-4 grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 sm:grid-cols-3 dark:border-white/10 dark:bg-white/[0.03]"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            updateRecord({
              previousGpa: Number(data.get('gpa')),
              cpa: Number(data.get('cpa')),
              credits: Number(data.get('credits')),
            });
            setSavedToast(true);
            setEditing(false);
            window.setTimeout(() => setSavedToast(false), 2500);
          }}
        >
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            GPA kỳ gần nhất
            <input
              name="gpa"
              className={field}
              type="number"
              min="0"
              max="4"
              step="0.01"
              defaultValue={record.previousGpa}
              required
            />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            CPA hiện tại
            <input
              name="cpa"
              className={field}
              type="number"
              min="0"
              max="4"
              step="0.01"
              defaultValue={record.cpa}
              required
            />
          </label>
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Số tín chỉ tích lũy
            <input
              name="credits"
              className={field}
              type="number"
              min="0"
              max="400"
              step="1"
              defaultValue={record.credits}
              required
            />
          </label>
          <div className="flex flex-wrap items-center gap-2 pt-1 sm:col-span-3">
            <button type="submit" className={`${primary} !px-4 !py-2 text-xs`}>
              Lưu bảng điểm
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-white/10"
            >
              Hủy
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export function SessionsList({ sessions }: { sessions: Session[] }) {
  if (!sessions.length) {
    return (
      <p className={`rounded-xl border border-dashed border-slate-200 p-4 text-center dark:border-white/10 ${muted}`}>
        Chưa có buổi tự học trong các khung giờ đã chọn.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-slate-200/80 dark:divide-white/10">
      {sessions.map((session) => (
        <li
          key={`${session.date}-${session.start}`}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5 text-sm"
        >
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Clock size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
            <span className="font-medium">
              {weekdays[dayOfWeek(session.date)]}, {formatDay(session.date)}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-700 dark:bg-white/10 dark:text-slate-200">
              {toTime(session.start)}–{toTime(session.end)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              className="rounded-md bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-800 transition-colors hover:bg-violet-600 hover:text-white dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500 dark:hover:text-white"
              to={
                session.code === 'CNXH'
                  ? '/plan/cnxh'
                  : `/library?code=${encodeURIComponent(session.code)}`
              }
            >
              {session.code}
            </Link>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {session.activity}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
