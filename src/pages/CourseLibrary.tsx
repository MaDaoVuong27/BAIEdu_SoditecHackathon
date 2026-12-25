import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import { useSemester } from '../contexts/SemesterContext';
import { builtinMaterials, type UploadedMaterial } from '../lib/courseLibrary';
import { courses } from '../lib/semesterPlan';
import { sources } from '../data/hackathonDemo';
import { failure, field, SemesterPage } from '../components/SemesterUI';
import { card, muted, notice, primary, secondary } from '../components/hackathon/Planning';

const fileTypes = '.pdf,.doc,.docx,.ppt,.pptx,.txt,.md';

function downloadMaterial(item: UploadedMaterial) {
  const url = URL.createObjectURL(item.file);
  const link = document.createElement('a');
  link.href = url;
  link.download = item.file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

const BUILTIN_META: Record<string, { badge: string; badgeClass: string; subtitle: string }> = {
  'cnxh-outline': {
    badge: `Đề cương ${sources.outline.semester}`,
    badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200',
    subtitle: `${sources.outline.publisher} · Cập nhật 06/09/2026`,
  },
  'cnxh-community': {
    badge: `CLB HTHT ${sources.community.semester}`,
    badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200',
    subtitle: `${sources.community.publisher} · Đề thi & tài liệu ôn tập`,
  },
  'cnxh-lecture': {
    badge: 'Bài giảng .DOC',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200',
    subtitle: 'Tệp Word · Giáo trình & bài giảng môn CNXHKH',
  },
  'triet-lecture': {
    badge: 'Bài giảng mẫu',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200',
    subtitle: 'Tệp Markdown · Tài liệu ôn tập Triết học Mác - Lênin',
  },
};

export default function CourseLibrary() {
  const [params] = useSearchParams();
  const initialCodeParam = params.get('code') ?? '';
  const shouldOpenUpload = Boolean(params.has('plan') || (initialCodeParam && initialCodeParam.toUpperCase() !== 'CNXH'));

  const { library, addMaterial, libraryStatus } = useSemester();
  const [code, setCode] = useState(initialCodeParam);
  const [filterCode, setFilterCode] = useState<string>(
    initialCodeParam ? initialCodeParam.toUpperCase() : 'ALL',
  );
  const [uploadOpen, setUploadOpen] = useState(shouldOpenUpload);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const courseCode = code.trim().toUpperCase();
  const known =
    courses.find((course) => course.code === courseCode) ??
    library.find((material) => material.course.code === courseCode)?.course;

  const allCodes = Array.from(
    new Set([
      ...builtinMaterials.map((item) => item.code),
      ...library.map((item) => item.course.code),
    ]),
  );

  const filteredBuiltin =
    filterCode === 'ALL'
      ? builtinMaterials
      : builtinMaterials.filter((item) => item.code === filterCode);
  const filteredUploaded =
    filterCode === 'ALL'
      ? library
      : library.filter((item) => item.course.code === filterCode);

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
    if (
      !/^[A-Z0-9][A-Z0-9_-]{1,19}$/.test(courseCode) ||
      !title ||
      !semester ||
      (!known && (!name || !Number.isInteger(credits) || credits < 1 || credits > 15))
    ) {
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
      setFilterCode(courseCode);
    } catch {
      setError('Không lưu được tệp. Hãy kiểm tra dung lượng lưu trữ của trình duyệt và thử lại.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SemesterPage
      badge="Tài liệu & Đề thi nhiều học kỳ"
      title="Kho học liệu"
      description="Tra cứu bài giảng, đề thi CLB Hỗ trợ Học tập 2025.1, đề cương 2026.1 hoặc tải thêm tài liệu mới."
      action={
        <div className="flex flex-wrap items-center gap-2">
          {params.has('plan') && (
            <Link to="/create?step=study" className={`${secondary} text-xs`}>
              <ArrowLeft size={14} aria-hidden="true" /> Quay lại lập kế hoạch
            </Link>
          )}
          <button
            type="button"
            onClick={() => setUploadOpen((o) => !o)}
            className={`${primary} text-xs`}
          >
            {uploadOpen ? (
              <>
                <X size={14} aria-hidden="true" /> Đóng biểu mẫu
              </>
            ) : (
              <>
                <Plus size={14} aria-hidden="true" /> Bổ sung tài liệu
              </>
            )}
          </button>
        </div>
      }
    >
      {/* Collapsible Upload Form */}
      {uploadOpen && (
        <section className={`${card} space-y-4`}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
              <Upload size={17} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Bổ sung tài liệu mới
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hỗ trợ PDF, Word, PowerPoint, TXT, Markdown — lưu cục bộ trong trình duyệt.
              </p>
            </div>
          </div>

          <form className="grid gap-3.5 sm:grid-cols-2" onSubmit={submit}>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Mã học phần
              <input
                className={field}
                name="course-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Ví dụ: CSDL, XSTK, CNXH"
                required
                maxLength={20}
                list="library-course-codes"
              />
            </label>
            <datalist id="library-course-codes">
              {courses.map((course) => (
                <option key={course.code} value={course.code}>
                  {course.name}
                </option>
              ))}
            </datalist>

            {known ? (
              <div className="flex items-end">
                <p className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200">
                  {known.name} · <span className="text-slate-500 dark:text-slate-400">{known.credits} tín chỉ</span>
                </p>
              </div>
            ) : (
              <>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Tên học phần
                  <input className={field} name="course-name" required maxLength={120} />
                </label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Số tín chỉ
                  <input
                    className={field}
                    name="credits"
                    type="number"
                    min="1"
                    max="15"
                    step="1"
                    required
                  />
                </label>
              </>
            )}

            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tên tài liệu
              <input
                className={field}
                name="title"
                placeholder="Ví dụ: Đề cương ôn thi cuối kỳ"
                required
                maxLength={120}
              />
            </label>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Học kỳ
              <input
                className={field}
                name="semester"
                placeholder="Ví dụ: 2026.1"
                required
                maxLength={20}
              />
            </label>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 sm:col-span-2">
              Tệp tài liệu
              <input className={field} name="file" type="file" accept={fileTypes} required />
            </label>
            <div className="flex flex-wrap items-center gap-2 pt-1 sm:col-span-2">
              <button type="submit" className={primary} disabled={saving}>
                {saving ? 'Đang lưu…' : 'Thêm vào kho học liệu'}
              </button>
            </div>
          </form>

          {message && (
            <p className={notice} role="status">
              {message}
            </p>
          )}
          {error && (
            <p className={failure} role="alert">
              {error}
            </p>
          )}
        </section>
      )}

      {/* Existing Materials */}
      <section className={`${card} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Tài liệu hiện có ({filteredBuiltin.length + filteredUploaded.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Lọc nhanh theo mã học phần hoặc mở trực tiếp buổi ôn tương tác.
            </p>
          </div>
          <Link
            to="/plan/cnxh"
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600/10 px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-600 hover:text-white dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500 dark:hover:text-white"
          >
            <GraduationCap size={14} aria-hidden="true" /> Vào trang ôn thi CNXH
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterCode('ALL')}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              filterCode === 'ALL'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300'
            }`}
          >
            Tất cả ({builtinMaterials.length + library.length})
          </button>
          {allCodes.map((c) => {
            const count =
              builtinMaterials.filter((i) => i.code === c).length +
              library.filter((i) => i.course.code === c).length;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setFilterCode(c)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  filterCode === c
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300'
                }`}
              >
                {c} ({count})
              </button>
            );
          })}
        </div>

        {libraryStatus === 'error' && (
          <p className={failure}>Trình duyệt chưa đọc được tài liệu đã bổ sung.</p>
        )}

        {filteredBuiltin.length === 0 && filteredUploaded.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-white/10">
            <FileText className="mx-auto mb-2 h-8 w-8 text-slate-400" aria-hidden="true" />
            <p className={muted}>Chưa có tài liệu cho học phần {filterCode}.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/80 rounded-xl border border-slate-200/80 bg-slate-50/50 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.02]">
            {filteredBuiltin.map((item) => {
              const meta = BUILTIN_META[item.id];
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-extrabold text-slate-800 dark:bg-white/10 dark:text-slate-200">
                        {item.code}
                      </span>
                      {meta && (
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
                          {meta.badge}
                        </span>
                      )}
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </span>
                    </div>
                    {meta && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{meta.subtitle}</p>
                    )}
                  </div>

                  <a
                    href={item.url}
                    download={item.download}
                    target={item.download ? undefined : '_blank'}
                    rel={item.download ? undefined : 'noreferrer'}
                    className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:border-violet-300 hover:bg-violet-50 dark:border-white/15 dark:bg-white/[0.05] dark:text-violet-300 dark:hover:bg-white/10"
                  >
                    {item.download ? (
                      <>
                        <Download size={13} aria-hidden="true" /> Tải tài liệu
                      </>
                    ) : (
                      <>
                        <ExternalLink size={13} aria-hidden="true" /> Xem PDF
                      </>
                    )}
                  </a>
                </li>
              );
            })}

            {filteredUploaded.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-extrabold text-slate-800 dark:bg-white/10 dark:text-slate-200">
                      {item.course.code}
                    </span>
                    <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">
                      Kỳ {item.semester}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.course.name} · Tệp đã tải lên ({item.file.name})
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => downloadMaterial(item)}
                  className="inline-flex w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:border-violet-300 hover:bg-violet-50 dark:border-white/15 dark:bg-white/[0.05] dark:text-violet-300 dark:hover:bg-white/10"
                >
                  <Download size={13} aria-hidden="true" /> Tải tài liệu
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </SemesterPage>
  );
}
