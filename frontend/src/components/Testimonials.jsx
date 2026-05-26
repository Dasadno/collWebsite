import { motion } from "framer-motion";
import Reveal from "./Reveal.jsx";

const quotes = [
  { text: "С Mesa мы перестали путаться в бронях по телефону. Вечер пятницы — без хаоса.", author: "Марина, «Прованс»" },
  { text: "Лист ожидания сам подтягивает гостей. Пустые столы почти исчезли.", author: "Давид, «Базилик»" },
  { text: "Аналитика показала, что мы недозагружены по средам. Запустили акцию — сработало.", author: "Олег, «Якорь»" },
];

export default function Testimonials() {
  return (
    <section style={{ background: "var(--bg-elev)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div className="container" style={{ padding: "var(--space-3xl) var(--space-lg)" }}>
        <Reveal>
          <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 var(--space-2xl)" }}>Нам доверяют рестораны</h2>
        </Reveal>
        <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {quotes.map((q, i) => (
            <Reveal key={q.author} delay={i * 0.07}>
              <motion.figure
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                style={{
                  margin: 0, background: "var(--bg)", border: "1px solid var(--border)",
                  borderRadius: "var(--radius)", padding: "var(--space-lg)",
                  height: "100%", boxShadow: "var(--shadow-sm)",
                }}
              >
                <blockquote style={{ margin: 0, fontSize: "var(--text-lg)", lineHeight: 1.5 }}>«{q.text}»</blockquote>
                <figcaption style={{ marginTop: "var(--space-md)", color: "var(--fg-muted)", fontWeight: 600 }}>{q.author}</figcaption>
              </motion.figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
