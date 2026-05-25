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
		"email": "a@b.com", "password": "secret12", "name": "Анна",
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
		"email": "a@b.com", "password": "secret12", "name": "Анна",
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
	w = doJSON(r, "POST", "/login", gin.H{"email": "a@b.com", "password": "secret12"}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("login: ожидался 200, получен %d", w.Code)
	}
	var login map[string]any
	json.Unmarshal(w.Body.Bytes(), &login)
	token, ok := login["token"].(string)
	if !ok || token == "" {
		t.Fatal("login: пустой или отсутствующий токен")
	}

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

func TestRejectsTamperedToken(t *testing.T) {
	r, _ := setup(t)

	// Регистрируем пользователя
	w := doJSON(r, "POST", "/register", gin.H{
		"email": "tamper@b.com", "password": "secret12", "name": "Тест",
	}, "")
	if w.Code != http.StatusOK {
		t.Fatalf("register: ожидался 200, получен %d (%s)", w.Code, w.Body)
	}

	// Токен, подписанный другим секретом
	otherJWT := NewJWTManager("другой-секрет")
	tamperedToken, err := otherJWT.Generate(1)
	if err != nil {
		t.Fatalf("не удалось сгенерировать чужой токен: %v", err)
	}

	// /me с чужим токеном -> 401
	w = doJSON(r, "GET", "/me", nil, tamperedToken)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("подделанный токен: ожидался 401, получен %d (%s)", w.Code, w.Body)
	}
}
