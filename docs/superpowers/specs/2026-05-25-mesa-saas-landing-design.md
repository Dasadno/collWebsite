# Mesa — SaaS-лендинг для бронирования столов (дизайн-документ)

**Дата:** 2026-05-25
**Статус:** утверждён

## Обзор

Лендинг вымышленного SaaS-продукта **Mesa** — платформы для ресторанов и кафе,
управляющей бронированием столов, рассадкой и списком ожидания.
Слоган: «Никогда не теряйте гостя».

Сайт состоит из трёх страниц:
1. Главная (`/`) — SaaS-лендинг с формой «оставить заявку» (запрос демо).
2. Вход (`/login`).
3. Регистрация (`/register`).

Дополнительно: переключатель тем (светлая/тёмная).

## Стек

- **Backend:** Go + Gin, SQLite (`modernc.org/sqlite`, чистый Go без cgo),
  JWT (`golang-jwt/jwt/v5`), пароли через `bcrypt`.
- **Frontend:** React + Vite, react-router-dom, framer-motion, lucide-react.
- **Инфраструктура:** Docker, docker-compose, Caddy как reverse-proxy + раздача статики.

## Архитектура

Три контейнера в docker-compose:

```
Browser ──/──────▶ Caddy ──(static)──▶ React build
        ──/api/*─▶ Caddy ──(proxy)───▶ Gin :8080 ──▶ SQLite (volume)
```

- **caddy** — раздаёт собранный React и проксирует `/api/*` на `backend:8080`.
  Один origin → CORS не нужен. Конфиг — короткий Caddyfile.
- **backend** — Gin, только JSON API. SQLite-файл на именованном volume.
- **Локальная разработка:** Vite dev-сервер с proxy `/api` на бэкенд
  (горячая перезагрузка); бэкенд — `go run` или docker-compose.

## Backend

### Структура
```
backend/
  main.go              # запуск, роутер, graceful shutdown
  internal/
    db/db.go           # открытие SQLite, миграции (CREATE TABLE IF NOT EXISTS)
    auth/handler.go    # register, login, me
    auth/jwt.go        # выпуск/проверка JWT
    auth/middleware.go # проверка Bearer-токена
    leads/handler.go   # создание заявки
    models/*.go
  go.mod
```

### Эндпоинты
| Метод | Путь                 | Описание                                  | Защита |
|-------|----------------------|-------------------------------------------|--------|
| POST  | `/api/auth/register` | `{email, password, name}` → JWT           | —      |
| POST  | `/api/auth/login`    | `{email, password}` → JWT                 | —      |
| GET   | `/api/auth/me`       | данные текущего пользователя              | JWT    |
| POST  | `/api/leads`         | `{name, email, restaurant, message}`      | —      |
| GET   | `/api/health`        | health-check                              | —      |

### Схема БД
- `users(id INTEGER PK, email TEXT UNIQUE, password_hash TEXT, name TEXT, created_at)`
- `leads(id INTEGER PK, name TEXT, email TEXT, restaurant TEXT, message TEXT, created_at)`

### Конфигурация (env)
- `JWT_SECRET` — секрет для подписи токенов.
- `DB_PATH` — путь к файлу SQLite.
- `PORT` — порт бэкенда (по умолчанию 8080).

### Обработка ошибок
- Единый формат: `{ "error": "..." }`.
- Валидация входных данных на всех эндпоинтах.
- `409` на дубликат email, `401` на неверный пароль/токен, `400` на невалидный ввод.

## Frontend

### Структура
```
frontend/
  src/
    main.jsx, App.jsx          # роутинг react-router-dom
    theme/ThemeProvider.jsx    # light/dark, CSS-переменные, localStorage
    api/client.js              # fetch-обёртка, токен в localStorage
    pages/Landing.jsx, Login.jsx, Register.jsx
    components/
      Header.jsx, Hero.jsx, Features.jsx, Metrics.jsx, Steps.jsx,
      Testimonials.jsx, Pricing.jsx, LeadForm.jsx, Footer.jsx,
      ThemeToggle.jsx, AuthCard.jsx, Field.jsx
  index.html, vite.config.js
```

### Темы
- CSS-переменные (`--bg`, `--fg`, `--accent`, …).
- Переключатель в шапке; выбор хранится в `localStorage`.
- При первом заходе — `prefers-color-scheme`.
- Плавный переход цветов при смене темы.

### Анимации (framer-motion)
- Появление секций по скроллу.
- Hover-микровзаимодействия на кнопках/карточках.
- Переходы между страницами.

### Дизайн
Применяются скиллы `/emil-design-eng` и `/impeccable`: выверенная типографика,
спейсинг, тени, состояния элементов, «дорогой» SaaS-вид без generic-AI-эстетики.

## Страницы

1. **`/` Главная** — hero с CTA, блок фич (бронирование, рассадка, лист ожидания,
   аналитика), метрики, «как работает», отзывы, тарифы, секция «оставить заявку»
   (`POST /api/leads`), футер. Переключатель тем в шапке.
2. **`/login` Вход** — email + пароль, обработка ошибок, ссылка на регистрацию.
3. **`/register` Регистрация** — имя + email + пароль, валидация, после успеха —
   сохранение токена и редирект на главную.

## Edge-cases (frontend)
- Состояния загрузки/ошибки в формах, дизейбл кнопок при отправке.
- Success-состояние формы заявки.
- Хранение и подстановка JWT в защищённые запросы.

## Тестирование
- **Backend:** Go-тесты на auth (register/login/me, дубликаты email, неверный
  пароль) и leads (валидация, запись в БД). Запуск `go test ./...`.
- **Frontend:** Vitest на ключевую логику (валидация форм, ThemeProvider).

## Вне области (YAGNI)
- Восстановление пароля, email-подтверждение, OAuth.
- Реальная панель администратора заявок (заявки только пишутся в БД).
- Платёжная интеграция в тарифах (только UI).
