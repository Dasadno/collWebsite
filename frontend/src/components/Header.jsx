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
