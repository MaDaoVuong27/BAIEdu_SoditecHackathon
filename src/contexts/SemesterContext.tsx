import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { listFiles, saveFile, type UploadedMaterial } from '../lib/courseLibrary';
import {
  initialCalendar, initialGoals, initialRecord, type AcademicRecord, type Calendar,
  type Goals, type Preference, type Session,
} from '../lib/semesterPlan';

type Draft = { codes: string; goals: Goals; preferences: Record<string, Preference> };
type SavedPlan = {
  goals: Goals;
  record: AcademicRecord;
  gpa: number;
  cpa: number;
  feasible: boolean;
  calendar: Calendar;
  sessions: Session[];
};
type SemesterState = {
  record: AcademicRecord;
  calendar: Calendar;
  calendarInitialized: boolean;
  draft: Draft;
  plan?: SavedPlan;
};

const key = 'studyflow-semester-v1';
const initialState: SemesterState = {
  record: initialRecord,
  calendar: initialCalendar,
  calendarInitialized: true,
  draft: { codes: '', goals: initialGoals, preferences: {} },
};

function readState(): SemesterState {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return initialState;
    const previous = JSON.parse(saved) as Partial<SemesterState>;
    const calendar = previous.calendar;
    const untouchedCalendar = !previous.calendarInitialized && !previous.plan
      && calendar?.busy.length === 0 && calendar.start === initialCalendar.start && calendar.end === initialCalendar.end;
    return {
      ...initialState,
      ...previous,
      calendar: untouchedCalendar ? initialCalendar : calendar ?? initialCalendar,
      calendarInitialized: true,
    };
  } catch {
    return initialState;
  }
}

type SemesterContextValue = SemesterState & {
  library: UploadedMaterial[];
  libraryStatus: 'loading' | 'ready' | 'error';
  storageError: boolean;
  addMaterial: (material: UploadedMaterial) => Promise<void>;
  updateDraft: (draft: Draft) => void;
  updateRecord: (record: AcademicRecord) => void;
  updateCalendar: (calendar: Calendar) => void;
  savePlan: (plan: SavedPlan) => void;
};

const SemesterContext = createContext<SemesterContextValue | null>(null);

export function SemesterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(readState);
  const [library, setLibrary] = useState<UploadedMaterial[]>([]);
  const [libraryStatus, setLibraryStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [state]);

  useEffect(() => {
    let active = true;
    listFiles().then((files) => {
      if (active) {
        setLibrary(files);
        setLibraryStatus('ready');
      }
    }).catch(() => {
      if (active) setLibraryStatus('error');
    });
    return () => { active = false; };
  }, []);

  return (
    <SemesterContext.Provider value={{
      ...state, library, libraryStatus, storageError,
      addMaterial: async (material) => {
        await saveFile(material);
        setLibrary((list) => [...list, material]);
        setLibraryStatus('ready');
      },
      updateDraft: (draft) => setState((previous) => ({ ...previous, draft })),
      updateRecord: (record) => setState((previous) => ({ ...previous, record })),
      updateCalendar: (calendar) => setState((previous) => ({ ...previous, calendar })),
      savePlan: (plan) => setState((previous) => ({ ...previous, plan })),
    }}>
      {children}
    </SemesterContext.Provider>
  );
}

export function useSemester() {
  const context = useContext(SemesterContext);
  if (!context) throw new Error('useSemester must be used inside SemesterProvider');
  return context;
}
