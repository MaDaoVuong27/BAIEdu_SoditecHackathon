import { useState } from 'react';
import { focusQuestion, focusRecording, recordings, sources } from '../../data/hackathonDemo';
import { DemoVoice } from './DemoVoice';
import { card, muted, textLink } from './Planning';

export function DemoLibrary({ showRecordings }: { showRecordings: boolean }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState<number>(focusQuestion);
  const selected = recordings.find((item) => item.question === question) ?? focusRecording;

  return (
    <details className={card} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer text-sm font-semibold">Kho học liệu · 2 học kỳ</summary>
      <ul className="mt-3 divide-y divide-slate-200 dark:divide-white/10">
        {Object.values(sources).map((source) => (
          <li key={source.title} className="py-2 text-sm">
            {source === sources.lecture ? (
              <a className={textLink} href={source.url} download="Bài giảng CNXHKH.doc">{source.title}</a>
            ) : (
              <a className={textLink} href={source.url} target="_blank" rel="noreferrer">{source.title} · {source.semester}</a>
            )}
            <p className={muted}>
              {source.publisher ?? 'Tệp DOC · Chương IV dùng cho bài ôn'}
              {source.publishedAt && <> · <time dateTime={source.publishedAt}>06/09/2026</time></>}
            </p>
          </li>
        ))}
      </ul>
      {showRecordings && open && (
        <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-white/5">
          <label htmlFor="cnxh-recording" className="block text-sm font-semibold">{recordings.length} bản thu theo đề cương 2026.1</label>
          <select id="cnxh-recording" value={question} onChange={(event) => setQuestion(Number(event.target.value))} className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm dark:border-white/20 dark:bg-slate-900">
            {recordings.map(({ question, topic }) => <option key={question} value={question}>Câu {question} · {topic}</option>)}
          </select>
          <DemoVoice key={selected.question} recording={selected} />
        </div>
      )}
    </details>
  );
}
