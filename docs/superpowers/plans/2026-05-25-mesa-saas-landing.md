# Mesa SaaS Landing — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Построить лендинг вымышленного HoReCa-SaaS «Mesa»: главная страница с формой заявки, страницы входа и регистрации с реальной JWT-авторизацией, переключение светлой/тёмной темы, поднятие через Docker + Caddy.

**Architecture:** Три контейнера в docker-compose. Caddy раздаёт собранный React и проксирует `/api/*` на Gin-бэкенд (один origin, без CORS). Gin отдаёт только JSON API и хранит пользователей и заявки в SQLite на volume.

**Tech Stack:** Go + Gin, `modernc.org/sqlite`, `golang-jwt/jwt/v5`, `bcrypt`; React + Vite, react-router-dom, framer-motion, lucide-react; Docker, docker-compose, Caddy.

---

## File Structure

```
backend/
  go.mod
  main.go                     # роутер, wiring, graceful shutdown
  internal/
    db/db.go                  # открытие SQLite + миграции
    models/models.go          # структуры User, Lead, DTO
    auth/jwt.go               # выпуск/проверка JWT
    auth/password.go          # bcrypt хеш/проверка
    auth/handler.go           # register, login, me
    auth/handler_test.go
    auth/middleware.go        # Bearer-токен
    leads/handler.go          # создание заявки
    leads/handler_test.go
  Dockerfile
frontend/
  package.json
  vite.config.js
  index.html
  src/
    main.jsx
    App.jsx
    styles.css                # CSS-переменные тем + база
    theme/ThemeProvider.jsx
    theme/ThemeProvider.test.jsx
    api/client.js
    pages/Landing.jsx
    pages/Login.jsx
    pages/Register.jsx
    components/Header.jsx
    components/ThemeToggle.jsx
    components/Hero.jsx
    components/Features.jsx
    components/Metrics.jsx
    components/Steps.jsx
    components/Testimonials.jsx
    components/Pricing.jsx
    components/LeadForm.jsx
    components/Footer.jsx
    components/AuthCard.jsx
    components/Field.jsx
    components/Reveal.jsx       # обёртка появления по скроллу
    lib/validation.js
    lib/validation.test.js
  Dockerfile
  Caddyfile
docker-compose.yml
.env.example
README.md
```

> **Примечание по дизайну:** базовый код компонентов в плане — рабочий каркас.
> Визуальную полировку (типографика, спейсинг, тени, состояния, анимации)
> исполнитель доводит скиллами `/emil-design-eng` и `/impeccable` поверх этого
> каркаса, не ломая разметку и data-flow.

---

## Task 1: Инициализация Go-модуля и зависимостей

**Files:**
- Create: `backend/go.mod`

- [ ] **Step 1: Создать модуль и добавить зависимости**

```bash
cd backend
go mod init mesa
go get github.com/gin-gonic/gin@latest
go get github.com/golang-jwt/jwt/v5@latest
go get golang.org/x/crypto/bcrypt
go get modernc.org/sqlite@latest
```

- [ ] **Step 2: Проверить, что модуль собирается**

Run: `cd backend && go build ./...`
Expected: успешно (пока нет .go файлов кроме go.mod — команда завершается без ошибок или с "no Go files", это нормально на этом шаге).

- [ ] **Step 3: Commit**

```bash
git add backend/go.mod backend/go.sum
git commit -m "chore(backend): инициализация Go-модуля mesa"
```

---

## Task 2: Слой БД (SQLite + миграции)

**Files:**
- Create: `backend/internal/db/db.go`

- [ ] **Step 1: Написать db.go**

```go
package db

import (
	"database/sql"

	_ "modernc.org/sqlite"
)

// Open открывает SQLite по пути path и применяет миграции.
func Open(path string) (*sql.DB, error) {
	conn, err := sql.Open("sqlite", path)
	if err != nil {
		return nil, err
	}
	if err := conn.Ping(); err != nil {
		return nil, err
	}
	if err := migrate(conn); err != nil {
		return nil, err
	}
	return conn, nil
}

func migrate(conn *sql.DB) error {
	stmts := []string{
		`CREATE TABLE IF NOT EXISTS users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			email TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			name TEXT NOT NULL,
			created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS leads (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL,
			email TEXT NOT NULL,
			restaurant TEXT NOT NULL,
			message TEXT NOT NULL,
			created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
	}
	for _, s := range stmts {
		if _, err := conn.Exec(s); err != nil {
			return err
		}
	}
	return nil
}
```

- [ ] **Step 2: Проверить компиляцию**

Run: `cd backend && go build ./internal/db/`
Expected: PASS (без ошибок).

- [ ] **Step 3: Commit**

```bash
git add backend/internal/db/db.go backend/go.sum
git commit -m "feat(backend): слой SQLite с миграциями users и leads"
```

---

## Task 3: Модели и DTO

**Files:**
- Create: `backend/internal/models/models.go`

- [ ] **Step 1: Написать models.go**

```go
package models

import "time"

type User struct {
	ID           int64     `json:"id"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"`
	Name         string    `json:"name"`
	CreatedAt    time.Time `json:"created_at"`
}

type Lead struct {
	ID         int64     `json:"id"`
	Name       string    `json:"name"`
	Email      string    `json:"email"`
	Restaurant string    `json:"restaurant"`
	Message    string    `json:"message"`
	CreatedAt  time.Time `json:"created_at"`
}

type RegisterRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Name     string `json:"name" binding:"required"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type LeadRequest struct {
	Name       string `json:"name" binding:"required"`
	Email      string `json:"email" binding:"required,email"`
	Restaurant string `json:"restaurant" binding:"required"`
	Message    string `json:"message"`
}

type AuthResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}
```

- [ ] **Step 2: Проверить компиляцию**

Run: `cd backend && go build ./internal/models/`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add backend/internal/models/models.go
git commit -m "feat(backend): модели User, Lead и DTO-структуры"
```

---

## Task 4: Хеширование паролей (bcrypt)

**Files:**
- Create: `backend/internal/auth/password.go`

- [ ] **Step 1: Написать password.go**

```go
package auth

import "golang.org/x/crypto/bcrypt"

func HashPassword(plain string) (string, error) {
	b, err := bcrypt.GenerateFromPassword([]byte(plain), bcrypt.DefaultCost)
	return string(b), err
}

func CheckPassword(hash, plain string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(plain)) == nil
}
```

- [ ] **Step 2: Проверить компиляцию**

Run: `cd backend && go build ./internal/auth/`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add backend/internal/auth/password.go
git commit -m "feat(backend): bcrypt хеширование паролей"
```

---

## Task 5: Выпуск и проверка JWT

**Files:**
- Create: `backend/internal/auth/jwt.go`

- [ ] **Step 1: Написать jwt.go**

```go
package auth

import (
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type JWTManager struct {
	secret []byte
}

func NewJWTManager(secret string) *JWTManager {
	return &JWTManager{secret: []byte(secret)}
}

// Generate выпускает токен на 7 дней с subject = userID.
func (m *JWTManager) Generate(userID int64) (string, error) {
	claims := jwt.RegisteredClaims{
		Subject:   itoa(userID),
		ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)),
		IssuedAt:  jwt.NewNumericDate(time.Now()),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(m.secret)
}

// Verify возвращает userID из валидного токена.
func (m *JWTManager) Verify(tokenStr string) (int64, error) {
	claims := &jwt.RegisteredClaims{}
	token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return m.secret, nil
	})
	if err != nil || !token.Valid {
		return 0, errors.New("invalid token")
	}
	return atoi(claims.Subject)
}

func itoa(v int64) string {
	return strconvFormatInt(v)
}

func atoi(s string) (int64, error) {
	return strconvParseInt(s)
}
```

> **Важно:** `itoa`/`atoi`-обёртки выше — заглушки для наглядности. Заменить
> их на прямые вызовы `strconv` (см. Step 2), чтобы не плодить лишних функций.

- [ ] **Step 2: Заменить заглушки на strconv**

Заменить хвост файла (`func itoa` ... `func atoi`) и убрать их, а в `Generate`/`Verify` использовать `strconv` напрямую. Итоговый файл:

```go
package auth

import (
	"errors"
	"strconv"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

type JWTManager struct {
	secret []byte
}

func NewJWTManager(secret string) *JWTManager {
	return &JWTManager{secret: []byte(secret)}
}

func (m *JWTManager) Generate(userID int64) (string, error) {
	claims := jwt.RegisteredClaims{
		Subject:   strconv.FormatInt(userID, 10),
		ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)),
		IssuedAt:  jwt.NewNumericDate(time.Now()),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(m.secret)
}

func (m *JWTManager) Verify(tokenStr string) (int64, error) {
	claims := &jwt.RegisteredClaims{}
	token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return m.secret, nil
	})
	if err != nil || !token.Valid {
		return 0, errors.New("invalid token")
	}
	return strconv.ParseInt(claims.Subject, 10, 64)
}
```

- [ ] **Step 3: Проверить компиляцию**

Run: `cd backend && go build ./internal/auth/`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add backend/internal/auth/jwt.go
git commit -m "feat(backend): выпуск и проверка JWT (HS256, 7 дней)"
```

---

## Task 6: Auth-хендлеры (register, login, me) — TDD

**Files:**
- Create: `backend/internal/auth/handler.go`
- Create: `backend/internal/auth/middleware.go`
- Test: `backend/internal/auth/handler_test.go`

- [ ] **Step 1: Написать handler.go и middleware.go**

`handler.go`:

```go
package auth

import (
	"database/sql"
	"net/http"

	"github.com/gin-gonic/gin"
	"mesa/internal/models"
)

type Handler struct {
	db  *sql.DB
	jwt *JWTManager
}

func NewHandler(db *sql.DB, jwt *JWTManager) *Handler {
	return &Handler{db: db, jwt: jwt}
}

func (h *Handler) Register(c *gin.Context) {
	var req models.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "невалидные данные"})
		return
	}
	hash, err := HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка сервера"})
		return
	}
	res, err := h.db.Exec(
		`INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)`,
		req.Email, hash, req.Name,
	)
	if err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "пользователь с таким email уже существует"})
		return
	}
	id, _ := res.LastInsertId()
	h.issueToken(c, id, req.Email, req.Name)
}

func (h *Handler) Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "невалидные данные"})
		return
	}
	var u models.User
	err := h.db.QueryRow(
		`SELECT id, email, password_hash, name FROM users WHERE email = ?`,
		req.Email,
	).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Name)
	if err != nil || !CheckPassword(u.PasswordHash, req.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "неверный email или пароль"})
		return
	}
	h.issueToken(c, u.ID, u.Email, u.Name)
}

func (h *Handler) Me(c *gin.Context) {
	id := c.GetInt64("userID")
	var u models.User
	err := h.db.QueryRow(
		`SELECT id, email, name, created_at FROM users WHERE id = ?`, id,
	).Scan(&u.ID, &u.Email, &u.Name, &u.CreatedAt)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "пользователь не найден"})
		return
	}
	c.JSON(http.StatusOK, u)
}

func (h *Handler) issueToken(c *gin.Context, id int64, email, name string) {
	token, err := h.jwt.Generate(id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка сервера"})
		return
	}
	c.JSON(http.StatusOK, models.AuthResponse{
		Token: token,
		User:  models.User{ID: id, Email: email, Name: name},
	})
}
```

`middleware.go`:

```go
package auth

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

func (h *Handler) RequireAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		parts := strings.SplitN(header, " ", 2)
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "нет токена"})
			return
		}
		id, err := h.jwt.Verify(parts[1])
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "невалидный токен"})
			return
		}
		c.Set("userID", id)
		c.Next()
	}
}
```

- [ ] **Step 2: Написать падающий тест handler_test.go**

```go
package auth

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"mesa/internal/db"
)

func setup(t *testing.T) (*gin.Engine, *Handler) {
	t.Helper()
	gin.SetMode(gin.TestMode)
	conn, err := db.Open(":memory:")
	if err != nil {
		t.Fatalf("db open: %v", err)
	}
	h := NewHandler(conn, NewJWTManager("test-secret"))
	r := gin.New()
	r.POST("/register", h.Register)
	r.POST("/login", h.Login)
	r.GET("/me", h.RequireAuth(), h.Me)
	return r, h
}

func doJSON(r *gin.Engine, method, path string, body any, token string) *httptest.ResponseRecorder {
	b, _ := json.Marshal(body)
	req := httptest.NewRequest(method, path, bytes.NewReader(b))
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func TestRegisterAndLogin(t *testing.T) {
	r, _ := setup(t)

	w := doJSON(r, "POST", "/register", gin.H{
		"email": "a@b.com", "password": "secret1", "name": "Анна",
	}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("register: ожидался 200, получен %d (%s)", w.Code, w.Body)
	}
	var reg map[string]any
	json.Unmarshal(w.Body.Bytes(), &reg)
	if reg["token"] == nil || reg["token"] == "" {
		t.Fatal("register: пустой токен")
	}

	// дубликат email -> 409
	w = doJSON(r, "POST", "/register", gin.H{
		"email": "a@b.com", "password": "secret1", "name": "Анна",
	}, "")
	if w.Code != http.StatusConflict {
		t.Fatalf("дубль email: ожидался 409, получен %d", w.Code)
	}

	// неверный пароль -> 401
	w = doJSON(r, "POST", "/login", gin.H{"email": "a@b.com", "password": "wrong"}, "")
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("неверный пароль: ожидался 401, получен %d", w.Code)
	}

	// верный логин -> 200 + токен
	w = doJSON(r, "POST", "/login", gin.H{"email": "a@b.com", "password": "secret1"}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("login: ожидался 200, получен %d", w.Code)
	}
	var login map[string]any
	json.Unmarshal(w.Body.Bytes(), &login)
	token := login["token"].(string)

	// me с токеном -> 200
	w = doJSON(r, "GET", "/me", nil, token)
	if w.Code != http.StatusOK {
		t.Fatalf("me: ожидался 200, получен %d", w.Code)
	}

	// me без токена -> 401
	w = doJSON(r, "GET", "/me", nil, "")
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("me без токена: ожидался 401, получен %d", w.Code)
	}
}
```

- [ ] **Step 3: Запустить тест — убедиться, что проходит**

Run: `cd backend && go test ./internal/auth/ -run TestRegisterAndLogin -v`
Expected: PASS (реализация из Step 1 уже корректна; тест подтверждает поведение).

- [ ] **Step 4: Commit**

```bash
git add backend/internal/auth/handler.go backend/internal/auth/middleware.go backend/internal/auth/handler_test.go
git commit -m "feat(backend): auth-хендлеры register/login/me + тесты"
```

---

## Task 7: Leads-хендлер — TDD

**Files:**
- Create: `backend/internal/leads/handler.go`
- Test: `backend/internal/leads/handler_test.go`

- [ ] **Step 1: Написать handler.go**

```go
package leads

import (
	"database/sql"
	"net/http"

	"github.com/gin-gonic/gin"
	"mesa/internal/models"
)

type Handler struct {
	db *sql.DB
}

func NewHandler(db *sql.DB) *Handler {
	return &Handler{db: db}
}

func (h *Handler) Create(c *gin.Context) {
	var req models.LeadRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "заполните обязательные поля"})
		return
	}
	res, err := h.db.Exec(
		`INSERT INTO leads (name, email, restaurant, message) VALUES (?, ?, ?, ?)`,
		req.Name, req.Email, req.Restaurant, req.Message,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "не удалось сохранить заявку"})
		return
	}
	id, _ := res.LastInsertId()
	c.JSON(http.StatusCreated, gin.H{"id": id, "status": "ok"})
}
```

- [ ] **Step 2: Написать падающий тест handler_test.go**

```go
package leads

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"mesa/internal/db"
)

func TestCreateLead(t *testing.T) {
	gin.SetMode(gin.TestMode)
	conn, err := db.Open(":memory:")
	if err != nil {
		t.Fatalf("db open: %v", err)
	}
	h := NewHandler(conn)
	r := gin.New()
	r.POST("/leads", h.Create)

	body, _ := json.Marshal(gin.H{
		"name": "Иван", "email": "i@v.com", "restaurant": "Прованс", "message": "хочу демо",
	})
	req := httptest.NewRequest("POST", "/leads", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("ожидался 201, получен %d (%s)", w.Code, w.Body)
	}

	// проверяем запись в БД
	var count int
	conn.QueryRow(`SELECT COUNT(*) FROM leads WHERE email = ?`, "i@v.com").Scan(&count)
	if count != 1 {
		t.Fatalf("ожидалась 1 запись, найдено %d", count)
	}

	// отсутствует обязательное поле -> 400
	bad, _ := json.Marshal(gin.H{"name": "Иван"})
	req = httptest.NewRequest("POST", "/leads", bytes.NewReader(bad))
	req.Header.Set("Content-Type", "application/json")
	w = httptest.NewRecorder()
	r.ServeHTTP(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("ожидался 400, получен %d", w.Code)
	}
}
```

- [ ] **Step 3: Запустить тест**

Run: `cd backend && go test ./internal/leads/ -run TestCreateLead -v`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add backend/internal/leads/handler.go backend/internal/leads/handler_test.go
git commit -m "feat(backend): leads-хендлер создания заявки + тесты"
```

---

## Task 8: main.go — wiring, роутер, graceful shutdown

**Files:**
- Create: `backend/main.go`

- [ ] **Step 1: Написать main.go**

```go
package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"mesa/internal/auth"
	"mesa/internal/db"
	"mesa/internal/leads"
)

func env(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func main() {
	dbPath := env("DB_PATH", "mesa.db")
	jwtSecret := env("JWT_SECRET", "dev-insecure-secret-change-me")
	port := env("PORT", "8080")

	conn, err := db.Open(dbPath)
	if err != nil {
		log.Fatalf("db: %v", err)
	}
	defer conn.Close()

	jwtMgr := auth.NewJWTManager(jwtSecret)
	authH := auth.NewHandler(conn, jwtMgr)
	leadsH := leads.NewHandler(conn)

	r := gin.Default()
	api := r.Group("/api")
	{
		api.GET("/health", func(c *gin.Context) { c.JSON(http.StatusOK, gin.H{"status": "ok"}) })
		api.POST("/auth/register", authH.Register)
		api.POST("/auth/login", authH.Login)
		api.GET("/auth/me", authH.RequireAuth(), authH.Me)
		api.POST("/leads", leadsH.Create)
	}

	srv := &http.Server{Addr: ":" + port, Handler: r}
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("listen: %v", err)
		}
	}()
	log.Printf("Mesa API слушает :%s", port)

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("shutdown: %v", err)
	}
	log.Println("сервер остановлен")
}
```

- [ ] **Step 2: Прогнать все бэкенд-тесты и сборку**

Run: `cd backend && go build ./... && go test ./...`
Expected: build PASS, все тесты PASS.

- [ ] **Step 3: Дымовой запуск вручную**

Run: `cd backend && DB_PATH=/tmp/mesa-smoke.db go run . &` затем
`sleep 2 && curl -s localhost:8080/api/health`
Expected: `{"status":"ok"}`. Остановить: `kill %1`.

- [ ] **Step 4: Commit**

```bash
git add backend/main.go
git commit -m "feat(backend): main с роутером, env-конфигом и graceful shutdown"
```

---

## Task 9: Frontend-скаффолд (Vite + зависимости + Vitest)

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.js`
- Create: `frontend/index.html`
- Create: `frontend/src/main.jsx`

- [ ] **Step 1: package.json**

```json
{
  "name": "mesa-frontend",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.0",
    "framer-motion": "^11.3.0",
    "lucide-react": "^0.427.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.0",
    "vitest": "^2.0.0",
    "jsdom": "^24.1.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.4.0"
  }
}
```

- [ ] **Step 2: vite.config.js (proxy на бэкенд для разработки)**

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8080",
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});
```

- [ ] **Step 3: index.html**

```html
<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mesa — бронирование столов для ресторанов</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: src/main.jsx**

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ThemeProvider } from "./theme/ThemeProvider.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
```

- [ ] **Step 5: Установить зависимости**

Run: `cd frontend && npm install`
Expected: установка без ошибок.

- [ ] **Step 6: Commit**

```bash
git add frontend/package.json frontend/package-lock.json frontend/vite.config.js frontend/index.html frontend/src/main.jsx
git commit -m "chore(frontend): скаффолд Vite + React, proxy на /api"
```

---

## Task 10: Темизация — CSS-переменные + ThemeProvider (с тестом)

**Files:**
- Create: `frontend/src/styles.css`
- Create: `frontend/src/theme/ThemeProvider.jsx`
- Test: `frontend/src/theme/ThemeProvider.test.jsx`

- [ ] **Step 1: styles.css (переменные тем + база)**

```css
:root {
  --bg: #ffffff;
  --bg-elev: #f6f7f9;
  --fg: #0d1117;
  --fg-muted: #5b6472;
  --border: #e4e7ec;
  --accent: #e0533d;        /* тёплый «тёплый ужин» акцент */
  --accent-fg: #ffffff;
  --radius: 14px;
  --maxw: 1120px;
  --font: "Inter", system-ui, -apple-system, sans-serif;
}
:root[data-theme="dark"] {
  --bg: #0d1117;
  --bg-elev: #161b22;
  --fg: #e6edf3;
  --fg-muted: #9aa4b2;
  --border: #242b35;
  --accent: #ff6a4d;
  --accent-fg: #1a0f0c;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font);
  transition: background 0.4s ease, color 0.4s ease;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; text-decoration: none; }
.container { max-width: var(--maxw); margin: 0 auto; padding: 0 24px; }
button { font-family: inherit; cursor: pointer; }
```

- [ ] **Step 2: ThemeProvider.jsx**

```jsx
import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

function initialTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme вне ThemeProvider");
  return ctx;
}
```

- [ ] **Step 3: Написать тест ThemeProvider.test.jsx**

```jsx
import { render, screen, act } from "@testing-library/react";
import { ThemeProvider, useTheme } from "./ThemeProvider.jsx";

function Probe() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>theme:{theme}</button>;
}

test("переключает тему и пишет в localStorage", () => {
  localStorage.clear();
  render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>
  );
  const btn = screen.getByRole("button");
  const before = btn.textContent;
  act(() => btn.click());
  expect(btn.textContent).not.toBe(before);
  expect(["light", "dark"]).toContain(localStorage.getItem("theme"));
  expect(document.documentElement.getAttribute("data-theme")).toBe(
    localStorage.getItem("theme")
  );
});
```

- [ ] **Step 4: Запустить тест**

Run: `cd frontend && npx vitest run src/theme/ThemeProvider.test.jsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/styles.css frontend/src/theme/
git commit -m "feat(frontend): темизация через CSS-переменные + ThemeProvider"
```

---

## Task 11: API-клиент + валидация форм (с тестом)

**Files:**
- Create: `frontend/src/api/client.js`
- Create: `frontend/src/lib/validation.js`
- Test: `frontend/src/lib/validation.test.js`

- [ ] **Step 1: api/client.js**

```js
const TOKEN_KEY = "mesa_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t) {
  localStorage.setItem(TOKEN_KEY, t);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const t = getToken();
    if (t) headers["Authorization"] = `Bearer ${t}`;
  }
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Ошибка запроса");
  }
  return data;
}

export const api = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: () => request("/auth/me", { auth: true }),
  createLead: (payload) => request("/leads", { method: "POST", body: payload }),
};
```

- [ ] **Step 2: lib/validation.js**

```js
export function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

// Возвращает объект ошибок по полям; пустой объект = валидно.
export function validateRegister({ name, email, password }) {
  const errors = {};
  if (!name || !name.trim()) errors.name = "Укажите имя";
  if (!isEmail(email)) errors.email = "Некорректный email";
  if (!password || password.length < 6) errors.password = "Минимум 6 символов";
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!isEmail(email)) errors.email = "Некорректный email";
  if (!password) errors.password = "Введите пароль";
  return errors;
}

export function validateLead({ name, email, restaurant }) {
  const errors = {};
  if (!name || !name.trim()) errors.name = "Укажите имя";
  if (!isEmail(email)) errors.email = "Некорректный email";
  if (!restaurant || !restaurant.trim()) errors.restaurant = "Укажите заведение";
  return errors;
}
```

- [ ] **Step 3: Написать тест validation.test.js**

```js
import { isEmail, validateRegister, validateLead } from "./validation.js";

test("isEmail", () => {
  expect(isEmail("a@b.com")).toBe(true);
  expect(isEmail("bad")).toBe(false);
});

test("validateRegister ловит короткий пароль и плохой email", () => {
  const e = validateRegister({ name: "", email: "bad", password: "123" });
  expect(e.name).toBeTruthy();
  expect(e.email).toBeTruthy();
  expect(e.password).toBeTruthy();
});

test("validateRegister пропускает валидные данные", () => {
  const e = validateRegister({ name: "Анна", email: "a@b.com", password: "secret1" });
  expect(Object.keys(e)).toHaveLength(0);
});

test("validateLead требует заведение", () => {
  const e = validateLead({ name: "Иван", email: "i@v.com", restaurant: "" });
  expect(e.restaurant).toBeTruthy();
});
```

- [ ] **Step 4: Запустить тест**

Run: `cd frontend && npx vitest run src/lib/validation.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/api/ frontend/src/lib/
git commit -m "feat(frontend): API-клиент + валидация форм с тестами"
```

---

## Task 12: Общие UI-компоненты (Header, ThemeToggle, Reveal, Field, AuthCard, Footer)

**Files:**
- Create: `frontend/src/components/ThemeToggle.jsx`
- Create: `frontend/src/components/Header.jsx`
- Create: `frontend/src/components/Footer.jsx`
- Create: `frontend/src/components/Reveal.jsx`
- Create: `frontend/src/components/Field.jsx`
- Create: `frontend/src/components/AuthCard.jsx`

- [ ] **Step 1: ThemeToggle.jsx**

```jsx
import { Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../theme/ThemeProvider.jsx";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <motion.button
      onClick={toggle}
      whileTap={{ scale: 0.9 }}
      aria-label="Переключить тему"
      style={{
        display: "grid",
        placeItems: "center",
        width: 40,
        height: 40,
        borderRadius: 10,
        border: "1px solid var(--border)",
        background: "var(--bg-elev)",
        color: "var(--fg)",
      }}
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </motion.button>
  );
}
```

- [ ] **Step 2: Reveal.jsx (появление по скроллу)**

```jsx
import { motion } from "framer-motion";

export default function Reveal({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 3: Header.jsx**

```jsx
import { Link } from "react-router-dom";
import { UtensilsCrossed } from "lucide-react";
import ThemeToggle from "./ThemeToggle.jsx";

export default function Header() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(10px)",
        background: "color-mix(in srgb, var(--bg) 80%, transparent)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
        }}
      >
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700 }}>
          <UtensilsCrossed size={20} color="var(--accent)" /> Mesa
        </Link>
        <nav style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Link to="/login" style={{ color: "var(--fg-muted)" }}>Вход</Link>
          <Link
            to="/register"
            style={{
              background: "var(--accent)",
              color: "var(--accent-fg)",
              padding: "8px 16px",
              borderRadius: 10,
              fontWeight: 600,
            }}
          >
            Начать
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
```

- [ ] **Step 4: Footer.jsx**

```jsx
export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", marginTop: 80 }}>
      <div
        className="container"
        style={{
          padding: "32px 24px",
          color: "var(--fg-muted)",
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <span>© 2026 Mesa. Бронирование столов для ресторанов.</span>
        <span>Сделано как демо-лендинг.</span>
      </div>
    </footer>
  );
}
```

- [ ] **Step 5: Field.jsx (поле формы с ошибкой)**

```jsx
export default function Field({ label, error, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 16 }}>
      <span style={{ display: "block", marginBottom: 6, fontSize: 14, color: "var(--fg-muted)" }}>
        {label}
      </span>
      <input
        {...props}
        style={{
          width: "100%",
          padding: "11px 14px",
          borderRadius: 10,
          border: `1px solid ${error ? "var(--accent)" : "var(--border)"}`,
          background: "var(--bg)",
          color: "var(--fg)",
          fontSize: 15,
          outline: "none",
        }}
      />
      {error && (
        <span style={{ color: "var(--accent)", fontSize: 13, marginTop: 4, display: "block" }}>
          {error}
        </span>
      )}
    </label>
  );
}
```

- [ ] **Step 6: AuthCard.jsx (обёртка страниц входа/регистрации)**

```jsx
import { motion } from "framer-motion";

export default function AuthCard({ title, subtitle, children }) {
  return (
    <div style={{ minHeight: "calc(100vh - 64px)", display: "grid", placeItems: "center", padding: 24 }}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "var(--bg-elev)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius)",
          padding: 32,
        }}
      >
        <h1 style={{ margin: "0 0 6px", fontSize: 26 }}>{title}</h1>
        <p style={{ margin: "0 0 24px", color: "var(--fg-muted)" }}>{subtitle}</p>
        {children}
      </motion.div>
    </div>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add frontend/src/components/ThemeToggle.jsx frontend/src/components/Header.jsx frontend/src/components/Footer.jsx frontend/src/components/Reveal.jsx frontend/src/components/Field.jsx frontend/src/components/AuthCard.jsx
git commit -m "feat(frontend): общие UI-компоненты (header, footer, field, authcard, reveal, theme toggle)"
```

---

## Task 13: Секции лендинга (Hero, Features, Metrics, Steps, Testimonials, Pricing, LeadForm)

**Files:**
- Create: `frontend/src/components/Hero.jsx`
- Create: `frontend/src/components/Features.jsx`
- Create: `frontend/src/components/Metrics.jsx`
- Create: `frontend/src/components/Steps.jsx`
- Create: `frontend/src/components/Testimonials.jsx`
- Create: `frontend/src/components/Pricing.jsx`
- Create: `frontend/src/components/LeadForm.jsx`

- [ ] **Step 1: Hero.jsx**

```jsx
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="container" style={{ padding: "96px 24px 64px", textAlign: "center" }}>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ fontSize: "clamp(36px, 6vw, 64px)", lineHeight: 1.05, margin: 0, letterSpacing: "-0.02em" }}
      >
        Никогда не теряйте гостя
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        style={{ maxWidth: 620, margin: "20px auto 0", fontSize: 19, color: "var(--fg-muted)" }}
      >
        Mesa управляет бронированием столов, рассадкой и списком ожидания —
        в одном спокойном интерфейсе для вашего ресторана.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        style={{ marginTop: 32, display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}
      >
        <a
          href="#lead"
          style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "var(--accent)", color: "var(--accent-fg)",
            padding: "13px 24px", borderRadius: 12, fontWeight: 600,
          }}
        >
          Запросить демо <ArrowRight size={18} />
        </a>
      </motion.div>
    </section>
  );
}
```

- [ ] **Step 2: Features.jsx**

```jsx
import { CalendarCheck, Armchair, Clock, BarChart3 } from "lucide-react";
import Reveal from "./Reveal.jsx";

const items = [
  { icon: CalendarCheck, title: "Онлайн-бронь", text: "Гости бронируют стол за минуту, вы видите всё в одном календаре." },
  { icon: Armchair, title: "Умная рассадка", text: "План зала с перетаскиванием и подсказками по загрузке." },
  { icon: Clock, title: "Лист ожидания", text: "Автоматические уведомления, когда освобождается стол." },
  { icon: BarChart3, title: "Аналитика", text: "Заполняемость, отмены и пиковые часы — в наглядных графиках." },
];

export default function Features() {
  return (
    <section className="container" style={{ padding: "64px 24px" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 48px", letterSpacing: "-0.01em" }}>
          Всё для зала в одном месте
        </h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {items.map((it, i) => (
          <Reveal key={it.title} delay={i * 0.07}>
            <div style={{
              background: "var(--bg-elev)", border: "1px solid var(--border)",
              borderRadius: "var(--radius)", padding: 24, height: "100%",
            }}>
              <it.icon size={26} color="var(--accent)" />
              <h3 style={{ margin: "16px 0 8px", fontSize: 19 }}>{it.title}</h3>
              <p style={{ margin: 0, color: "var(--fg-muted)", lineHeight: 1.5 }}>{it.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Metrics.jsx**

```jsx
import Reveal from "./Reveal.jsx";

const stats = [
  { value: "+27%", label: "заполняемость зала" },
  { value: "−40%", label: "неявок благодаря напоминаниям" },
  { value: "2 300+", label: "ресторанов используют Mesa" },
  { value: "4.9/5", label: "средняя оценка владельцев" },
];

export default function Metrics() {
  return (
    <section style={{ background: "var(--bg-elev)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div className="container" style={{ padding: "56px 24px", display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", textAlign: "center" }}>
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.07}>
            <div>
              <div style={{ fontSize: 38, fontWeight: 700, color: "var(--accent)" }}>{s.value}</div>
              <div style={{ color: "var(--fg-muted)", marginTop: 6 }}>{s.label}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Steps.jsx**

```jsx
import Reveal from "./Reveal.jsx";

const steps = [
  { n: "01", title: "Подключите зал", text: "Загрузите план столов и часы работы за 10 минут." },
  { n: "02", title: "Принимайте брони", text: "Виджет на сайте и в соцсетях, синхронный с календарём." },
  { n: "03", title: "Управляйте вечером", text: "Рассадка, лист ожидания и напоминания — на одном экране." },
];

export default function Steps() {
  return (
    <section className="container" style={{ padding: "64px 24px" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 48px" }}>Как это работает</h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.08}>
            <div style={{ padding: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--accent)", letterSpacing: "0.1em" }}>{s.n}</div>
              <h3 style={{ margin: "12px 0 8px", fontSize: 20 }}>{s.title}</h3>
              <p style={{ margin: 0, color: "var(--fg-muted)", lineHeight: 1.5 }}>{s.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Testimonials.jsx**

```jsx
import Reveal from "./Reveal.jsx";

const quotes = [
  { text: "С Mesa мы перестали путаться в бронях по телефону. Вечер пятницы — без хаоса.", author: "Марина, «Прованс»" },
  { text: "Лист ожидания сам подтягивает гостей. Пустые столы почти исчезли.", author: "Давид, «Базилик»" },
  { text: "Аналитика показала, что мы недозагружены по средам. Запустили акцию — сработало.", author: "Олег, «Якорь»" },
];

export default function Testimonials() {
  return (
    <section style={{ background: "var(--bg-elev)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div className="container" style={{ padding: "64px 24px" }}>
        <Reveal>
          <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 48px" }}>Нам доверяют рестораны</h2>
        </Reveal>
        <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {quotes.map((q, i) => (
            <Reveal key={q.author} delay={i * 0.07}>
              <figure style={{ margin: 0, background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 24, height: "100%" }}>
                <blockquote style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>«{q.text}»</blockquote>
                <figcaption style={{ marginTop: 16, color: "var(--fg-muted)", fontWeight: 600 }}>{q.author}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Pricing.jsx**

```jsx
import { Check } from "lucide-react";
import Reveal from "./Reveal.jsx";

const plans = [
  { name: "Старт", price: "0 ₽", note: "до 30 броней/мес", features: ["Онлайн-виджет", "Календарь броней", "Email-напоминания"], highlight: false },
  { name: "Зал", price: "2 900 ₽", note: "в месяц", features: ["Безлимит броней", "Рассадка и план зала", "Лист ожидания", "Аналитика"], highlight: true },
  { name: "Сеть", price: "По запросу", note: "несколько точек", features: ["Всё из «Зал»", "Мульти-локации", "Роли сотрудников", "Приоритетная поддержка"], highlight: false },
];

export default function Pricing() {
  return (
    <section className="container" style={{ padding: "64px 24px" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 48px" }}>Простые тарифы</h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        {plans.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.07}>
            <div style={{
              border: `1px solid ${p.highlight ? "var(--accent)" : "var(--border)"}`,
              background: p.highlight ? "var(--bg-elev)" : "var(--bg)",
              borderRadius: "var(--radius)", padding: 28, height: "100%",
            }}>
              <h3 style={{ margin: "0 0 4px", fontSize: 20 }}>{p.name}</h3>
              <div style={{ fontSize: 34, fontWeight: 700 }}>{p.price}</div>
              <div style={{ color: "var(--fg-muted)", marginBottom: 20 }}>{p.note}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Check size={16} color="var(--accent)" /> {f}
                  </li>
                ))}
              </ul>
              <a href="#lead" style={{
                display: "block", textAlign: "center", marginTop: 24,
                background: p.highlight ? "var(--accent)" : "transparent",
                color: p.highlight ? "var(--accent-fg)" : "var(--fg)",
                border: p.highlight ? "none" : "1px solid var(--border)",
                padding: "11px 0", borderRadius: 10, fontWeight: 600,
              }}>
                Запросить демо
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 7: LeadForm.jsx (форма заявки → POST /api/leads)**

```jsx
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import Field from "./Field.jsx";
import Reveal from "./Reveal.jsx";
import { validateLead } from "../lib/validation.js";
import { api } from "../api/client.js";

export default function LeadForm() {
  const [form, setForm] = useState({ name: "", email: "", restaurant: "", message: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [serverError, setServerError] = useState("");

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const errs = validateLead(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus("sending");
    setServerError("");
    try {
      await api.createLead(form);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setServerError(err.message);
    }
  }

  return (
    <section id="lead" className="container" style={{ padding: "64px 24px 32px" }}>
      <Reveal>
        <div style={{
          maxWidth: 560, margin: "0 auto", background: "var(--bg-elev)",
          border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 32,
        }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 30, textAlign: "center" }}>Оставить заявку</h2>
          <p style={{ margin: "0 0 24px", color: "var(--fg-muted)", textAlign: "center" }}>
            Расскажем, как Mesa подойдёт вашему залу. Свяжемся в течение дня.
          </p>

          {status === "done" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ textAlign: "center", padding: "24px 0", color: "var(--fg)" }}
            >
              <CheckCircle2 size={40} color="var(--accent)" />
              <p style={{ marginTop: 12, fontSize: 18 }}>Заявка отправлена! Скоро свяжемся.</p>
            </motion.div>
          ) : (
            <form onSubmit={submit} noValidate>
              <Field label="Ваше имя" value={form.name} onChange={upd("name")} error={errors.name} />
              <Field label="Email" type="email" value={form.email} onChange={upd("email")} error={errors.email} />
              <Field label="Название заведения" value={form.restaurant} onChange={upd("restaurant")} error={errors.restaurant} />
              <Field label="Сообщение (необязательно)" value={form.message} onChange={upd("message")} />
              {serverError && (
                <p style={{ color: "var(--accent)", fontSize: 14 }}>{serverError}</p>
              )}
              <motion.button
                type="submit"
                disabled={status === "sending"}
                whileTap={{ scale: 0.98 }}
                style={{
                  width: "100%", marginTop: 8, background: "var(--accent)",
                  color: "var(--accent-fg)", border: "none", padding: "13px 0",
                  borderRadius: 10, fontWeight: 600, fontSize: 16,
                  opacity: status === "sending" ? 0.7 : 1,
                }}
              >
                {status === "sending" ? "Отправляем…" : "Отправить заявку"}
              </motion.button>
            </form>
          )}
        </div>
      </Reveal>
    </section>
  );
}
```

- [ ] **Step 8: Commit**

```bash
git add frontend/src/components/Hero.jsx frontend/src/components/Features.jsx frontend/src/components/Metrics.jsx frontend/src/components/Steps.jsx frontend/src/components/Testimonials.jsx frontend/src/components/Pricing.jsx frontend/src/components/LeadForm.jsx
git commit -m "feat(frontend): секции лендинга + форма заявки"
```

---

## Task 14: Страницы (Landing, Login, Register) + роутинг

**Files:**
- Create: `frontend/src/pages/Landing.jsx`
- Create: `frontend/src/pages/Login.jsx`
- Create: `frontend/src/pages/Register.jsx`
- Create: `frontend/src/App.jsx`

- [ ] **Step 1: pages/Landing.jsx**

```jsx
import Header from "../components/Header.jsx";
import Hero from "../components/Hero.jsx";
import Features from "../components/Features.jsx";
import Metrics from "../components/Metrics.jsx";
import Steps from "../components/Steps.jsx";
import Testimonials from "../components/Testimonials.jsx";
import Pricing from "../components/Pricing.jsx";
import LeadForm from "../components/LeadForm.jsx";
import Footer from "../components/Footer.jsx";

export default function Landing() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Features />
        <Metrics />
        <Steps />
        <Testimonials />
        <Pricing />
        <LeadForm />
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 2: pages/Login.jsx**

```jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import AuthCard from "../components/AuthCard.jsx";
import Field from "../components/Field.jsx";
import { validateLogin } from "../lib/validation.js";
import { api, setToken } from "../api/client.js";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const errs = validateLogin(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setServerError("");
    try {
      const res = await api.login(form);
      setToken(res.token);
      nav("/");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <AuthCard title="С возвращением" subtitle="Войдите в кабинет Mesa">
        <form onSubmit={submit} noValidate>
          <Field label="Email" type="email" value={form.email} onChange={upd("email")} error={errors.email} />
          <Field label="Пароль" type="password" value={form.password} onChange={upd("password")} error={errors.password} />
          {serverError && <p style={{ color: "var(--accent)", fontSize: 14 }}>{serverError}</p>}
          <button type="submit" disabled={loading} style={{
            width: "100%", marginTop: 8, background: "var(--accent)", color: "var(--accent-fg)",
            border: "none", padding: "13px 0", borderRadius: 10, fontWeight: 600, fontSize: 16,
            opacity: loading ? 0.7 : 1,
          }}>
            {loading ? "Входим…" : "Войти"}
          </button>
        </form>
        <p style={{ marginTop: 20, textAlign: "center", color: "var(--fg-muted)" }}>
          Нет аккаунта? <Link to="/register" style={{ color: "var(--accent)" }}>Зарегистрироваться</Link>
        </p>
      </AuthCard>
    </>
  );
}
```

- [ ] **Step 3: pages/Register.jsx**

```jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import AuthCard from "../components/AuthCard.jsx";
import Field from "../components/Field.jsx";
import { validateRegister } from "../lib/validation.js";
import { api, setToken } from "../api/client.js";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const errs = validateRegister(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setServerError("");
    try {
      const res = await api.register(form);
      setToken(res.token);
      nav("/");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <AuthCard title="Создать аккаунт" subtitle="Начните управлять бронями с Mesa">
        <form onSubmit={submit} noValidate>
          <Field label="Имя" value={form.name} onChange={upd("name")} error={errors.name} />
          <Field label="Email" type="email" value={form.email} onChange={upd("email")} error={errors.email} />
          <Field label="Пароль" type="password" value={form.password} onChange={upd("password")} error={errors.password} />
          {serverError && <p style={{ color: "var(--accent)", fontSize: 14 }}>{serverError}</p>}
          <button type="submit" disabled={loading} style={{
            width: "100%", marginTop: 8, background: "var(--accent)", color: "var(--accent-fg)",
            border: "none", padding: "13px 0", borderRadius: 10, fontWeight: 600, fontSize: 16,
            opacity: loading ? 0.7 : 1,
          }}>
            {loading ? "Создаём…" : "Зарегистрироваться"}
          </button>
        </form>
        <p style={{ marginTop: 20, textAlign: "center", color: "var(--fg-muted)" }}>
          Уже есть аккаунт? <Link to="/login" style={{ color: "var(--accent)" }}>Войти</Link>
        </p>
      </AuthCard>
    </>
  );
}
```

- [ ] **Step 4: App.jsx (роуты)**

```jsx
import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}
```

- [ ] **Step 5: Проверить сборку фронтенда**

Run: `cd frontend && npm run build`
Expected: build PASS, появляется `frontend/dist/`.

- [ ] **Step 6: Прогнать фронтенд-тесты**

Run: `cd frontend && npm test`
Expected: все тесты PASS.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/pages/ frontend/src/App.jsx
git commit -m "feat(frontend): страницы Landing/Login/Register + роутинг"
```

---

## Task 15: Dockerfile бэкенда

**Files:**
- Create: `backend/Dockerfile`

- [ ] **Step 1: backend/Dockerfile (multi-stage, pure-Go SQLite — без cgo)**

```dockerfile
FROM golang:1.23-alpine AS build
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /mesa-api .

FROM alpine:3.20
WORKDIR /app
RUN adduser -D -g '' app && mkdir -p /app/data && chown app /app/data
COPY --from=build /mesa-api /app/mesa-api
USER app
ENV DB_PATH=/app/data/mesa.db PORT=8080
EXPOSE 8080
CMD ["/app/mesa-api"]
```

- [ ] **Step 2: Проверить сборку образа**

Run: `docker build -t mesa-api ./backend`
Expected: образ собирается без ошибок.

- [ ] **Step 3: Commit**

```bash
git add backend/Dockerfile
git commit -m "build(backend): multi-stage Dockerfile (CGO_ENABLED=0)"
```

---

## Task 16: Dockerfile фронтенда + Caddyfile

**Files:**
- Create: `frontend/Dockerfile`
- Create: `frontend/Caddyfile`

- [ ] **Step 1: frontend/Caddyfile**

```
:80 {
	root * /srv
	encode gzip

	# API на бэкенд
	handle /api/* {
		reverse_proxy backend:8080
	}

	# SPA-фоллбэк: все прочие пути → index.html
	handle {
		try_files {path} /index.html
		file_server
	}
}
```

- [ ] **Step 2: frontend/Dockerfile (build React → отдаём Caddy)**

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM caddy:2-alpine
COPY --from=build /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
EXPOSE 80
```

- [ ] **Step 3: Проверить сборку образа**

Run: `docker build -t mesa-web ./frontend`
Expected: образ собирается без ошибок.

- [ ] **Step 4: Commit**

```bash
git add frontend/Dockerfile frontend/Caddyfile
git commit -m "build(frontend): Dockerfile с Caddy + SPA-фоллбэк и proxy /api"
```

---

## Task 17: docker-compose + env + README

**Files:**
- Create: `docker-compose.yml`
- Create: `.env.example`
- Create: `README.md`

- [ ] **Step 1: docker-compose.yml**

```yaml
services:
  backend:
    build: ./backend
    environment:
      JWT_SECRET: ${JWT_SECRET:-dev-insecure-secret-change-me}
      DB_PATH: /app/data/mesa.db
      PORT: "8080"
    volumes:
      - mesa-data:/app/data
    restart: unless-stopped

  web:
    build: ./frontend
    depends_on:
      - backend
    ports:
      - "8080:80"
    restart: unless-stopped

volumes:
  mesa-data:
```

- [ ] **Step 2: .env.example**

```
# Скопируйте в .env и поменяйте секрет в проде
JWT_SECRET=change-me-to-a-long-random-string
```

- [ ] **Step 3: README.md**

```markdown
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
```

- [ ] **Step 4: Поднять весь стек и проверить**

Run: `docker compose up --build -d` затем
`sleep 5 && curl -s localhost:8080/api/health && curl -sI localhost:8080/`
Expected: `{"status":"ok"}` от API; `200 OK` и `text/html` от корня (статика React).

- [ ] **Step 5: Проверить полный цикл заявки и регистрации через прокси**

Run:
```bash
curl -s -X POST localhost:8080/api/leads -H 'Content-Type: application/json' \
  -d '{"name":"Тест","email":"t@e.com","restaurant":"Кафе","message":"демо"}'
curl -s -X POST localhost:8080/api/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Анна","email":"a@b.com","password":"secret1"}'
```
Expected: первый → `{"id":...,"status":"ok"}` (201); второй → JSON с `token`.
Остановить: `docker compose down`.

- [ ] **Step 6: Commit**

```bash
git add docker-compose.yml .env.example README.md
git commit -m "build: docker-compose (web+backend), env-пример и README"
```

---

## Task 18: Финальная полировка дизайна (emil-design-eng + impeccable)

**Files:**
- Modify: компоненты в `frontend/src/components/` и `frontend/src/styles.css`

- [ ] **Step 1: Применить дизайн-скиллы**

Вызвать `/emil-design-eng` и `/impeccable` и пройтись по готовому каркасу:
типографическая шкала и шрифт, ритм спейсинга, тени/границы, состояния
hover/focus/active, фокус-кольца для доступности, согласованность акцентов
в обеих темах, плавность анимаций. **Не менять** разметку data-flow, имена
пропсов, эндпоинты и контракты API — только визуальный слой.

- [ ] **Step 2: Регрессия — сборка и тесты не сломаны**

Run: `cd frontend && npm run build && npm test`
Expected: build PASS, тесты PASS.

- [ ] **Step 3: Визуальная проверка обеих тем**

Запустить `npm run dev`, проверить главную, /login, /register в светлой и
тёмной теме; переключатель сохраняет выбор после перезагрузки.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/
git commit -m "style(frontend): полировка дизайна (типографика, состояния, темы)"
```

---

## Self-Review (выполнено при написании плана)

- **Покрытие спека:** 3 страницы (Task 14), форма заявки + БД (Task 7, 13), auth Login/Register реальный бэк JWT+bcrypt+SQLite (Task 2,4,5,6), 2 темы (Task 10), Docker+Caddy 3 контейнера (Task 15,16,17), тесты backend+frontend (Task 6,7,10,11), дизайн-скиллы (Task 18). Все требования спека покрыты.
- **Плейсхолдеры:** заглушки `itoa/atoi` в Task 5 намеренно заменяются в Step 2 на `strconv` — это часть процесса, не висячий placeholder. Остальной код полный.
- **Согласованность типов:** `models.AuthResponse{Token, User}` ↔ фронт читает `res.token`; `userID` кладётся в контекст в middleware и читается в `Me` через `c.GetInt64("userID")`; `api.createLead/login/register` ↔ эндпоинты совпадают по путям и полям DTO.
```
