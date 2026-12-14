import type { ReactNode } from 'react';
import type { ChecklistGroup } from './types';

export const NAV_LINKS: ReadonlyArray<{ href: string; label: string }> = [
  { href: '#diem-den', label: 'Điểm đến' },
  { href: '#lich-trinh', label: 'Lịch trình' },
  { href: '#am-thuc', label: 'Ăn uống' },
  { href: '#kinh-nghiem', label: 'Nhớ mang theo' },
  { href: '#ban-do', label: 'Bản đồ' },
  { href: '#booking', label: 'Đặt chỗ' },
];

export const CHECKLIST: ReadonlyArray<ChecklistGroup> = [
  {
    title: 'Đi lại',
    items: [
      'Tới Vinh bằng máy bay, tàu hay xe khách đều tiện; ga/sân bay về trung tâm khá gần.',
      'Thuê xe máy hoặc ô tô tự lái để đi Kim Liên, Cửa Lò, Con Cuông chủ động.',
      'Miền Tây đèo dốc, xa bản: đi ban ngày, mang giày bám đường.',
    ],
  },
  {
    title: 'Ngủ ở đâu',
    items: [
      'Vinh: làm “căn cứ” tiện nhất, nhiều khách sạn.' as ReactNode,
      'Cửa Lò: nghỉ biển, đặt trước vào tháng 6–8.' as ReactNode,
      'Con Cuông: homestay bản Thái mát và yên — ở lại một đêm đỡ mệt đường.' as ReactNode,
    ],
  },
  {
    title: 'Những lỗi hay mắc',
    items: [
      'Nhồi 6 điểm vào 1 ngày rồi chỉ kịp chụp ảnh trên xe.',
      'Tắm khi có cảnh báo biển động.',
      'Không hỏi giá trước ở quán ven biển đông khách.',
    ],
  },
];
