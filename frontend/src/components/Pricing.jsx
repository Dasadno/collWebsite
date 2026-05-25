import { Check } from "lucide-react";
import Reveal from "./Reveal.jsx";

const plans = [
  { name: "Старт", price: "0 ₽", note: "до 30 броней/мес", features: ["Онлайн-виджет", "Календарь броней", "Email-напоминания"], highlight: false },
  { name: "Зал", price: "2 900 ₽", note: "в месяц", features: ["Безлимит броней", "Рассадка и план зала", "Лист ожидания", "Аналитика"], highlight: true },
  { name: "Сеть", price: "По запросу", note: "несколько точек", features: ["Всё из «Зал»", "Мульти-локации", "Роли сотрудников", "Приоритетная поддержка"], highlight: false },
];

export default function Pricing() {
  return (
    <section className="container" style={{ padding: "64px 24px" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 48px" }}>Простые тарифы</h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        {plans.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.07}>
            <div style={{
              border: `1px solid ${p.highlight ? "var(--accent)" : "var(--border)"}`,
              background: p.highlight ? "var(--bg-elev)" : "var(--bg)",
              borderRadius: "var(--radius)", padding: 28, height: "100%",
            }}>
              <h3 style={{ margin: "0 0 4px", fontSize: 20 }}>{p.name}</h3>
              <div style={{ fontSize: 34, fontWeight: 700 }}>{p.price}</div>
              <div style={{ color: "var(--fg-muted)", marginBottom: 20 }}>{p.note}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Check size={16} color="var(--accent)" /> {f}
                  </li>
                ))}
              </ul>
              <a href="#lead" style={{
                display: "block", textAlign: "center", marginTop: 24,
                background: p.highlight ? "var(--accent)" : "transparent",
                color: p.highlight ? "var(--accent-fg)" : "var(--fg)",
                border: p.highlight ? "none" : "1px solid var(--border)",
                padding: "11px 0", borderRadius: 10, fontWeight: 600,
              }}>
                Запросить демо
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
