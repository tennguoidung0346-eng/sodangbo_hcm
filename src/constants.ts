import { SchoolProgress } from './types';

export const MOCK_SCHOOLS: SchoolProgress[] = [
  {
    id: '79790001',
    name: 'Trường THPT Chuyên Trần Đại Nghĩa',
    earlyYearStatus: 'HOÀN THÀNH',
    lateYearStatus: 'CHỜ ĐÓNG DẤU',
  },
  {
    id: '79790002',
    name: 'Trường Tiểu học Nguyễn Bỉnh Khiêm',
    earlyYearStatus: 'CHỜ CẤP MÃ',
    lateYearStatus: 'CHƯA BẮT ĐẦU',
  },
  {
    id: '79790003',
    name: 'Trường THCS Lê Quý Đôn',
    earlyYearStatus: 'HOÀN THÀNH',
    lateYearStatus: 'HOÀN THÀNH',
  },
  {
    id: '79790004',
    name: 'Trường Mầm non 1',
    earlyYearStatus: 'CHỜ ĐÓNG DẤU',
    lateYearStatus: 'CHƯA BẮT ĐẦU',
  },
  {
    id: '79790005',
    name: 'Trường THPT Lê Hồng Phong',
    earlyYearStatus: 'HOÀN THÀNH',
    lateYearStatus: 'CHỜ KÝ DUYỆT',
  },
  // Add more mock data to simulate 3000 schools if needed, but 5 is enough for the UI demo
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `7979${(i + 6).toString().padStart(4, '0')}`,
    name: `Trường Học Mẫu ${i + 6}`,
    earlyYearStatus: (['HOÀN THÀNH', 'CHỜ ĐÓNG DẤU', 'CHỜ CẤP MÃ', 'CHƯA BẮT ĐẦU'] as const)[i % 4],
    lateYearStatus: (['CHƯA BẮT ĐẦU', 'CHỜ KÝ DUYỆT', 'HOÀN THÀNH'] as const)[i % 3],
  })),
];

export const MOCK_TEACHER_SCHOOLS: SchoolProgress[] = MOCK_SCHOOLS.map(school => ({
  ...school,
  // Randomize status for teacher register to show difference
  earlyYearStatus: (['HOÀN THÀNH', 'CHỜ ĐÓNG DẤU', 'CHỜ CẤP MÃ', 'CHƯA BẮT ĐẦU'] as const)[(school.id.length + 2) % 4],
  lateYearStatus: (['CHƯA BẮT ĐẦU', 'CHỜ KÝ DUYỆT', 'HOÀN THÀNH'] as const)[(school.id.length + 1) % 3],
}));
