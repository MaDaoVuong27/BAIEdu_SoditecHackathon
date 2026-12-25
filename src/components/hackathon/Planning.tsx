import { ArrowRight, CalendarDays } from 'lucide-react';
import { focusQuestion, lesson, sources, type Answer } from '../../data/hackathonDemo';

export const card = 'rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900/70 sm:p-6';
export const muted = 'text-sm leading-relaxed text-slate-600 dark:text-slate-300';
export const primary = 'inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:opacity-50';
export const secondary = 'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:border-white/20 dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600';
export const notice = 'rounded-xl border border-violet-200 bg-violet-50 p-4 text-sm leading-relaxed text-violet-950 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-100';
export const textLink = 'font-medium text-violet-800 underline underline-offset-2 dark:text-violet-300';

export function DemoPlan({ onStart }: { onStart: () => void }) {
  return (
    <section className={`${card} space-y-4`}>
      <div>
        <p className={muted}>Mục tiêu · Ôn câu {focusQuestion} kỳ {sources.outline.semester}</p>
        <h3 className="mt-1 text-lg font-semibold">{lesson.title}</h3>
        <p className={`mt-1 ${muted}`}>Tự nêu hai điều kiện khách quan và phân biệt chúng với nhân tố chủ quan.</p>
      </div>
      <ul className="divide-y divide-slate-200 rounded-xl bg-slate-50 px-3 dark:divide-white/10 dark:bg-white/5">
        <li className="flex items-start gap-2 py-3 text-sm">
          <CalendarDays size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div><strong>Thứ Hai · 25 phút</strong><p className={muted}>Tự trả lời, nghe bản thu và làm câu kiểm tra nhanh.</p></div>
        </li>
        <li className="flex items-start gap-2 py-3 text-sm">
          <CalendarDays size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div><strong>Thứ Năm · 10 phút</strong><p className={muted}>{lesson.initialReview}</p></div>
        </li>
      </ul>
      <button type="button" onClick={onStart} className={primary}>
        Duyệt kế hoạch và bắt đầu <ArrowRight size={16} aria-hidden="true" />
      </button>
    </section>
  );
}

export function DemoReview({ answer, decision, onDecision }: {
  answer: Answer;
  decision?: 'apply' | 'keep';
  onDecision: (decision: 'apply' | 'keep') => void;
}) {
  return (
    <section className={`${card} space-y-4`}>
      <div>
        <h3 className="font-semibold">{answer.correct ? 'Đạt câu kiểm tra nhanh' : 'Câu cần ôn lại đã được lưu trong buổi học'}</h3>
        <p className={`mt-1 ${muted}`}>{answer.gap}</p>
        {!answer.correct && <p className={`mt-1 ${muted}`}>Đáp án đã chọn: {answer.label}</p>}
      </div>
      <div className={notice} aria-live="polite">
        <p className="font-semibold">Thứ Năm · 10 phút</p>
        <p className="mt-1">{decision === 'apply' ? lesson.adjustedReview : lesson.initialReview}</p>
        {decision && <p className="mt-2 font-semibold">{decision === 'apply' ? 'Đã cập nhật lịch ôn' : 'Đã giữ lịch ôn đã duyệt'}</p>}
      </div>
      {!answer.correct && !decision && (
        <>
          <p className={muted}><strong>Đề xuất:</strong> {lesson.adjustedReview}.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={() => onDecision('apply')}>Áp dụng lịch ôn mới</button>
            <button type="button" className={secondary} onClick={() => onDecision('keep')}>Giữ lịch đã duyệt</button>
          </div>
        </>
      )}
    </section>
  );
}
