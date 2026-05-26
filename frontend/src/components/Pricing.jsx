import { Check } from "lucide-react";
import Reveal from "./Reveal.jsx";

const plans = [
  { name: "Старт", price: "0 ₽", note: "до 30 броней/мес", features: ["Онлайн-виджет", "Календарь броней", "Email-напоминания"], highlight: false },
  { name: "Зал", price: "2 900 ₽", note: "в месяц", features: ["Безлимит броней", "Рассадка и план зала", "Лист ожидания", "Аналитика"], highlight: true },
  { name: "Сеть", price: "По запросу", note: "несколько точек", features: ["Всё из «Зал»", "Мульти-локации", "Роли сотрудников", "Приоритетная поддержка"], highlight: false },
];

export default function Pricing() {
  return (
    <section id="pricing" className="container" style={{ padding: "var(--space-3xl) var(--space-lg)" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 var(--space-2xl)" }}>Простые тарифы</h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
        {plans.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.07}>
            <div style={{
              border: `1px solid ${p.highlight ? "var(--accent)" : "var(--border)"}`,
              background: p.highlight ? "var(--bg-elev)" : "var(--bg)",
              borderRadius: "var(--radius)", padding: "var(--space-lg)", height: "100%",
              boxShadow: p.highlight ? "var(--shadow-lg)" : "var(--shadow-sm)",
              transform: p.highlight ? "translateY(-8px)" : undefined,
            }}>
              <h3 style={{ margin: "0 0 var(--space-2xs)", fontSize: 20 }}>{p.name}</h3>
              <div style={{ fontSize: 34, fontWeight: 700 }}>{p.price}</div>
              <div style={{ color: "var(--fg-muted)", marginBottom: "var(--space-md)" }}>{p.note}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "var(--space-xs)" }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: "var(--space-xs)" }}>
                    <Check size={16} color="var(--accent)" /> {f}
                  </li>
                ))}
              </ul>
              <a
                href="#lead"
                className={p.highlight ? "btn btn-accent" : "btn btn-ghost"}
                style={{
                  display: "block", textAlign: "center", marginTop: "var(--space-lg)",
                  background: p.highlight ? "var(--accent)" : "transparent",
                  color: p.highlight ? "var(--accent-fg)" : "var(--fg)",
                  border: p.highlight ? "none" : "1px solid var(--border)",
                  padding: "11px 0", borderRadius: "var(--radius-sm)", fontWeight: 600,
                }}
              >
                Запросить демо
              </a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
