import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, GraduationCap } from 'lucide-react';
import { DemoLesson } from '../components/hackathon/DemoLesson';
import { DemoLibrary } from '../components/hackathon/DemoLibrary';
import { card, DemoPlan, DemoReview, muted, secondary } from '../components/hackathon/Planning';
import { sources, type Answer } from '../data/hackathonDemo';

const steps = ['Kế hoạch', 'Buổi ôn', 'Lịch ôn lại'];

export default function CourseReview() {
  const [started, setStarted] = useState(false);
  const [answer, setAnswer] = useState<Answer>();
  const [decision, setDecision] = useState<'apply' | 'keep'>();
  const title = useRef<HTMLHeadingElement>(null);
  const step = answer ? 2 : started ? 1 : 0;

  useEffect(() => {
    if (step > 0) title.current?.focus();
  }, [step]);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0b0918] dark:text-slate-100">
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-5 sm:px-8 sm:py-8">
        <header className="space-y-4">
          <Link to="/" className={secondary}><ArrowLeft size={16} aria-hidden="true" /> Tổng quan</Link>
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-violet-800 dark:text-violet-300">
              <GraduationCap size={18} aria-hidden="true" /> Ôn thi học kỳ {sources.outline.semester}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Chủ nghĩa xã hội khoa học</h1>
          </div>
        </header>
        <ol className="grid grid-cols-3 gap-2 text-sm font-medium" aria-label="Các bước ôn tập">
          {steps.map((label, index) => (
            <li key={label} aria-current={index === step ? 'step' : undefined} className={`rounded-xl border px-2 py-2 text-center sm:px-3 ${index === step
              ? 'border-violet-700 bg-violet-700 text-white'
              : 'border-slate-200 bg-white text-slate-700 dark:border-white/15 dark:bg-slate-900/70 dark:text-slate-200'}`}>
              {label}
            </li>
          ))}
        </ol>
        <section aria-labelledby="review-stage" className="space-y-3">
          <h2 id="review-stage" ref={title} tabIndex={-1} className="scroll-mt-4 text-xl font-bold">
            {step === 0 ? 'Kế hoạch ôn thi' : step === 1 ? 'Buổi ôn' : 'Lịch ôn tiếp theo'}
          </h2>
          {!started && <DemoPlan onStart={() => setStarted(true)} />}
          {started && !answer && <DemoLesson onFinish={setAnswer} />}
          {answer && <DemoReview answer={answer} decision={decision} onDecision={setDecision} />}
        </section>
        <DemoLibrary showRecordings={step !== 1} />
        <details className={card}>
          <summary className="cursor-pointer text-sm font-semibold">Vì sao có kế hoạch này?</summary>
          <p className={`mt-3 ${muted}`}>
            Câu 3 thuộc đề cương hiện hành và có phần lý thuyết liên quan trong bài giảng Chương IV, tài liệu CLB kỳ {sources.community.semester}.
            {' '}Buổi thứ Năm dùng để luyện phần liên quan hoặc ôn lại ý bạn còn nhầm ở buổi đầu.
          </p>
        </details>
      </div>
    </main>
  );
}
