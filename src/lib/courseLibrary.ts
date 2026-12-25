import { sources } from '../data/hackathonDemo';
import { SAMPLE_LECTURES } from '../data/sampleLectures';
import type { Course } from './semesterPlan';

export type UploadedMaterial = {
  id: string;
  course: Course;
  title: string;
  semester: string;
  file: File;
};

const philosophy = SAMPLE_LECTURES[0];
const philosophyUrl = URL.createObjectURL(new Blob([philosophy.rawMarkdown], { type: 'text/markdown;charset=utf-8' }));

export const builtinMaterials = [
  { id: 'cnxh-outline', code: 'CNXH', title: sources.outline.title, semester: sources.outline.semester, url: sources.outline.url },
  { id: 'cnxh-community', code: 'CNXH', title: sources.community.title, semester: sources.community.semester, url: sources.community.url },
  { id: 'cnxh-lecture', code: 'CNXH', title: sources.lecture.title, semester: null, url: sources.lecture.url, download: 'Bài giảng CNXHKH.doc' },
  { id: 'triet-lecture', code: 'TRIET', title: philosophy.subjectName, semester: null, url: philosophyUrl, download: 'Bài giảng Triết học.md' },
];

async function withStore<T>(mode: IDBTransactionMode, execute: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('studyflow-course-library', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('materials', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction('materials', mode);
      const request = execute(transaction.objectStore('materials'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export const listFiles = () => withStore<UploadedMaterial[]>('readonly', (store) => store.getAll());
export const saveFile = (material: UploadedMaterial) => withStore('readwrite', (store) => store.add(material));
