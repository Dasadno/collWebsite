import Reveal from "./Reveal.jsx";

const stats = [
  { value: "+27%", label: "заполняемость зала" },
  { value: "−40%", label: "неявок благодаря напоминаниям" },
  { value: "2 300+", label: "ресторанов используют Mesa" },
  { value: "4.9/5", label: "средняя оценка владельцев" },
];

export default function Metrics() {
  return (
    <section style={{ background: "var(--bg-elev)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div className="container" style={{ padding: "var(--space-2xl) var(--space-lg)", display: "grid", gap: "var(--space-lg)", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", textAlign: "center" }}>
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.07}>
            <div>
              <div style={{ fontSize: 38, fontWeight: 700, color: "var(--accent)", fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>{s.value}</div>
              <div style={{ color: "var(--fg-muted)", marginTop: "var(--space-xs)" }}>{s.label}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
