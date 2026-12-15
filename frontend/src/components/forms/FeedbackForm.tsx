import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError, createFeedback } from '../../api/client';
import type { Destination, FeedbackPayload, WouldReturn } from '../../types';
import { formatPrice } from '../../utils/format';

interface FeedbackFormProps {
  destinations: Destination[];
  selectedDestinationId: string;
  onSelectDestination: (id: string) => void;
  onBackendError: () => void;
}

const EMPTY: FeedbackPayload = {
  name: '',
  email: '',
  destinationId: '',
  rating: 5,
  travelDate: '',
  wouldReturn: 'yes',
  message: '',
};

const RATING_OPTIONS: ReadonlyArray<{ value: number; label: string }> = [
  { value: 5, label: 'Rất đáng đi' },
  { value: 4, label: 'Đáng đi' },
  { value: 3, label: 'Bình thường' },
  { value: 2, label: 'Chưa đáng' },
  { value: 1, label: 'Không nên đi' },
];

const RETURN_OPTIONS: ReadonlyArray<{ value: WouldReturn; label: string }> = [
  { value: 'yes', label: 'Chắc chắn quay lại' },
  { value: 'maybe', label: 'Có thể, nếu tiện đường' },
  { value: 'no', label: 'Không quay lại nữa' },
];

export default function FeedbackForm({
  destinations,
  selectedDestinationId,
  onSelectDestination,
  onBackendError,
}: FeedbackFormProps) {
  const [form, setForm] = useState<FeedbackPayload>(EMPTY);
  const [result, setResult] = useState('');
  const [resultOk, setResultOk] = useState<boolean | null>(null);
  const [sending, setSending] = useState(false);

  // Khi bấm "Góp ý về điểm này" ở danh sách bên trên: điền sẵn điểm đến tương ứng.
  useEffect(() => {
    if (selectedDestinationId) {
      setForm((prev) =>
        prev.destinationId === selectedDestinationId ? prev : { ...prev, destinationId: selectedDestinationId },
      );
    }
  }, [selectedDestinationId]);

  const selectedDestination = useMemo(
    () => destinations.find((d) => d.id === form.destinationId),
    [destinations, form.destinationId],
  );

  const update = <K extends keyof FeedbackPayload>(key: K, value: FeedbackPayload[K]): void => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setResult('');
    setResultOk(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setSending(true);
    setResultOk(null);
    setResult('Đang gửi góp ý…');
    try {
      const res = await createFeedback(form);
      setResultOk(true);
      setResult(`${res.message} Mã góp ý: ${res.contact.id}`);
      setForm({ ...EMPTY, rating: 5, wouldReturn: 'yes' });
      onSelectDestination('');
    } catch (err) {
      setResultOk(false);
      if (err instanceof ApiError) {
        if (err.status === 0) onBackendError();
        setResult(err.errors.join(' • '));
      } else {
        setResult('Gửi góp ý thất bại. Vui lòng thử lại.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <form id="feedbackForm" className="ticket feedback-form" onSubmit={handleSubmit}>
      <div className="ticket-head feedback-head">
        <span className="feedback-head-title">✎ Góp ý về điểm đến</span>
        <span className="feedback-head-sub">Sổ tay hướng dẫn — không bán tour</span>
      </div>

      <div className="feedback-body">
        <p className="feedback-intro">
          Bạn đã đi rồi? Hãy chia sẻ trải nghiệm thật — đường đi, cảnh quan, giá cả, dịch vụ — để người đi sau có thêm
          thông tin đáng tin. NgheAnTravel chỉ tổng hợp và biên tập lại, không đứng ra đặt chỗ hay thu tiền hộ.
        </p>

        <div className="feedback-grid">
          <label className="feedback-field">
            <span>
              Họ tên <em>*</em>
            </span>
            <input
              name="name"
              required
              minLength={2}
              placeholder="Nguyễn Văn A"
              autoComplete="name"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </label>
          <label className="feedback-field">
            <span>
              Email <em>*</em>
            </span>
            <input
              name="email"
              type="email"
              required
              placeholder="ban@gmail.com"
              autoComplete="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
            />
          </label>
        </div>

        <label className="feedback-field">
          <span>
            Điểm đến bạn muốn góp ý <em>*</em>
          </span>
          <select
            id="destination"
            name="destinationId"
            required
            value={form.destinationId}
            onChange={(e) => {
              update('destinationId', e.target.value);
              onSelectDestination(e.target.value);
            }}
          >
            <option value="" disabled>
              Chọn điểm đến…
            </option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({formatPrice(d.priceFrom)}
                {d.priceFrom ? ', giá tham khảo ước lượng' : ', không thu vé vào cửa theo biên tập'})
              </option>
            ))}
          </select>
        </label>

        {selectedDestination && (
          <p className="booking-estimate feedback-ref" role="status">
            <strong>{selectedDestination.name}</strong> · {selectedDestination.region} · {selectedDestination.category} ·
            ở lại {selectedDestination.duration}
            {selectedDestination.routeFromVinh
              ? ` · cách TP. Vinh ~${selectedDestination.routeFromVinh.km} km (${selectedDestination.routeBasis || 'OSRM/OpenStreetMap'})`
              : ''}
            {' '}· giá tham khảo {formatPrice(selectedDestination.priceFrom)}.
          </p>
        )}

        <fieldset className="feedback-field feedback-rating-field">
          <legend>
            Trải nghiệm của bạn mấy sao? <em>*</em>
          </legend>
          <div className="feedback-stars" role="radiogroup" aria-label="Chấm điểm trải nghiệm từ 1 đến 5 sao">
            {RATING_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={form.rating === opt.value}
                aria-label={`${opt.value} sao — ${opt.label}`}
                className={`feedback-star${form.rating === opt.value ? ' is-active' : ''}${opt.value <= form.rating ? ' is-filled' : ''}`}
                onClick={() => update('rating', opt.value)}
              >
                <span className="feedback-star-icon" aria-hidden="true">
                  {'★'.repeat(opt.value)}
                  <span className="feedback-star-empty">{'☆'.repeat(5 - opt.value)}</span>
                </span>
                <span className="feedback-star-label">{opt.label}</span>
              </button>
            ))}
          </div>
          <p className="feedback-rating-hint" aria-live="polite">
            Bạn đã chọn <strong>{form.rating} sao</strong> —{' '}
            {RATING_OPTIONS.find((o) => o.value === form.rating)?.label.toLowerCase()}.
          </p>
        </fieldset>

        <div className="feedback-grid">
          <label className="feedback-field">
            <span>
              Đi vào tháng nào? <small>(không bắt buộc)</small>
            </span>
            <input
              name="travelDate"
              type="month"
              value={form.travelDate}
              onChange={(e) => update('travelDate', e.target.value)}
            />
          </label>
          <label className="feedback-field">
            <span>
              Muốn quay lại không? <em>*</em>
            </span>
            <select
              value={form.wouldReturn}
              onChange={(e) => update('wouldReturn', e.target.value as WouldReturn)}
              required
            >
              {RETURN_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="feedback-field">
          <span>
            Góp ý của bạn <em>*</em>
          </span>
          <textarea
            name="message"
            rows={4}
            required
            minLength={10}
            placeholder="Ví dụ: Đường vào còn xấu đoạn nào, giá thuyền/bãi xe bao nhiêu, mùa nào đẹp nhất, có điều gì nên tránh…"
            value={form.message}
            onChange={(e) => update('message', e.target.value)}
          />
          <small className="feedback-charcount">{form.message.trim().length}/10 ký tự tối thiểu</small>
        </label>

        <div className="feedback-actions">
          <button className="btn feedback-submit" type="submit" disabled={sending}>
            {sending ? 'Đang gửi…' : '✉ Gửi góp ý'}
          </button>
          {result && (
            <p className={`feedback-result${resultOk === true ? ' is-ok' : resultOk === false ? ' is-error' : ''}`} role="status">
              {result}
            </p>
          )}
        </div>

        <p className="booking-contact-note">
          Góp ý được lưu để biên tập đối chiếu và bổ sung vào sổ tay. Nếu bạn cần người tổ chức tour tại chỗ, hãy liên hệ
          trực tiếp đơn vị/ban quản lý của điểm đến — trang này không làm trung gian đặt chỗ.
        </p>
      </div>
    </form>
  );
}
