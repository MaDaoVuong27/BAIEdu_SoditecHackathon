import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  GraduationCap,
  Info,
  LibraryBig,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { DemoLesson } from '../components/hackathon/DemoLesson';
import { DemoLibrary } from '../components/hackathon/DemoLibrary';
import { card, DemoPlan, DemoReview, muted, secondary } from '../components/hackathon/Planning';
import { sources, type Answer } from '../data/hackathonDemo';
import { useTheme } from '../contexts/ThemeContext';

const steps = ['Kế hoạch', 'Buổi ôn', 'Lịch ôn lại'];

export default function CourseReview() {
  const { theme, toggleTheme } = useTheme();
  const [started, setStarted] = useState(false);
  const [answer, setAnswer] = useState<Answer>();
  const [decision, setDecision] = useState<'apply' | 'keep'>();
  const [whyOpen, setWhyOpen] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const step = answer ? 2 : started ? 1 : 0;

  useEffect(() => {
    if (step > 0) title.current?.focus();
  }, [step]);

  const handleReset = () => {
    setStarted(false);
    setAnswer(undefined);
    setDecision(undefined);
  };

  return (
    <main className="min-h-screen bg-slate-50 pb-24 text-slate-900 dark:bg-[#0b0918] dark:text-slate-100">
      <div className="mx-auto max-w-3xl space-y-5 px-4 py-5 sm:px-8 sm:py-8">
        {/* Top utility navigation bar */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link to="/" className={`${secondary} !px-3 !py-1.5 text-xs`}>
              <ArrowLeft size={14} aria-hidden="true" /> Tổng quan
            </Link>
            <div className="flex items-center gap-1.5">
              <Link
                to="/calendar"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/10"
              >
                <CalendarDays size={14} aria-hidden="true" />
                <span className="hidden sm:inline">Lịch cá nhân</span>
              </Link>
              <Link
                to="/library?code=CNXH"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/10"
              >
                <LibraryBig size={14} aria-hidden="true" />
                <span className="hidden sm:inline">Kho học liệu</span>
              </Link>
              {step > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Bắt đầu lại buổi ôn"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/10"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span className="hidden sm:inline">Làm lại</span>
                </button>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/10"
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
              <GraduationCap size={15} aria-hidden="true" /> Ôn thi học kỳ {sources.outline.semester} · Mã HP: CNXH
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Chủ nghĩa xã hội khoa học
            </h1>
          </div>
        </header>

        {/* 3-step progress bar */}
        <ol className="grid grid-cols-3 gap-2.5 text-xs sm:text-sm font-semibold" aria-label="Các bước ôn tập">
          {steps.map((label, index) => {
            const isCurrent = index === step;
            const isDone = index < step;
            return (
              <li
                key={label}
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
                <span className="truncate">{label}</span>
              </li>
            );
          })}
        </ol>

        {/* Main stage */}
        <section aria-labelledby="review-stage" className="space-y-3">
          <h2 id="review-stage" ref={title} tabIndex={-1} className="scroll-mt-4 text-lg font-bold tracking-tight">
            {step === 0 ? 'Bước 1 · Kế hoạch ôn thi' : step === 1 ? 'Bước 2 · Thực hành buổi ôn' : 'Bước 3 · Cập nhật lịch ôn tiếp theo'}
          </h2>
          {!started && <DemoPlan onStart={() => setStarted(true)} />}
          {started && !answer && <DemoLesson onFinish={setAnswer} />}
          {answer && <DemoReview answer={answer} decision={decision} onDecision={setDecision} />}
        </section>

        {/* Course materials & Voice recordings */}
        <DemoLibrary showRecordings={step !== 1} />

        {/* Rationale accordion */}
        <section className={`${card} !p-0 overflow-hidden`}>
          <button
            type="button"
            aria-expanded={whyOpen}
            onClick={() => setWhyOpen((prev) => !prev)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03] sm:px-6"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Info size={16} className="text-violet-500 shrink-0" aria-hidden="true" />
              Vì sao hệ thống đề xuất kế hoạch này?
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`shrink-0 text-slate-400 transition-transform duration-200 ${whyOpen ? 'rotate-180' : ''}`}
            />
          </button>
          {whyOpen && (
            <div className="border-t border-slate-200/80 px-5 py-4 dark:border-white/10 sm:px-6">
              <p className={muted}>
                Câu 3 thuộc đề cương hiện hành ({sources.outline.semester}) và có phần lý thuyết liên quan trực tiếp trong bài giảng Chương IV cùng tài liệu CLB Hỗ trợ Học tập kỳ {sources.community.semester}.
                {' '}Buổi thứ Năm được thiết kế để luyện phần liên quan hoặc tự động điều chỉnh để ôn lại ý bạn còn nhầm ở buổi đầu.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
