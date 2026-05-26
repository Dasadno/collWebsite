import { CalendarCheck, Armchair, Clock, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";
import Reveal from "./Reveal.jsx";

const items = [
  { icon: CalendarCheck, title: "Онлайн-бронь", text: "Гости бронируют стол за минуту, вы видите всё в одном календаре." },
  { icon: Armchair, title: "Умная рассадка", text: "План зала с перетаскиванием и подсказками по загрузке." },
  { icon: Clock, title: "Лист ожидания", text: "Автоматические уведомления, когда освобождается стол." },
  { icon: BarChart3, title: "Аналитика", text: "Заполняемость, отмены и пиковые часы — в наглядных графиках." },
];

export default function Features() {
  return (
    <section className="container" style={{ padding: "var(--space-3xl) var(--space-lg)" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 var(--space-2xl)", letterSpacing: "-0.01em" }}>
          Всё для зала в одном месте
        </h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {items.map((it, i) => (
          <Reveal key={it.title} delay={i * 0.07}>
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              style={{
                background: "var(--bg-elev)", border: "1px solid var(--border)",
                borderRadius: "var(--radius)", padding: "var(--space-lg)",
                height: "100%", boxShadow: "var(--shadow-sm)",
              }}
            >
              <it.icon size={26} color="var(--accent)" />
              <h3 style={{ margin: "var(--space-md) 0 var(--space-xs)", fontSize: 19 }}>{it.title}</h3>
              <p style={{ margin: 0, color: "var(--fg-muted)", lineHeight: 1.5 }}>{it.text}</p>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
