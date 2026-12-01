import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROLE_LABEL } from '../lib/format';

export default function Layout() {
  const { user, logout } = useAuth();
  const link = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '');

  return (
    <>
      <header>
        <h1>Сервисный центр</h1>
        <span className="who">
          {user?.username} · {user && ROLE_LABEL[user.role]}
        </span>
        <button className="btn ghost sm" onClick={logout}>
          Выйти
        </button>
      </header>
      <main>
        <nav>
          <NavLink to="/" end className={link}>
            Все заказы
          </NavLink>
          <NavLink to="/uncompleted" className={link}>
            Невыполненные
          </NavLink>
          <NavLink to="/income" className={link}>
            Доход
          </NavLink>
          {user?.role === 'ADMIN' && (
            <NavLink to="/users" className={link}>
              Пользователи
            </NavLink>
          )}
        </nav>
        <Outlet />
      </main>
    </>
  );
}
