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
