# Сервисный центр — фронтенд

React 18 + TypeScript + Vite. Клиент для REST API бэкенда `back-for-service-center-orger-accounting`.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
```

Бэкенд должен работать на `http://localhost:8080`. В dev-режиме Vite проксирует `/api/*` на него,
поэтому **CORS настраивать не нужно**. Другой адрес бэкенда: скопируйте `.env.example` в `.env`
и задайте `BACKEND_URL`.

Вход: `admin` и пароль, соответствующий хешу в миграции `002-insert-admin.sql`.

## Продакшен-сборка

```bash
npm run build      # результат в dist/
```

Два варианта раздачи:
1. Тот же домен, что и API (nginx: `/` → `dist/`, `/api` → бэкенд) — `VITE_API_URL` не нужен.
2. Другой домен — задайте `VITE_API_URL=https://api.example.com` перед сборкой и добавьте на бэкенде CORS
   (`.cors(Customizer.withDefaults())` в `SecurityFilterChain` + бин `CorsConfigurationSource`).

## Структура

```
src/
  api/          client.ts (fetch + Basic-авторизация), types.ts (DTO из OpenAPI), orders.ts, users.ts
  auth/         AuthContext — логин, выход, восстановление сессии (sessionStorage)
  components/   Layout, Modal, Confirm, Toast, OrdersTable, OrderFormModal
  hooks/        useQuery (загрузка данных), useOrderActions (завершить/удалить заказ)
  pages/        Login, Orders, Uncompleted, Income, Users (только ADMIN)
  lib/format.ts даты, деньги, подписи ролей и статусов
```

## Заметки

- Авторизация — HTTP Basic: заголовок хранится в `sessionStorage` и пропадает при закрытии вкладки.
  Для продакшена безопаснее перейти на сессии/JWT и HTTPS.
- Если админ меняет свой логин или пароль, приложение просит войти заново (старые Basic-данные уже недействительны).
