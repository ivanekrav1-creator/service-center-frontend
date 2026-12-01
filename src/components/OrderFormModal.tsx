import { useState, type FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { createOrder, updateOrder } from '../api/orders';
import type { Order, OrderInput } from '../api/types';
import { todayISO } from '../lib/format';
import { useToast } from './Toast';
import Modal from './Modal';

interface Props {
  open: boolean;
  /** null — создание нового заказа */
  order: Order | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function OrderFormModal({ open, order, onClose, onSaved }: Props) {
  return (
    <Modal open={open} title={order ? 'Изменить заказ' : 'Новый заказ'} onClose={onClose}>
      <OrderForm order={order} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

function OrderForm({ order, onClose, onSaved }: Omit<Props, 'open'>) {
  const toast = useToast();
  const [form, setForm] = useState({
    productName: order?.productName ?? '',
    brand: order?.brand ?? '',
    ownerFio: order?.ownerFio ?? '',
    ownerPhone: order?.ownerPhone ?? '',
    repairCost: order ? String(order.repairCost) : '',
    plannedIssueDate: order?.plannedIssueDate ?? '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    const body: OrderInput = {
      productName: form.productName.trim(),
      brand: form.brand.trim(),
      ownerFio: form.ownerFio.trim(),
      ownerPhone: form.ownerPhone.trim(),
      repairCost: Number(form.repairCost),
      plannedIssueDate: form.plannedIssueDate,
    };
    try {
      if (order) await updateOrder(order.id, body);
      else await createOrder(body);
      toast(order ? 'Заказ обновлён' : 'Заказ создан');
      onSaved();
      onClose();
    } catch (x) {
      setError(errorMessage(x));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <div className="row">
        <label>
          Изделие
          <input value={form.productName} onChange={set('productName')} required minLength={2} maxLength={100} placeholder="Телевизор" autoFocus />
        </label>
        <label>
          Марка
          <input value={form.brand} onChange={set('brand')} required maxLength={100} placeholder="Samsung" />
        </label>
      </div>
      <label>
        ФИО владельца
        <input value={form.ownerFio} onChange={set('ownerFio')} required minLength={2} maxLength={255} />
      </label>
      <div className="row">
        <label>
          Телефон
          <input value={form.ownerPhone} onChange={set('ownerPhone')} required minLength={5} maxLength={30} placeholder="+375291234567" />
        </label>
        <label>
          Стоимость ремонта
          <input type="number" min={0} step="0.01" value={form.repairCost} onChange={set('repairCost')} required />
        </label>
      </div>
      <label>
        Плановая дата выдачи
        <input
          type="date"
          value={form.plannedIssueDate}
          onChange={set('plannedIssueDate')}
          min={order ? order.acceptanceDate : todayISO()}
          required
        />
      </label>
      <div className="err">{error}</div>
      <div className="form-foot">
        <button type="button" className="btn ghost" onClick={onClose}>
          Отмена
        </button>
        <button className="btn" type="submit" disabled={saving}>
          Сохранить
        </button>
      </div>
    </form>
  );
}
