import { useState } from 'react';
import { Download } from 'lucide-react';
import { sources, type Recording } from '../../data/hackathonDemo';
import { muted, textLink } from './Planning';

export function DemoVoice({ recording }: { recording: Recording }) {
  const [listened, setListened] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="space-y-2">
      <p className={muted}>Câu {recording.question} · Đề cương {sources.outline.semester}. Bản thu ôn tập có sẵn.</p>
      {recording.audio ? (
        <>
          <audio
            controls
            preload="metadata"
            src={recording.audio}
            className="block w-full"
            aria-label={`Bản thu câu ${recording.question}: ${recording.topic}`}
            onEnded={() => setListened(true)}
            onError={() => setFailed(true)}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <a href={recording.audio} download={`CNXHKH-2026.1-cau-${recording.question}.mp3`} className={`inline-flex items-center gap-1 ${textLink}`}>
              <Download size={15} aria-hidden="true" /> Tải MP3
            </a>
            <a href={`${sources.outline.url}#page=${recording.page}`} target="_blank" rel="noreferrer" className={textLink}>Mở câu hỏi gốc</a>
          </div>
        </>
      ) : <p className={muted}>Chưa có tệp MP3 cho câu này.</p>}
      {listened && <p className={muted} role="status">Đã nghe hết bản thu.</p>}
      {failed && <p className={muted} role="alert">Trình phát chưa đọc được bản thu. Bạn có thể tải tệp MP3 để mở trên máy.</p>}
    </div>
  );
}
