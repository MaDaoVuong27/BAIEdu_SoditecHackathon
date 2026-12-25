import { useState } from 'react';
import { ArrowRight, Headphones } from 'lucide-react';
import { focusQuestion, focusRecording, lesson, sources, type Answer } from '../../data/hackathonDemo';
import { DemoVoice } from './DemoVoice';
import { card, muted, notice, primary, secondary, textLink } from './Planning';

export function DemoLesson({ onFinish }: { onFinish: (answer: Answer) => void }) {
  const [answer, setAnswer] = useState<Answer>();
  const [submitted, setSubmitted] = useState(false);
  const [showVoice, setShowVoice] = useState(false);

  return (
    <section className={`${card} space-y-4`}>
      <div>
        <p className={muted}>Câu {focusQuestion} · Kỳ {sources.outline.semester} · Gợi nhớ chủ động</p>
        <h3 className="mt-1 text-lg font-semibold">{lesson.title}</h3>
        <p className={`mt-1 ${muted}`}>{lesson.prompt}</p>
      </div>

      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (answer) setSubmitted(true);
      }}>
        <fieldset disabled={submitted} className="space-y-2">
          <legend className="mb-2 text-sm font-semibold">{lesson.check}</legend>
          {lesson.choices.map((choice) => (
            <label key={choice.label} className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 p-3 text-sm has-checked:border-violet-600 has-checked:bg-violet-50 dark:border-white/15 dark:has-checked:bg-violet-500/10">
              <input type="radio" name="cnxh-quiz" className="mt-0.5 accent-violet-700" checked={answer === choice} onChange={() => setAnswer(choice)} />
              {choice.label}
            </label>
          ))}
        </fieldset>
        {!submitted && <button type="submit" className={primary} disabled={!answer}>Kiểm tra câu trả lời</button>}
      </form>

      {submitted && answer && (
        <>
          <div role="status" className={notice}>
            <p className="font-semibold">{answer.correct ? 'Đúng cả hai ý' : 'Cần phân biệt điều kiện khách quan và nhân tố chủ quan'}</p>
            <p className="mt-1">{answer.gap}</p>
            <p className="mt-2">
              Đối chiếu <a className={textLink} href={sources.lecture.url} download="Bài giảng CNXHKH.doc">bài giảng Chương IV</a>
              {' và '}
              <a className={textLink} href={`${sources.community.url}#page=3`} target="_blank" rel="noreferrer">tài liệu CLB 2025.1, trang 3</a>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={() => onFinish(answer)}>
              Xem lịch ôn tiếp theo <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button type="button" className={secondary} aria-expanded={showVoice} aria-controls="cnxh-lesson-recording" onClick={() => setShowVoice(!showVoice)}>
              <Headphones size={16} aria-hidden="true" /> {showVoice ? 'Ẩn bản thu' : 'Nghe bản trả lời câu 3'}
            </button>
          </div>
          <div id="cnxh-lesson-recording" hidden={!showVoice}>
            {showVoice && <DemoVoice recording={focusRecording} />}
          </div>
        </>
      )}
    </section>
  );
}
