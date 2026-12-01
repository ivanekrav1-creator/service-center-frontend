import { useState, type FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { createUser, deleteUser, getUsers, updateUser } from '../api/users';
import type { Role, User, UserUpdate } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { useConfirm } from '../components/Confirm';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';
import { useQuery } from '../hooks/useQuery';
import { ROLE_LABEL } from '../lib/format';

export default function UsersPage() {
  const { user: me, logout } = useAuth();
  const confirm = useConfirm();
  const toast = useToast();
  const { data, error, loading, reload } = useQuery(getUsers, []);
  const [dialog, setDialog] = useState<{ user: User | null } | null>(null);

  async function remove(u: User) {
    const self = u.id === me?.id;
    const ok = await confirm(
      self
        ? 'Вы удаляете собственную учётную запись — после этого вы потеряете доступ. Продолжить?'
        : `Удалить пользователя «${u.username}»?`,
      'Удалить',
    );
    if (!ok) return;
    try {
      await deleteUser(u.id);
      toast('Пользователь удалён');
      if (self) logout();
      else reload();
    } catch (e) {
      toast(errorMessage(e));
    }
  }

  return (
    <div className="card">
      <div className="toolbar">
        <span className="spacer" />
        <button className="btn" onClick={() => setDialog({ user: null })}>
          + Новый пользователь
        </button>
      </div>

      {error && <div className="err">{error}</div>}
      {loading && !data ? (
        <div className="empty">Загрузка…</div>
      ) : (
        data && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Логин</th>
                  <th>Роль</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.username}
                      {u.id === me?.id && <small className="inline"> (вы)</small>}
                    </td>
                    <td>
                      <span className={`badge ${u.role}`}>{ROLE_LABEL[u.role]}</span>
                    </td>
                    <td>
                      <div className="actions">
                        <button className="btn ghost sm" onClick={() => setDialog({ user: u })}>
                          Изменить
                        </button>
                        <button className="btn ghost sm" onClick={() => remove(u)}>
                          Удалить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      <Modal open={!!dialog} title={dialog?.user ? 'Изменить пользователя' : 'Новый пользователь'} onClose={() => setDialog(null)}>
        <UserForm
          user={dialog?.user ?? null}
          onClose={() => setDialog(null)}
          onSaved={(selfCredentialsChanged) => {
            if (selfCredentialsChanged) {
              toast('Свои данные изменены — войдите заново');
              logout();
            } else reload();
          }}
        />
      </Modal>
    </div>
  );
}

function UserForm({ user, onClose, onSaved }: { user: User | null; onClose: () => void; onSaved: (selfCredentialsChanged: boolean) => void }) {
  const { user: me } = useAuth();
  const toast = useToast();
  const [username, setUsername] = useState(user?.username ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(user?.role ?? 'OPERATOR');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body: UserUpdate = { username: username.trim(), role };
      if (password) body.password = password;
      if (user) await updateUser(user.id, body);
      else await createUser({ username: body.username!, password, role });
      toast(user ? 'Пользователь обновлён' : 'Пользователь создан');
      onClose();
      // Basic-данные в браузере устареют, если админ поменял свой логин или пароль
      onSaved(!!user && user.id === me?.id && (body.username !== me.username || !!body.password));
    } catch (x) {
      setError(errorMessage(x));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Логин
        <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={50} autoComplete="off" autoFocus />
      </label>
      <label>
        {user ? 'Новый пароль (необязательно)' : 'Пароль'}
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required={!user} minLength={8} maxLength={100} autoComplete="new-password" />
      </label>
      <label>
        Роль
        <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="OPERATOR">{ROLE_LABEL.OPERATOR}</option>
          <option value="ADMIN">{ROLE_LABEL.ADMIN}</option>
        </select>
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
