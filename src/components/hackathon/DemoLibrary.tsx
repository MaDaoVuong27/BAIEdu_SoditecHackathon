import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Headphones,
} from 'lucide-react';
import { focusQuestion, focusRecording, recordings, sources } from '../../data/hackathonDemo';
import { DemoVoice } from './DemoVoice';
import { card } from './Planning';

type LibraryTab = 'docs' | 'voice';

export function DemoLibrary({ showRecordings }: { showRecordings: boolean }) {
  const [open, setOpen] = useState(showRecordings);
  const [activeTab, setActiveTab] = useState<LibraryTab>('docs');
  const [question, setQuestion] = useState<number>(focusQuestion);
  const selected = recordings.find((item) => item.question === question) ?? focusRecording;

  useEffect(() => {
    if (!showRecordings) {
      setOpen(false);
      setActiveTab('docs');
    }
  }, [showRecordings]);

  const docs = [
    {
      key: 'outline',
      badge: `Đề cương ${sources.outline.semester}`,
      badgeClass:
        'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200',
      title: sources.outline.title,
      meta: `${sources.outline.publisher} · Cập nhật 06/09/2026`,
      url: sources.outline.url,
      isDownload: false,
      actionLabel: 'Xem PDF',
    },
    {
      key: 'community',
      badge: `CLB HTHT ${sources.community.semester}`,
      badgeClass:
        'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200',
      title: sources.community.title,
      meta: `${sources.community.publisher} · Tổng hợp đề thi & ôn tập`,
      url: sources.community.url,
      isDownload: false,
      actionLabel: 'Xem PDF',
    },
    {
      key: 'lecture',
      badge: 'Bài giảng .DOC',
      badgeClass:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200',
      title: sources.lecture.title,
      meta: 'Tệp Word · Chương IV dùng trực tiếp cho bài ôn này',
      url: sources.lecture.url,
      isDownload: true,
      actionLabel: 'Tải DOC',
    },
  ];

  return (
    <section className={`${card} !p-0 overflow-hidden`}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.03] sm:px-6"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <BookOpen size={18} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Kho học liệu & Bản thu Voice
              </h3>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                2025.1 & 2026.1 · {recordings.length} MP3
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Đề thầy gửi 2026.1, tài liệu CLB Hỗ trợ Học tập 2025.1, bài giảng & audio ôn thi
            </p>
          </div>
        </div>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="border-t border-slate-200/80 px-5 pb-5 pt-4 dark:border-white/10 sm:px-6 space-y-4">
          {/* Tabs */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
            <button
              type="button"
              onClick={() => setActiveTab('docs')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'docs'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <FileText size={14} aria-hidden="true" /> Tài liệu & Đề thi ({docs.length})
            </button>
            {showRecordings && (
              <button
                type="button"
                onClick={() => setActiveTab('voice')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === 'voice'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <Headphones size={14} aria-hidden="true" /> Bản thu Voice ({recordings.length})
              </button>
            )}
          </div>

          {activeTab === 'docs' && (
            <ul className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 bg-slate-50/50 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.02]">
              {docs.map((doc) => (
                <li
                  key={doc.key}
                  className="flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${doc.badgeClass}`}>
                        {doc.badge}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {doc.title}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{doc.meta}</p>
                  </div>
                  <a
                    href={doc.url}
                    download={doc.isDownload ? 'Bài giảng CNXHKH.doc' : undefined}
                    target={doc.isDownload ? undefined : '_blank'}
                    rel={doc.isDownload ? undefined : 'noreferrer'}
                    className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:border-violet-300 hover:bg-violet-50 dark:border-white/15 dark:bg-white/[0.05] dark:text-violet-300 dark:hover:bg-white/10"
                  >
                    {doc.isDownload ? (
                      <Download size={13} aria-hidden="true" />
                    ) : (
                      <ExternalLink size={13} aria-hidden="true" />
                    )}
                    {doc.actionLabel}
                  </a>
                </li>
              ))}
            </ul>
          )}

          {activeTab === 'voice' && showRecordings && (
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-white/[0.02]">
              {/* Quick-select pills for smooth demo switching */}
              <div className="space-y-2">
                <label
                  htmlFor="cnxh-recording"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Chọn câu ôn tập theo đề cương {sources.outline.semester} ({recordings.length} bản thu)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {recordings.map((item) => (
                    <button
                      key={item.question}
                      type="button"
                      onClick={() => setQuestion(item.question)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                        item.question === question
                          ? 'bg-violet-600 text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:text-violet-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-violet-400/50'
                      }`}
                    >
                      Câu {item.question}
                    </button>
                  ))}
                </div>
                <select
                  id="cnxh-recording"
                  value={question}
                  onChange={(event) => setQuestion(Number(event.target.value))}
                  className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                >
                  {recordings.map(({ question: q, topic }) => (
                    <option key={q} value={q}>
                      Câu {q} · {topic}
                    </option>
                  ))}
                </select>
              </div>
              <DemoVoice key={selected.question} recording={selected} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
