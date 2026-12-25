import { ArrowRight, CalendarDays, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { focusQuestion, lesson, sources, type Answer } from '../../data/hackathonDemo';

export const card =
  'rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/75 sm:p-6';
export const muted = 'text-sm leading-relaxed text-slate-600 dark:text-slate-300';
export const primary =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-600/20 transition-all hover:bg-violet-500 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:cursor-not-allowed disabled:opacity-50';
export const secondary =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500 disabled:cursor-not-allowed disabled:opacity-50';
export const notice =
  'rounded-xl border border-violet-200/90 bg-violet-50/90 p-4 text-sm leading-relaxed text-violet-950 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-100';
export const textLink =
  'font-semibold text-violet-700 underline decoration-violet-400/60 underline-offset-2 transition-colors hover:text-violet-600 dark:text-violet-300 dark:hover:text-violet-200';

export function DemoPlan({ onStart }: { onStart: () => void }) {
  return (
    <section className={`${card} space-y-5`}>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
            <Sparkles size={12} aria-hidden="true" /> Câu {focusQuestion} · Đề cương {sources.outline.semester}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            2 buổi ôn · 35 phút
          </span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{lesson.title}</h3>
        <p className={muted}>
          Mục tiêu: Tự nêu được hai điều kiện khách quan và phân biệt rõ với nhân tố chủ quan.
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <CalendarDays size={18} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Thứ Hai · 25 phút
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Tự trả lời, nghe bản thu Voice và làm câu kiểm tra nhanh.
            </p>
          </div>
        </li>
        <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            <CalendarDays size={18} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Thứ Năm · 10 phút
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {lesson.initialReview}
            </p>
          </div>
        </li>
      </ul>

      <div className="pt-1">
        <button type="button" onClick={onStart} className={primary}>
          Duyệt kế hoạch và bắt đầu <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export function DemoReview({ answer, decision, onDecision }: {
  answer: Answer;
  decision?: 'apply' | 'keep';
  onDecision: (decision: 'apply' | 'keep') => void;
}) {
  return (
    <section className={`${card} space-y-5`}>
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            answer.correct
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
          }`}
        >
          {answer.correct ? (
            <CheckCircle2 size={20} aria-hidden="true" />
          ) : (
            <AlertTriangle size={20} aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {answer.correct
              ? 'Đạt câu kiểm tra nhanh'
              : 'Đã ghi nhận ý cần ôn lại trong buổi học'}
          </h3>
          <p className={muted}>{answer.gap}</p>
          {!answer.correct && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Đáp án đã chọn: <span className="font-medium text-slate-700 dark:text-slate-200">{answer.label}</span>
            </p>
          )}
        </div>
      </div>

      <div className={notice} aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <CalendarDays size={15} aria-hidden="true" /> Buổi kế tiếp: Thứ Năm · 10 phút
          </span>
          {decision && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 size={13} aria-hidden="true" />
              {decision === 'apply' ? 'Đã cập nhật lịch ôn' : 'Đã giữ lịch đã duyệt'}
            </span>
          )}
        </div>
        <p className="mt-1.5">
          {decision === 'apply' ? lesson.adjustedReview : lesson.initialReview}
        </p>
      </div>

      {!answer.correct && !decision && (
        <div className="space-y-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-500/25 dark:bg-amber-500/10">
          <p className="text-sm leading-relaxed text-amber-950 dark:text-amber-100">
            <strong className="font-semibold">Đề xuất điều chỉnh:</strong> {lesson.adjustedReview}.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={() => onDecision('apply')}>
              Áp dụng lịch ôn mới
            </button>
            <button type="button" className={secondary} onClick={() => onDecision('keep')}>
              Giữ lịch đã duyệt
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
