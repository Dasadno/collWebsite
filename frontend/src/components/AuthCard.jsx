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
          borderRadius: "var(--radius-lg)",
          padding: "var(--space-2xl)",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <h1 style={{ margin: "0 0 6px", fontSize: 26 }}>{title}</h1>
        <p style={{ margin: "0 0 24px", color: "var(--fg-muted)" }}>{subtitle}</p>
        {children}
      </motion.div>
    </div>
  );
}
