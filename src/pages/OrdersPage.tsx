import { useState } from 'react';
import { getOrders } from '../api/orders';
import type { Order, OrderFilters } from '../api/types';
import OrderFormModal from '../components/OrderFormModal';
import OrdersTable from '../components/OrdersTable';
import { useOrderActions } from '../hooks/useOrderActions';
import { useQuery } from '../hooks/useQuery';

const EMPTY: OrderFilters = { status: '', from: '', to: '' };

export default function OrdersPage() {
  const [filters, setFilters] = useState<OrderFilters>(EMPTY);
  const [dialog, setDialog] = useState<{ order: Order | null } | null>(null);

  const { data, error, loading, reload } = useQuery(
    () => getOrders(filters),
    [filters.status, filters.from, filters.to],
  );
  const actions = useOrderActions(reload);

  return (
    <div className="card">
      <div className="toolbar">
        <label>
          Статус
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value as OrderFilters['status'] })}>
            <option value="">Все</option>
            <option value="IN_PROGRESS">В работе</option>
            <option value="COMPLETED">Завершён</option>
          </select>
        </label>
        <label>
          Принят с
          <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
        </label>
        <label>
          Принят по
          <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
        </label>
        <button className="btn ghost" onClick={() => setFilters(EMPTY)}>
          Сбросить
        </button>
        <span className="spacer" />
        <button className="btn" onClick={() => setDialog({ order: null })}>
          + Новый заказ
        </button>
      </div>

      {error && <div className="err">{error}</div>}
      {loading && !data ? (
        <div className="empty">Загрузка…</div>
      ) : (
        data && (
          <OrdersTable
            orders={data}
            onEdit={(o) => setDialog({ order: o })}
            onComplete={actions.complete}
            onDelete={actions.remove}
          />
        )
      )}

      <OrderFormModal open={!!dialog} order={dialog?.order ?? null} onClose={() => setDialog(null)} onSaved={reload} />
    </div>
  );
}
