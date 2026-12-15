export interface DestinationImage {
  src: string;
  alt: string;
  credit: string;
}

/**
 * Ảnh minh hoạ theo từng điểm đến.
 * - Wikimedia Commons (giấy phép CC BY-SA / CC0): ảnh thật của địa danh tương ứng.
 * - Unsplash: ảnh biển minh hoạ chung, ghi rõ để không gây hiểu nhầm là ảnh chụp tại chỗ.
 */
export const DESTINATION_IMAGES: Record<string, DestinationImage> = {
  'cua-lo': {
    src: '/images/cua-lo-beach-day.jpg',
    alt: 'Bãi cát Cửa Lò ban ngày với thuyền thúng và đảo Lan Châu phía xa',
    credit: 'Ảnh: Wikimedia Commons (CC BY-SA) — bãi biển Cửa Lò ban ngày, xa xa là đảo Lan Châu.',
  },
  'lan-chau': {
    src: '/images/lan-chau.jpg',
    alt: 'Bờ biển và đảo nhỏ lúc bình minh (ảnh minh hoạ)',
    credit: 'Ảnh minh hoạ: Unsplash — chưa phải ảnh chụp tại đảo Lan Châu.',
  },
  'kim-lien': {
    src: '/images/kim-lien.jpg',
    alt: 'Khu di tích Kim Liên, Nam Đàn',
    credit: 'Ảnh: Wikimedia Commons (CC BY-SA) — khu di tích Kim Liên.',
  },
  'pu-mat': {
    src: '/images/pu-mat-river.jpg',
    alt: 'Khúc sông uốn quanh rừng xanh trong Vườn quốc gia Pù Mát',
    credit: 'Ảnh: Wikimedia Commons (CC0) — sông Giăng chảy qua Vườn quốc gia Pù Mát.',
  },
  'con-cuong': {
    src: '/images/con-cuong-boat.jpg',
    alt: 'Đi thuyền trên sông Giăng, hai bên là núi rừng Con Cuông',
    credit: 'Ảnh: Wikimedia Commons (CC0) — đi thuyền trên sông Giăng, Con Cuông.',
  },
  'quynh-luu': {
    src: '/images/quynh-luu.jpg',
    alt: 'Biển sóng vỗ bờ cát (ảnh minh hoạ)',
    credit: 'Ảnh minh hoạ: Unsplash — chưa phải ảnh chụp tại Quỳnh Lưu.',
  },
};

export const COVER_IMAGE: DestinationImage = {
  src: '/images/cua-lo-beach-day.jpg',
  alt: 'Bãi cát Cửa Lò ban ngày với thuyền thúng nằm trên cát và đảo Lan Châu phía xa',
  credit:
    'Ảnh bìa: bãi biển Cửa Lò ban ngày — thuyền thúng trên cát, xa xa là đảo Lan Châu (Wikimedia Commons, CC BY-SA). Ảnh từng điểm đến ghi nguồn ngay dưới ảnh.',
};
