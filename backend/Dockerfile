FROM golang:1.25-alpine AS build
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
