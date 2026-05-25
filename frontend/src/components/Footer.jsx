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
