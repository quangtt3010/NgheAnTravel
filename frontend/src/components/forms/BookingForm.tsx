import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError, createBooking } from '../../api/client';
import type { BookingPayload, Destination } from '../../types';
import { formatPrice, todayIso } from '../../utils/format';

interface BookingFormProps {
  destinations: Destination[];
  selectedDestinationId: string;
  onSelectDestination: (id: string) => void;
  onBackendError: () => void;
}

const EMPTY: BookingPayload = {
  name: '',
  email: '',
  phone: '',
  destinationId: '',
  date: '',
  guests: 2,
  note: '',
};

export default function BookingForm({
  destinations,
  selectedDestinationId,
  onSelectDestination,
  onBackendError,
}: BookingFormProps) {
  const [form, setForm] = useState<BookingPayload>(EMPTY);
  const [result, setResult] = useState('');
  const [reviewed, setReviewed] = useState(false);
  const [sending, setSending] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  // Khi bấm "Đặt điểm đến này" ở danh sách bên trên: điền sẵn + cuộn tới form.
  useEffect(() => {
    if (selectedDestinationId) {
      setForm((prev) => (prev.destinationId === selectedDestinationId ? prev : { ...prev, destinationId: selectedDestinationId }));
      setReviewed(false);
    }
  }, [selectedDestinationId]);

  const selectedName = useMemo(
    () => destinations.find((d) => d.id === form.destinationId)?.name ?? form.destinationId,
    [destinations, form.destinationId],
  );

  const reviewText = `${form.name} — ${form.email}${form.phone ? ` — ${form.phone}` : ''} · ${selectedName} · đi ngày ${form.date} · ${form.guests} khách${form.note ? ` · Ghi chú: ${form.note}` : ''}`;

  const update = <K extends keyof BookingPayload>(key: K, value: BookingPayload[K]): void => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setReviewed(false);
    setResult('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    // Gửi lần 1: chỉ hiện phần xem lại. Gửi lần 2: mới POST thật.
    if (!reviewed) {
      setReviewed(true);
      setResult('Kiểm tra lại thông tin bên trên. Nếu đúng, bấm nút gửi lần nữa.');
      return;
    }
    setSending(true);
    setResult('Đang gửi…');
    try {
      const res = await createBooking(form);
      setResult(`${res.message} Mã đặt: ${res.booking.id}`);
      setForm({ ...EMPTY, guests: 2 });
      setReviewed(false);
      onSelectDestination('');
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 0) onBackendError();
        setResult(err.errors.join(' • '));
      } else {
        setResult('Gửi thất bại. Vui lòng thử lại.');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <form id="bookingForm" className="ticket" onSubmit={handleSubmit}>
      <div className="ticket-head">
        <span>Phiếu đặt điểm đến</span>
        <span>NgheAnTravel — không thu tiền trước</span>
      </div>
      <label>
        Họ tên *
        <input
          ref={nameRef}
          name="name"
          required
          minLength={2}
          placeholder="Nguyễn Văn A"
          autoComplete="name"
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
        />
      </label>
      <label>
        Email *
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
      <label>
        Số điện thoại
        <input
          name="phone"
          placeholder="09xx…"
          autoComplete="tel"
          value={form.phone}
          onChange={(e) => update('phone', e.target.value)}
        />
      </label>
      <label>
        Điểm đến *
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
              {d.priceFrom ? ', ước lượng tối thiểu' : ''})
            </option>
          ))}
        </select>
      </label>
      <label>
        Ngày đi *
        <input
          id="date"
          name="date"
          type="date"
          required
          min={todayIso()}
          value={form.date}
          onChange={(e) => update('date', e.target.value)}
        />
      </label>
      <label>
        Số khách *
        <input
          name="guests"
          type="number"
          min={1}
          max={50}
          value={form.guests}
          onChange={(e) => update('guests', Number(e.target.value))}
        />
      </label>
      <label className="wide">
        Ghi chú
        <textarea
          name="note"
          rows={3}
          placeholder="Đi gia đình, cần xe đưa đón ở Vinh…"
          value={form.note}
          onChange={(e) => update('note', e.target.value)}
        />
      </label>
      {reviewed && (
        <div className="review-box">
          <p className="review-title">Xem lại trước khi gửi:</p>
          <p>{reviewText}</p>
        </div>
      )}
      <button className="btn" type="submit" disabled={sending}>
        {reviewed ? 'Xác nhận gửi phiếu đặt' : 'Xem lại & gửi phiếu đặt'}
      </button>
      <p className="result" role="status">
        {result}
      </p>
    </form>
  );
}
