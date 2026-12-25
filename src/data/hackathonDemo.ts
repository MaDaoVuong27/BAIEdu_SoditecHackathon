/// <reference types="vite/client" />

import lecture from '../../Data/CNXH/Bài giảng/Bài giảng.doc?url';
import currentOutline from '../../Data/CNXH/Đề thi/2026.1 CÁC NỘI DUNG ÔN THI CNXHKH.pdf?url';
import communityNotes from '../../Data/CNXH/Đề thi/CNXHKH - Kỳ 20251 - CLB HTHT.pdf?url';

export const sources = {
  outline: {
    title: 'Nội dung ôn thi CNXHKH',
    publisher: 'Nhóm CNXHKH · Đại học Bách khoa Hà Nội',
    semester: '2026.1',
    publishedAt: '2026-09-06',
    url: currentOutline,
  },
  community: {
    title: 'Tài liệu ôn tập CNXHKH',
    publisher: 'CLB Hỗ trợ Học tập Bách khoa',
    semester: '2025.1',
    publishedAt: null,
    url: communityNotes,
  },
  lecture: {
    title: 'Bài giảng Chủ nghĩa xã hội khoa học',
    publisher: null,
    semester: null,
    publishedAt: null,
    url: lecture,
  },
} as const;

const speech = import.meta.glob<string>('../../Data/CNXH/speech/*.mp3', {
  eager: true,
  import: 'default',
  query: '?url',
});

const topics = [
  [1, 'Khái niệm CNXH khoa học và vận dụng ở Việt Nam', 1],
  [2, 'Các giai đoạn phát triển của CNXH khoa học', 1],
  [3, 'Điều kiện khách quan về sứ mệnh lịch sử của giai cấp công nhân', 1],
  [4, 'Nhân tố chủ quan thực hiện sứ mệnh lịch sử của giai cấp công nhân', 1],
  [7, 'Bản chất của nền dân chủ xã hội chủ nghĩa ở Việt Nam', 1],
  [8, 'Nhà nước pháp quyền xã hội chủ nghĩa Việt Nam', 1],
  [11, 'Cương lĩnh dân tộc của chủ nghĩa Mác – Lênin', 2],
  [12, 'Bản chất, nguồn gốc và tính chất của tôn giáo', 2],
  [13, 'Chức năng tái sản xuất ra con người của gia đình', 2],
  [14, 'Chức năng kinh tế và giáo dục của gia đình', 2],
] as const;

export const recordings = topics.map(([question, topic, page]) => ({
  question,
  topic,
  page,
  audio: speech[`../../Data/CNXH/speech/${question}.mp3`],
}));

export type Recording = (typeof recordings)[number];

export const focusQuestion = 3;
export const focusRecording = recordings.find(({ question }) => question === focusQuestion)!;

export const lesson = {
  title: 'Sứ mệnh lịch sử của giai cấp công nhân',
  prompt: 'Phân tích các điều kiện khách quan quy định sứ mệnh lịch sử của giai cấp công nhân. Liên hệ sự phát triển của giai cấp công nhân Việt Nam trong bối cảnh công nghiệp hóa, hiện đại hóa và hội nhập quốc tế.',
  check: 'Khi lập dàn ý cho phần lý thuyết, đâu là hai điều kiện khách quan?',
  choices: [
    {
      label: 'Địa vị kinh tế và vai trò lãnh đạo của Đảng Cộng sản.',
      correct: false,
      gap: 'Bạn đã nêu được địa vị kinh tế. Vai trò lãnh đạo của Đảng thuộc nhóm nhân tố chủ quan. Hãy bổ sung địa vị chính trị – xã hội.',
    },
    {
      label: 'Địa vị kinh tế và địa vị chính trị – xã hội của giai cấp công nhân.',
      correct: true,
      gap: 'Bạn đã nhận diện đúng hai nhóm điều kiện khách quan. Hãy giải thích vai trò của từng nhóm khi viết bài tự luận.',
    },
    {
      label: 'Sự phát triển của bản thân giai cấp công nhân và vai trò của Đảng Cộng sản.',
      correct: false,
      gap: 'Hai ý bạn chọn thuộc nhóm nhân tố chủ quan. Hãy phân biệt chúng với địa vị kinh tế và địa vị chính trị – xã hội.',
    },
  ],
  initialReview: 'Luyện câu 4 · Nhân tố chủ quan',
  adjustedReview: '5 phút nhắc lại hai điều kiện khách quan ở câu 3 · 5 phút đối chiếu với nhân tố chủ quan ở câu 4',
} as const;

export type Answer = (typeof lesson.choices)[number];
