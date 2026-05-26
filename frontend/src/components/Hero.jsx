import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="container" style={{ padding: "var(--space-4xl) var(--space-lg) var(--space-3xl)", textAlign: "center" }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0 }}
        style={{
          fontSize: "var(--text-sm)",
          letterSpacing: "0.16em",
          textTransform: "uppercase",
          color: "var(--accent)",
          fontWeight: 600,
          marginBottom: "var(--space-lg)",
        }}
      >
        БРОНИРОВАНИЕ · РАССАДКА · ЛИСТ ОЖИДАНИЯ
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ fontSize: "var(--text-3xl)", lineHeight: 1.05, margin: 0, letterSpacing: "-0.02em" }}
      >
        Никогда не теряйте гостя
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        style={{ maxWidth: 620, margin: "var(--space-md) auto 0", fontSize: "var(--text-lg)", color: "var(--fg-muted)", lineHeight: 1.6 }}
      >
        Mesa управляет бронированием столов, рассадкой и списком ожидания —
        в одном спокойном интерфейсе для вашего ресторана.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        style={{ marginTop: "var(--space-xl)", display: "flex", gap: "var(--space-sm)", justifyContent: "center", flexWrap: "wrap" }}
      >
        <a
          href="#lead"
          className="btn btn-accent"
          style={{
            display: "inline-flex", alignItems: "center", gap: "var(--space-xs)",
            background: "var(--accent)", color: "var(--accent-fg)",
            padding: "13px var(--space-lg)", borderRadius: "var(--radius)", fontWeight: 600,
          }}
        >
          Запросить демо <ArrowRight size={18} />
        </a>
        <a
          href="#pricing"
          className="btn btn-ghost"
          style={{
            display: "inline-flex", alignItems: "center",
            padding: "13px var(--space-lg)", borderRadius: "var(--radius)",
            border: "1px solid var(--border)", color: "var(--fg)",
            fontWeight: 600, background: "transparent",
          }}
        >
          Посмотреть тарифы
        </a>
      </motion.div>
    </section>
  );
}
