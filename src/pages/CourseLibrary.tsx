import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { useSemester } from '../contexts/SemesterContext';
import { builtinMaterials, type UploadedMaterial } from '../lib/courseLibrary';
import { courses } from '../lib/semesterPlan';
import { failure, field, SemesterPage } from '../components/SemesterUI';
import { card, muted, notice, primary, textLink } from '../components/hackathon/Planning';

const fileTypes = '.pdf,.doc,.docx,.ppt,.pptx,.txt,.md';

function downloadMaterial(item: UploadedMaterial) {
  const url = URL.createObjectURL(item.file);
  const link = document.createElement('a');
  link.href = url;
  link.download = item.file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export default function CourseLibrary() {
  const [params] = useSearchParams();
  const { library, addMaterial, libraryStatus } = useSemester();
  const [code, setCode] = useState(params.get('code') ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const courseCode = code.trim().toUpperCase();
  const known = courses.find((course) => course.code === courseCode)
    ?? library.find((material) => material.course.code === courseCode)?.course;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get('file');
    const title = String(data.get('title')).trim();
    const semester = String(data.get('semester')).trim();
    const name = String(data.get('course-name') ?? '').trim();
    const credits = Number(data.get('credits'));
    setMessage('');
    if (!/^[A-Z0-9][A-Z0-9_-]{1,19}$/.test(courseCode) || !title || !semester
      || (!known && (!name || !Number.isInteger(credits) || credits < 1 || credits > 15))) {
      setError('Kiểm tra mã học phần, tên tài liệu, học kỳ và thông tin học phần.');
      return;
    }
    if (!(file instanceof File) || !file.size || !/\.(pdf|docx?|pptx?|txt|md)$/i.test(file.name)) {
      setError('Chọn một tài liệu PDF, Word, PowerPoint, TXT hoặc Markdown có nội dung.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await addMaterial({
        id: crypto.randomUUID(),
        course: known ?? { code: courseCode, name, credits },
        title,
        semester,
        file,
      });
      form.reset();
      setMessage(`Đã bổ sung “${title}” cho học phần ${courseCode}.`);
    } catch {
      setError('Không lưu được tệp. Hãy kiểm tra dung lượng lưu trữ của trình duyệt và thử lại.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SemesterPage title="Kho học liệu" description="Tra cứu tài liệu theo học phần và học kỳ hoặc bổ sung tài liệu mới.">
      {params.has('plan') && <Link to="/create?step=study" className={textLink}>Quay lại lập kế hoạch</Link>}
      <section className={card}>
        <h2 className="font-semibold">Bổ sung tài liệu</h2>
        <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={submit}>
          <label className="text-sm">Mã học phần<input className={field} name="course-code" value={code} onChange={(event) => setCode(event.target.value)} required maxLength={20} list="library-course-codes" /></label>
          <datalist id="library-course-codes">
            {courses.map((course) => <option key={course.code} value={course.code}>{course.name}</option>)}
          </datalist>
          {known ? (
            <p className={`self-end py-2 ${muted}`}>{known.name} · {known.credits} tín chỉ</p>
          ) : (
            <>
              <label className="text-sm">Tên học phần<input className={field} name="course-name" required maxLength={120} /></label>
              <label className="text-sm">Tín chỉ<input className={field} name="credits" type="number" min="1" max="15" step="1" required /></label>
            </>
          )}
          <label className="text-sm">Tên tài liệu<input className={field} name="title" required maxLength={120} /></label>
          <label className="text-sm">Học kỳ<input className={field} name="semester" placeholder="Ví dụ: 2026.1" required maxLength={20} /></label>
          <label className="text-sm sm:col-span-2">Tệp tài liệu<input className={field} name="file" type="file" accept={fileTypes} required /></label>
          <div className="sm:col-span-2"><button type="submit" className={primary} disabled={saving}>{saving ? 'Đang lưu…' : 'Thêm vào kho học liệu'}</button></div>
        </form>
        {message && <p className={`mt-3 ${notice}`} role="status">{message}</p>}
        {error && <p className={`mt-3 ${failure}`} role="alert">{error}</p>}
      </section>
      <section className={card}>
        <h2 className="font-semibold">Tài liệu hiện có</h2>
        {libraryStatus === 'error' && <p className={`mt-2 ${failure}`}>Trình duyệt chưa đọc được tài liệu đã bổ sung.</p>}
        <ul className="mt-2 divide-y divide-slate-200 dark:divide-white/10">
          {builtinMaterials.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span><strong>{item.code}</strong> · {item.title}{item.semester && ` · ${item.semester}`}</span>
              <a href={item.url} download={item.download} target="_blank" rel="noreferrer" className={textLink}>{item.download ? 'Tải tài liệu' : 'Mở tài liệu'}</a>
            </li>
          ))}
          {library.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span><strong>{item.course.code}</strong> · {item.title} · {item.semester}</span>
              <button type="button" className={`inline-flex items-center gap-1 ${textLink}`} onClick={() => downloadMaterial(item)}>
                <Download size={14} aria-hidden="true" /> Tải tài liệu
              </button>
            </li>
          ))}
        </ul>
      </section>
    </SemesterPage>
  );
}
