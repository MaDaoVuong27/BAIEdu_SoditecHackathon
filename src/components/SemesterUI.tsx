import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { card, muted, textLink } from './hackathon/Planning';
import { useSemester } from '../contexts/SemesterContext';
import { formatDay, point, toTime, weekdays, dayOfWeek, type Session } from '../lib/semesterPlan';

export const field = 'mt-1 block w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-white/20 dark:bg-slate-950/60 dark:text-slate-100';
export const failure = 'rounded-xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-500/15 dark:text-rose-200';

export function SemesterPage({ title, description, children, wide = false }: {
  title: string; description: string; children: ReactNode; wide?: boolean;
}) {
  return (
    <div className={`mx-auto space-y-5 px-4 py-6 text-slate-900 sm:px-8 sm:py-8 dark:text-slate-100 ${wide ? 'max-w-7xl' : 'max-w-4xl'}`}>
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className={`mt-1 ${muted}`}>{description}</p>
      </header>
      {children}
    </div>
  );
}

export function AcademicOverview() {
  const { record, plan, updateRecord } = useSemester();
  const forecastIsCurrent = plan && JSON.stringify(plan.record) === JSON.stringify(record);
  return (
    <section className={card} aria-labelledby="academic-overview">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold" id="academic-overview">Kết quả học tập</h2>
        {plan && <Link to="/calendar" className={`inline-flex items-center gap-1 text-sm ${textLink}`}>Xem lịch học <ArrowRight size={14} aria-hidden="true" /></Link>}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <dt className={muted}>GPA kỳ gần nhất</dt>
          <dd className="text-2xl font-bold">{point(record.previousGpa)}</dd>
          {plan && <dd className={muted}>Mục tiêu {point(plan.goals.gpa)}{forecastIsCurrent && ` · Dự kiến ${point(plan.gpa)}`}</dd>}
        </div>
        <div>
          <dt className={muted}>CPA hiện tại</dt>
          <dd className="text-2xl font-bold">{record.credits ? point(record.cpa) : '—'}</dd>
          {plan && <dd className={muted}>Mục tiêu {point(plan.goals.cpa)}{forecastIsCurrent && ` · Dự kiến ${point(plan.cpa)}`}</dd>}
        </div>
      </dl>
      {plan && !forecastIsCurrent && <p className={`mt-2 ${muted}`}>Bảng điểm đã thay đổi. <Link className={textLink} to="/create?step=study">Tính lại mức điểm cần đạt</Link>.</p>}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium">Cập nhật bảng điểm</summary>
        <form className="mt-3 grid gap-3 sm:grid-cols-3" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          updateRecord({ previousGpa: Number(data.get('gpa')), cpa: Number(data.get('cpa')), credits: Number(data.get('credits')) });
        }}>
          <label>GPA kỳ gần nhất<input name="gpa" className={field} type="number" min="0" max="4" step="0.01" defaultValue={record.previousGpa} required /></label>
          <label>CPA hiện tại<input name="cpa" className={field} type="number" min="0" max="4" step="0.01" defaultValue={record.cpa} required /></label>
          <label>Số tín chỉ tích lũy<input name="credits" className={field} type="number" min="0" max="400" step="1" defaultValue={record.credits} required /></label>
          <button type="submit" className="w-fit rounded-lg bg-violet-700 px-3 py-2 font-semibold text-white hover:bg-violet-800">Lưu bảng điểm</button>
          <p className={`self-center sm:col-span-2 ${muted}`}>{record.credits} tín chỉ tích lũy</p>
        </form>
      </details>
    </section>
  );
}

export function SessionsList({ sessions }: { sessions: Session[] }) {
  if (!sessions.length) return <p className={muted}>Chưa có buổi tự học trong các khung giờ đã chọn.</p>;
  return (
    <ul className="divide-y divide-slate-200 dark:divide-white/10">
      {sessions.map((session) => (
        <li key={`${session.date}-${session.start}`} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 text-sm">
          <span>{weekdays[dayOfWeek(session.date)]} {formatDay(session.date)} · {toTime(session.start)}–{toTime(session.end)}</span>
          <span><Link className={textLink} to={session.code === 'CNXH' ? '/plan/cnxh' : `/library?code=${encodeURIComponent(session.code)}`}>{session.code}</Link> · {session.activity}</span>
        </li>
      ))}
    </ul>
  );
}
