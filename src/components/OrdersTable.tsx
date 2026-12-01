import type { Order } from '../api/types';
import { fmtDate, money, STATUS_LABEL, todayISO } from '../lib/format';

interface Props {
  orders: Order[];
  showIssueDate?: boolean;
  onEdit: (o: Order) => void;
  onComplete: (o: Order) => void;
  onDelete: (o: Order) => void;
}

export default function OrdersTable({ orders, showIssueDate = true, onEdit, onComplete, onDelete }: Props) {
  if (!orders.length) return <div className="empty">Заказов нет</div>;
  const today = todayISO();

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Изделие</th>
            <th>Владелец</th>
            <th className="num">Стоимость</th>
            <th>Принят</th>
            <th>План. выдача</th>
            {showIssueDate && <th>Выдан</th>}
            <th>Статус</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const open = o.status === 'IN_PROGRESS';
            const late = open && o.plannedIssueDate < today;
            return (
              <tr key={o.id} className={late ? 'overdue' : ''}>
                <td>
                  {o.productName}
                  <small>{o.brand}</small>
                </td>
                <td>
                  {o.ownerFio}
                  <small>{o.ownerPhone}</small>
                </td>
                <td className="num">{money(o.repairCost)}</td>
                <td>{fmtDate(o.acceptanceDate)}</td>
                <td>{fmtDate(o.plannedIssueDate)}</td>
                {showIssueDate && <td>{fmtDate(o.issueDate)}</td>}
                <td>
                  <span className={`badge ${o.status}`}>{STATUS_LABEL[o.status]}</span>
                  {late && <span className="badge late">просрочен</span>}
                </td>
                <td>
                  <div className="actions">
                    {open && (
                      <>
                        <button className="btn sm" onClick={() => onComplete(o)}>
                          Завершить
                        </button>
                        <button className="btn ghost sm" onClick={() => onEdit(o)}>
                          Изменить
                        </button>
                      </>
                    )}
                    <button className="btn ghost sm" onClick={() => onDelete(o)}>
                      Удалить
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
