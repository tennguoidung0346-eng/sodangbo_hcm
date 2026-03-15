export type Status = 'HOÀN THÀNH' | 'CHỜ ĐÓNG DẤU' | 'CHỜ CẤP MÃ' | 'CHƯA BẮT ĐẦU' | 'CHỜ KÝ DUYỆT';

export interface SchoolProgress {
  id: string;
  name: string;
  earlyYearStatus: Status;
  lateYearStatus: Status;
}
