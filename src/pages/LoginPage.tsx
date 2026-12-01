import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (x) {
      setError(errorMessage(x));
      setLoading(false);
    }
  }

  return (
    <div className="login">
      <div className="card">
        <h1>Сервисный центр</h1>
        <p>Войдите, чтобы работать с заказами</p>
        <form className="form" onSubmit={submit}>
          <label>
            Логин
            <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" autoFocus />
          </label>
          <label>
            Пароль
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          <div className="err">{error}</div>
          <button className="btn" type="submit" disabled={loading}>
            Войти
          </button>
        </form>
      </div>
    </div>
  );
}
