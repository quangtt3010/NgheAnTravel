import { useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError, createMessage } from '../../api/client';
import type { ContactPayload } from '../../types';

interface ContactFormProps {
  onBackendError: () => void;
}

const EMPTY: ContactPayload = { name: '', email: '', message: '' };

export default function ContactForm({ onBackendError }: ContactFormProps) {
  const [form, setForm] = useState<ContactPayload>(EMPTY);
  const [result, setResult] = useState('');
  const [sending, setSending] = useState(false);

  const update = <K extends keyof ContactPayload>(key: K, value: ContactPayload[K]): void => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setSending(true);
    setResult('Đang gửi…');
    try {
      const res = await createMessage(form);
      setResult(res.message);
      setForm(EMPTY);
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
    <form id="contactForm" className="ticket secondary" onSubmit={handleSubmit}>
      <div className="ticket-head">
        <span>Hỏi thêm một câu</span>
        <span>Trả lời qua email</span>
      </div>
      <label>
        Họ tên *
        <input
          name="name"
          required
          minLength={2}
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
          autoComplete="email"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
        />
      </label>
      <label className="wide">
        Nội dung *
        <textarea
          name="message"
          rows={3}
          required
          minLength={5}
          placeholder="Tôi muốn hỏi thêm về Pù Mát…"
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
        />
      </label>
      <button className="btn ghost" type="submit" disabled={sending}>
        Gửi tin nhắn
      </button>
      <p className="result" role="status">
        {result}
      </p>
    </form>
  );
}
