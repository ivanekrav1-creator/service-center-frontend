import { useState } from 'react';
import { getUncompletedOrders } from '../api/orders';
import type { Order } from '../api/types';
import OrderFormModal from '../components/OrderFormModal';
import OrdersTable from '../components/OrdersTable';
import { useOrderActions } from '../hooks/useOrderActions';
import { useQuery } from '../hooks/useQuery';

export default function UncompletedPage() {
  const [editing, setEditing] = useState<Order | null>(null);
  const { data, error, loading, reload } = useQuery(getUncompletedOrders, []);
  const actions = useOrderActions(reload);

  return (
    <div className="card">
      <p className="hint">Сначала просроченные заказы, затем ожидающие выполнения</p>
      {error && <div className="err">{error}</div>}
      {loading && !data ? (
        <div className="empty">Загрузка…</div>
      ) : (
        data && (
          <OrdersTable orders={data} showIssueDate={false} onEdit={setEditing} onComplete={actions.complete} onDelete={actions.remove} />
        )
      )}
      <OrderFormModal open={!!editing} order={editing} onClose={() => setEditing(null)} onSaved={reload} />
    </div>
  );
}
