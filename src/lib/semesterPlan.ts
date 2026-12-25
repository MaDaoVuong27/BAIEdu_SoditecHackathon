import { addDays, daysBetween } from './studyGenerator';

export type Course = { code: string; name: string; credits: number };
export type Goals = { gpa: number; cpa: number };
export type AcademicRecord = { previousGpa: number; cpa: number; credits: number };
export type Checkpoint = 'midterm' | 'final';
export type Preference = {
  minutesPerWeek: number;
  checkpoint: Checkpoint;
  deadline: string;
  midtermScore: number | null;
};
export type BusySlot = { id: string; label: string; day: number; start: number; end: number };
export type Calendar = { start: number; end: number; busy: BusySlot[] };
export type Session = { code: string; date: string; start: number; end: number; activity: string };

export const initialRecord: AcademicRecord = { previousGpa: 3.2, cpa: 3, credits: 36 };
export const campusTimetable: BusySlot[] = [
  { id: 'campus-cnxh-mon', label: 'Chủ nghĩa xã hội khoa học', day: 1, start: 450, end: 550 },
  { id: 'campus-csdl-mon', label: 'Cơ sở dữ liệu', day: 1, start: 780, end: 930 },
  { id: 'campus-triet-tue', label: 'Triết học Mác - Lênin', day: 2, start: 570, end: 690 },
  { id: 'campus-csdl-tue', label: 'Thực hành Cơ sở dữ liệu', day: 2, start: 1080, end: 1170 },
  { id: 'campus-xstk-wed', label: 'Xác suất thống kê', day: 3, start: 480, end: 600 },
  { id: 'campus-club-wed', label: 'Sinh hoạt câu lạc bộ', day: 3, start: 1050, end: 1140 },
  { id: 'campus-cnxh-thu', label: 'Thảo luận Chủ nghĩa xã hội', day: 4, start: 810, end: 900 },
  { id: 'campus-xstk-fri', label: 'Bài tập Xác suất thống kê', day: 5, start: 510, end: 630 },
  { id: 'campus-group-fri', label: 'Học nhóm Triết học', day: 5, start: 1110, end: 1200 },
];
export const initialCalendar: Calendar = { start: 18 * 60, end: 22 * 60, busy: campusTimetable };
export const initialGoals: Goals = { gpa: 3.4, cpa: 3.08 };
export const midtermWeight = 0.4;
export const courses: Course[] = [
  { code: 'CNXH', name: 'Chủ nghĩa xã hội khoa học', credits: 2 },
  { code: 'TRIET', name: 'Triết học Mác - Lênin', credits: 3 },
  { code: 'CSDL', name: 'Cơ sở dữ liệu', credits: 4 },
  { code: 'XSTK', name: 'Xác suất thống kê', credits: 3 },
];

const gradingScale = [
  { letter: 'F', points: 0, minimum: 0 },
  { letter: 'D', points: 1, minimum: 4 },
  { letter: 'D+', points: 1.5, minimum: 5 },
  { letter: 'C', points: 2, minimum: 5.5 },
  { letter: 'C+', points: 2.5, minimum: 6.5 },
  { letter: 'B', points: 3, minimum: 7 },
  { letter: 'B+', points: 3.5, minimum: 8 },
  { letter: 'A', points: 4, minimum: 8.5 },
];
export const gradeScaleLabel = gradingScale.map(({ letter, minimum, points }) => `${letter}: ${minimum}/10 → ${points}/4`).reverse().join(' · ');

type GradeGoal = Course & { letter: string; points: number; minimum: number; examScore: number };
export type StudyCourse = Course & Preference;

export function parseCodes(value: string) {
  return [...new Set(value.trim().toUpperCase().split(/[\s,;]+/).filter(Boolean))];
}

export function gradePlan(studyCourses: StudyCourse[], goals: Goals, record: AcademicRecord) {
  const credits = studyCourses.reduce((sum, course) => sum + course.credits, 0);
  const previousPoints = record.cpa * record.credits;
  const needed = Math.max(goals.gpa * credits, goals.cpa * (credits + record.credits) - previousPoints);
  let outcomes = new Map<number, { cost: number; grades: GradeGoal[] }>([[0, { cost: 0, grades: [] }]]);
  for (const course of studyCourses) {
    const next = new Map<number, { cost: number; grades: GradeGoal[] }>();
    for (const grade of gradingScale) {
      const raw = course.checkpoint === 'final' && course.midtermScore !== null
        ? (grade.minimum - course.midtermScore * midtermWeight) / (1 - midtermWeight)
        : grade.minimum;
      if (raw > 10 + 1e-9) continue;
      const examScore = Math.max(0, Math.ceil(raw * 100 - 1e-8) / 100);
      const cost = course.credits * examScore ** 2;
      for (const [points, previous] of outcomes) {
        const total = points + grade.points * 2 * course.credits;
        const currentCost = previous.cost + cost;
        if (next.has(total) && next.get(total)!.cost <= currentCost) continue;
        next.set(total, { cost: currentCost, grades: [...previous.grades, { ...course, ...grade, examScore }] });
      }
    }
    outcomes = next;
  }
  const achievable = [...outcomes.keys()].sort((a, b) => a - b);
  const sufficient = achievable.find((points) => points / 2 >= needed - 1e-9);
  const selected = sufficient ?? achievable[achievable.length - 1] ?? 0;
  return {
    feasible: sufficient !== undefined,
    grades: outcomes.get(selected)?.grades ?? [],
    gpa: credits ? selected / 2 / credits : 0,
    cpa: credits ? (previousPoints + selected / 2) / (record.credits + credits) : record.cpa,
  };
}

export const weekdays = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const weekdayOrder = [1, 2, 3, 4, 5, 6, 0];
export const dayOfWeek = (date: string) => new Date(`${date}T12:00:00`).getDay();
export const fromTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return time && Number.isFinite(hours + minutes) ? hours * 60 + minutes : NaN;
};
export const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
export const formatDay = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
export const point = (value: number) =>
  value.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function openStart(calendar: Calendar, date: string, sessions: Session[], length: number) {
  const occupied = [
    ...calendar.busy.filter(({ day }) => day === dayOfWeek(date)),
    ...sessions.filter((session) => session.date === date),
  ].sort((a, b) => a.start - b.start);
  let start = calendar.start;
  for (const block of occupied) {
    if (block.start >= start + length) break;
    start = Math.max(start, block.end);
  }
  return start + length <= calendar.end ? start : undefined;
}

export function schedulePlan(studyCourses: StudyCourse[], calendar: Calendar, firstDay: string) {
  const sessions: Session[] = [];
  const unmet: Record<string, number> = {};
  const byDeadline = [...studyCourses].sort((a, b) => a.deadline.localeCompare(b.deadline));
  const horizon = Math.max(0, ...studyCourses.map((course) => daysBetween(firstDay, course.deadline)));

  for (let offset = 0; offset < horizon; offset += 7) {
    const weekStart = addDays(firstDay, offset);
    for (const course of byDeadline) {
      const days = Math.min(7, daysBetween(weekStart, course.deadline));
      if (days <= 0) continue;
      const dates = Array.from({ length: days }, (_, index) => addDays(weekStart, index));
      let remaining = Math.min(course.minutesPerWeek, Math.max(30, Math.round(course.minutesPerWeek * days / (7 * 30)) * 30));
      let cursor = 0;
      while (remaining > 0) {
        const duration = Math.min(remaining, 60);
        const choices = dates.map((date) => {
          const start = openStart(calendar, date, sessions, duration);
          const daySessions = sessions.filter((session) => session.date === date);
          const count = daySessions.filter((session) => session.code === course.code).length;
          const load = daySessions.reduce((sum, session) => sum + session.end - session.start, 0);
          return { date, start, count, load };
        }).filter((choice) => choice.start !== undefined)
          .sort((a, b) => a.count - b.count || a.load - b.load || a.date.localeCompare(b.date));
        const slot = choices[0];
        if (!slot) {
          if (duration === 60) {
            const short = dates.map((date) => ({ date, start: openStart(calendar, date, sessions, 30) }))
              .find(({ start }) => start !== undefined);
            if (short) {
              sessions.push({ code: course.code, date: short.date, start: short.start!, end: short.start! + 30, activity: 'Ôn trọng tâm' });
              remaining -= 30;
              continue;
            }
          }
          unmet[course.code] = (unmet[course.code] ?? 0) + remaining;
          break;
        }
        const activity = daysBetween(slot.date, course.deadline) <= 7
          ? (course.checkpoint === 'midterm' ? 'Luyện đề giữa kỳ' : 'Luyện đề cuối kỳ')
          : ['Ôn trọng tâm', 'Luyện câu hỏi', 'Tự kiểm tra'][cursor % 3];
        sessions.push({ code: course.code, date: slot.date, start: slot.start!, end: slot.start! + duration, activity });
        cursor += 1;
        remaining -= duration;
      }
    }
  }
  return { sessions: sessions.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start), unmet };
}
