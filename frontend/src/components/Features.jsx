import { CalendarCheck, Armchair, Clock, BarChart3 } from "lucide-react";
import Reveal from "./Reveal.jsx";

const items = [
  { icon: CalendarCheck, title: "Онлайн-бронь", text: "Гости бронируют стол за минуту, вы видите всё в одном календаре." },
  { icon: Armchair, title: "Умная рассадка", text: "План зала с перетаскиванием и подсказками по загрузке." },
  { icon: Clock, title: "Лист ожидания", text: "Автоматические уведомления, когда освобождается стол." },
  { icon: BarChart3, title: "Аналитика", text: "Заполняемость, отмены и пиковые часы — в наглядных графиках." },
];

export default function Features() {
  return (
    <section className="container" style={{ padding: "64px 24px" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 48px", letterSpacing: "-0.01em" }}>
          Всё для зала в одном месте
        </h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {items.map((it, i) => (
          <Reveal key={it.title} delay={i * 0.07}>
            <div style={{
              background: "var(--bg-elev)", border: "1px solid var(--border)",
              borderRadius: "var(--radius)", padding: 24, height: "100%",
            }}>
              <it.icon size={26} color="var(--accent)" />
              <h3 style={{ margin: "16px 0 8px", fontSize: 19 }}>{it.title}</h3>
              <p style={{ margin: 0, color: "var(--fg-muted)", lineHeight: 1.5 }}>{it.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
