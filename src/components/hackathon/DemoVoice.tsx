import { useEffect, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Pause,
  Play,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { sources, type Recording } from '../../data/hackathonDemo';

const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5] as const;

function formatClock(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function DemoVoice({ recording }: { recording: Recording }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rateIndex, setRateIndex] = useState(1);
  const [mutedAudio, setMutedAudio] = useState(false);
  const [listened, setListened] = useState(false);
  const [failed, setFailed] = useState(false);

  const rate = PLAYBACK_RATES[rateIndex];

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setListened(false);
    setFailed(false);
  }, [recording.question, recording.audio]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      return;
    }
    try {
      el.playbackRate = rate;
      await el.play();
    } catch {
      setFailed(true);
    }
  };

  const handleSeek = (value: number) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = value;
    setCurrentTime(value);
  };

  const toggleMute = () => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !mutedAudio;
    setMutedAudio(!mutedAudio);
  };

  const cycleRate = () => {
    setRateIndex((idx) => (idx + 1) % PLAYBACK_RATES.length);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs dark:border-white/10 dark:bg-slate-900/90 space-y-3">
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
              Câu {recording.question}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Đề cương {sources.outline.semester} · Trang {recording.page}
            </span>
          </div>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white leading-snug">
            {recording.topic}
          </p>
        </div>

        {listened && (
          <span
            role="status"
            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 size={13} aria-hidden="true" /> Đã nghe xong
          </span>
        )}
      </div>

      {recording.audio ? (
        <>
          <audio
            ref={audioRef}
            preload="metadata"
            src={recording.audio}
            aria-label={`Bản thu câu ${recording.question}: ${recording.topic}`}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onEnded={() => {
              setIsPlaying(false);
              setListened(true);
            }}
            onError={() => {
              setIsPlaying(false);
              setFailed(true);
            }}
          />

          {/* Custom unified controls */}
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 border border-slate-200/70 dark:bg-white/[0.04] dark:border-white/10">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Tạm dừng bản thu' : 'Phát bản thu'}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-violet-600 text-white shadow-sm transition-colors hover:bg-violet-500"
            >
              {isPlaying ? (
                <Pause size={16} className="fill-current" aria-hidden="true" />
              ) : (
                <Play size={16} className="ml-0.5 fill-current" aria-hidden="true" />
              )}
            </button>

            <div className="flex-1 min-w-0 space-y-1">
              <div className="relative flex items-center">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={currentTime}
                  disabled={!duration}
                  aria-label="Tiến độ bản thu"
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, rgb(124 58 237) ${progressPct}%, rgba(148,163,184,0.3) ${progressPct}%)`,
                  }}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-600 [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-violet-600"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                <span>{formatClock(currentTime)}</span>
                <span>{duration > 0 ? formatClock(duration) : '--:--'}</span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={cycleRate}
                title="Đổi tốc độ phát"
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold tabular-nums text-slate-700 transition-colors hover:border-violet-400 hover:text-violet-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:text-violet-300"
              >
                {rate}x
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={mutedAudio ? 'Bật âm thanh' : 'Tắt tiếng'}
                className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {mutedAudio ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            </div>
          </div>

          {/* Secondary utility actions */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-semibold">
            <a
              href={recording.audio}
              download={`CNXHKH-2026.1-cau-${recording.question}.mp3`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-violet-400/40 dark:hover:text-violet-200"
            >
              <Download size={13} aria-hidden="true" /> Tải MP3
            </a>
            <a
              href={`${sources.outline.url}#page=${recording.page}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-violet-400/40 dark:hover:text-violet-200"
            >
              <ExternalLink size={13} aria-hidden="true" /> Mở câu hỏi gốc (PDF)
            </a>
          </div>
        </>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">Chưa có tệp MP3 cho câu này.</p>
      )}

      {failed && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-200"
        >
          <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
          Trình phát chưa đọc được bản thu trực tiếp. Bạn có thể tải tệp MP3 để mở trên máy.
        </p>
      )}
    </div>
  );
}
