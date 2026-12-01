import { errorMessage } from '../api/client';
import { completeOrder, deleteOrder } from '../api/orders';
import type { Order } from '../api/types';
import { useConfirm } from '../components/Confirm';
import { useToast } from '../components/Toast';

/** Завершение и удаление заказа с подтверждением; после успеха вызывает onDone (обычно reload списка) */
export function useOrderActions(onDone: () => void) {
  const confirm = useConfirm();
  const toast = useToast();

  async function run(action: () => Promise<unknown>, okMessage: string) {
    try {
      await action();
      toast(okMessage);
      onDone();
    } catch (e) {
      toast(errorMessage(e));
    }
  }

  return {
    async complete(o: Order) {
      const ok = await confirm(
        `Завершить заказ «${o.productName} ${o.brand}»? Дата выдачи будет проставлена автоматически.`,
        'Завершить',
      );
      if (ok) await run(() => completeOrder(o.id), 'Заказ завершён');
    },
    async remove(o: Order) {
      const ok = await confirm(`Удалить заказ «${o.productName} ${o.brand}»? Это действие нельзя отменить.`, 'Удалить');
      if (ok) await run(() => deleteOrder(o.id), 'Заказ удалён');
    },
  };
}
