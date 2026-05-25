import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="container" style={{ padding: "96px 24px 64px", textAlign: "center" }}>
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ fontSize: "clamp(36px, 6vw, 64px)", lineHeight: 1.05, margin: 0, letterSpacing: "-0.02em" }}
      >
        Никогда не теряйте гостя
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        style={{ maxWidth: 620, margin: "20px auto 0", fontSize: 19, color: "var(--fg-muted)" }}
      >
        Mesa управляет бронированием столов, рассадкой и списком ожидания —
        в одном спокойном интерфейсе для вашего ресторана.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        style={{ marginTop: 32, display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}
      >
        <a
          href="#lead"
          style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "var(--accent)", color: "var(--accent-fg)",
            padding: "13px 24px", borderRadius: 12, fontWeight: 600,
          }}
        >
          Запросить демо <ArrowRight size={18} />
        </a>
      </motion.div>
    </section>
  );
}
