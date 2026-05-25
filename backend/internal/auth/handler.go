package auth

import (
	"database/sql"
	"errors"
	"net/http"
	"strings"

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
	email := strings.ToLower(strings.TrimSpace(req.Email))
	hash, err := HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка сервера"})
		return
	}
	res, err := h.db.Exec(
		`INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)`,
		email, hash, req.Name,
	)
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE") || strings.Contains(err.Error(), "constraint") {
			c.JSON(http.StatusConflict, gin.H{"error": "пользователь с таким email уже существует"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка сервера"})
		return
	}
	id, _ := res.LastInsertId()
	h.issueToken(c, id, email, req.Name)
}

func (h *Handler) Login(c *gin.Context) {
	var req models.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "невалидные данные"})
		return
	}
	email := strings.ToLower(strings.TrimSpace(req.Email))
	var u models.User
	err := h.db.QueryRow(
		`SELECT id, email, password_hash, name FROM users WHERE email = ?`,
		email,
	).Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Name)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "неверный email или пароль"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка сервера"})
		return
	}
	if !CheckPassword(u.PasswordHash, req.Password) {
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
		if errors.Is(err, sql.ErrNoRows) {
			c.JSON(http.StatusNotFound, gin.H{"error": "пользователь не найден"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ошибка сервера"})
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
