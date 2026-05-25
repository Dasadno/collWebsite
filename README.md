# Mesa — демо SaaS-лендинг (бронирование столов)

Лендинг с формой заявки, страницами входа/регистрации (JWT), переключением тем.

## Стек
Go + Gin + SQLite (бэкенд), React + Vite + framer-motion + lucide-react (фронт),
Caddy + Docker (инфраструктура).

## Запуск через Docker

```bash
cp .env.example .env   # при желании поменяйте JWT_SECRET
docker compose up --build
```

Сайт: http://localhost:8080

## Локальная разработка

Бэкенд:
```bash
cd backend
go run .            # API на :8080
```

Фронтенд (с горячей перезагрузкой, proxy /api на :8080):
```bash
cd frontend
npm install
npm run dev         # обычно :5173
```

## Тесты
```bash
cd backend && go test ./...
cd frontend && npm test
```

## Эндпоинты API
- `POST /api/auth/register` — `{email, password, name}` → `{token, user}`
- `POST /api/auth/login` — `{email, password}` → `{token, user}`
- `GET /api/auth/me` — `Authorization: Bearer <token>`
- `POST /api/leads` — `{name, email, restaurant, message}`
- `GET /api/health`
