import { useState, type FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { getIncome } from '../api/orders';
import type { Income } from '../api/types';
import { fmtDate, money, todayISO } from '../lib/format';

export default function IncomePage() {
  const today = todayISO();
  const [from, setFrom] = useState(today.slice(0, 8) + '01');
  const [to, setTo] = useState(today);
  const [result, setResult] = useState<Income | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      setResult(await getIncome(from, to));
    } catch (x) {
      setResult(null);
      setError(errorMessage(x));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <form className="toolbar" onSubmit={submit}>
        <label>
          С
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} required />
        </label>
        <label>
          По
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} required />
        </label>
        <button className="btn" type="submit" disabled={loading}>
          Рассчитать
        </button>
      </form>

      {error && <div className="err">{error}</div>}
      {result ? (
        <>
          <div>
            Доход за {fmtDate(result.from)} — {fmtDate(result.to)}
          </div>
          <div className="income">{money(result.total)}</div>
        </>
      ) : (
        !error && <p className="hint">Доход считается по завершённым заказам с датой выдачи в выбранном периоде</p>
      )}
    </div>
  );
}
