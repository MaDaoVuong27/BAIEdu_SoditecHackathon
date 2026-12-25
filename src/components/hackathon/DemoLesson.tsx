import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Headphones,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { focusQuestion, focusRecording, lesson, sources, type Answer } from '../../data/hackathonDemo';
import { DemoVoice } from './DemoVoice';
import { card, muted, notice, primary, secondary } from './Planning';

export function DemoLesson({ onFinish }: { onFinish: (answer: Answer) => void }) {
  const [answer, setAnswer] = useState<Answer>();
  const [submitted, setSubmitted] = useState(false);
  const [showVoice, setShowVoice] = useState(false);

  return (
    <section className={`${card} space-y-5`}>
      {/* Header & exam prompt */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
            Câu {focusQuestion} · Kỳ {sources.outline.semester}
          </span>
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
            Gợi nhớ chủ động
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{lesson.title}</h3>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Yêu cầu đề cương
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {lesson.prompt}
          </p>
        </div>
      </div>

      {/* Active recall quiz */}
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (answer) setSubmitted(true);
        }}
      >
        <fieldset disabled={submitted} className="space-y-2.5">
          <legend className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            <HelpCircle size={15} className="text-violet-600 dark:text-violet-400 shrink-0" aria-hidden="true" />
            {lesson.check}
          </legend>
          {lesson.choices.map((choice) => {
            const isSelected = answer === choice;
            let stateClasses =
              'border-slate-200 bg-white hover:border-violet-300 hover:bg-violet-50/40 dark:border-white/15 dark:bg-white/[0.02] dark:hover:border-violet-500/40 dark:hover:bg-violet-500/5';

            if (!submitted && isSelected) {
              stateClasses =
                'border-violet-600 bg-violet-50/90 ring-1 ring-violet-600/30 dark:border-violet-400 dark:bg-violet-500/15';
            } else if (submitted && choice.correct) {
              stateClasses =
                'border-emerald-500 bg-emerald-50/90 dark:border-emerald-500/50 dark:bg-emerald-500/15';
            } else if (submitted && isSelected && !choice.correct) {
              stateClasses =
                'border-rose-400 bg-rose-50/90 dark:border-rose-500/50 dark:bg-rose-500/15';
            } else if (submitted) {
              stateClasses = 'border-slate-200/70 opacity-65 dark:border-white/10';
            }

            return (
              <label
                key={choice.label}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm transition-all ${
                  submitted ? 'cursor-default' : 'cursor-pointer'
                } ${stateClasses}`}
              >
                <input
                  type="radio"
                  name="cnxh-quiz"
                  className="mt-0.5 accent-violet-600"
                  checked={isSelected}
                  onChange={() => setAnswer(choice)}
                />
                <span className="flex-1 leading-relaxed text-slate-800 dark:text-slate-100">
                  {choice.label}
                </span>
                {submitted && choice.correct && (
                  <CheckCircle2
                    size={17}
                    className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                )}
                {submitted && isSelected && !choice.correct && (
                  <XCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                )}
              </label>
            );
          })}
        </fieldset>

        {!submitted && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button type="submit" className={primary} disabled={!answer}>
              Kiểm tra câu trả lời
            </button>
            <button
              type="button"
              className={secondary}
              aria-expanded={showVoice}
              aria-controls="cnxh-lesson-recording"
              onClick={() => setShowVoice((v) => !v)}
            >
              <Headphones size={16} aria-hidden="true" />
              {showVoice ? 'Ẩn bản thu gợi ý' : 'Nghe bản thu câu 3'}
            </button>
          </div>
        )}
      </form>

      {/* Feedback after submission */}
      {submitted && answer && (
        <div className="space-y-4">
          <div role="status" className={notice}>
            <p className="font-bold">
              {answer.correct
                ? 'Chính xác cả hai điều kiện khách quan!'
                : 'Cần phân biệt rõ điều kiện khách quan và nhân tố chủ quan'}
            </p>
            <p className="mt-1">{answer.gap}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-violet-200/80 dark:border-violet-400/20">
              <span className="text-xs font-medium text-violet-800/80 dark:text-violet-200/80">
                Đối chiếu nguồn:
              </span>
              <a
                href={sources.lecture.url}
                download="Bài giảng CNXHKH.doc"
                className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-xs font-semibold text-violet-800 hover:bg-white dark:bg-white/10 dark:text-violet-200 dark:hover:bg-white/15"
              >
                <Download size={12} aria-hidden="true" /> Bài giảng Chương IV (.doc)
              </a>
              <a
                href={`${sources.community.url}#page=3`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-xs font-semibold text-violet-800 hover:bg-white dark:bg-white/10 dark:text-violet-200 dark:hover:bg-white/15"
              >
                <ExternalLink size={12} aria-hidden="true" /> CLB HTHT 2025.1 · Trang 3
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button type="button" className={primary} onClick={() => onFinish(answer)}>
              Xem lịch ôn tiếp theo <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={secondary}
              aria-expanded={showVoice}
              aria-controls="cnxh-lesson-recording"
              onClick={() => setShowVoice(!showVoice)}
            >
              <Headphones size={16} aria-hidden="true" />
              {showVoice ? 'Ẩn bản thu' : 'Nghe bản trả lời câu 3'}
            </button>
          </div>
        </div>
      )}

      {/* Voice recording drawer */}
      <div id="cnxh-lesson-recording" hidden={!showVoice}>
        {showVoice && (
          <div className="pt-1">
            <DemoVoice recording={focusRecording} />
          </div>
        )}
      </div>

      {!submitted && !answer && (
        <p className={`text-xs ${muted}`}>Chọn một đáp án để kiểm tra nhanh trước khi chuyển bước.</p>
      )}
    </section>
  );
}
