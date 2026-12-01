import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import Modal from './Modal';

type ConfirmFn = (message: string, confirmLabel?: string) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn>(async () => false);

/** useConfirm() → await confirm('Удалить?') вместо window.confirm */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ message: string; label: string } | null>(null);
  const resolver = useRef<(ok: boolean) => void>();

  const confirm = useCallback<ConfirmFn>((message, label = 'Подтвердить') => {
    setState({ message, label });
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const finish = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = undefined;
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={!!state} title="Подтверждение" onClose={() => finish(false)}>
        <p style={{ margin: '0 0 16px' }}>{state?.message}</p>
        <div className="form-foot">
          <button className="btn ghost" onClick={() => finish(false)}>
            Отмена
          </button>
          <button className="btn danger" onClick={() => finish(true)}>
            {state?.label}
          </button>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
