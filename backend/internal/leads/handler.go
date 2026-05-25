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
