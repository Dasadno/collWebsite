export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid var(--border)", marginTop: 80 }}>
      <div
        className="container"
        style={{
          padding: "var(--space-xl) var(--space-lg)",
          color: "var(--fg-muted)",
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "var(--space-sm)",
        }}
      >
        <span>© 2026 Mesa. Бронирование столов для ресторанов.</span>
        <span>Сделано как демо-лендинг.</span>
      </div>
    </footer>
  );
}
