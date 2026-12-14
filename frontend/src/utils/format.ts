/** Định dạng giá tiền kiểu Việt Nam; 0 = miễn phí vé vào cửa. */
export function formatPrice(value: number | undefined | null): string {
  if (!value) return 'Miễn phí';
  return `${value.toLocaleString('vi-VN')}đ`;
}

/** Ngày hôm nay theo ISO (YYYY-MM-DD) để đặt làm min cho ô ngày đi. */
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Chuyển phút lái xe thành dạng "1h47" thân thiện. */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} giờ` : `${h}h${String(m).padStart(2, '0')}`;
}

/** Định dạng thời gian từ ISO string cho bảng admin. */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('vi-VN');
}
