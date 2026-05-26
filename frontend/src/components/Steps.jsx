import Reveal from "./Reveal.jsx";

const steps = [
  { n: "01", title: "Подключите зал", text: "Загрузите план столов и часы работы за 10 минут." },
  { n: "02", title: "Принимайте брони", text: "Виджет на сайте и в соцсетях, синхронный с календарём." },
  { n: "03", title: "Управляйте вечером", text: "Рассадка, лист ожидания и напоминания — на одном экране." },
];

export default function Steps() {
  return (
    <section className="container" style={{ padding: "var(--space-3xl) var(--space-lg)" }}>
      <Reveal>
        <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 var(--space-2xl)" }}>Как это работает</h2>
      </Reveal>
      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.08}>
            <div style={{ padding: "var(--space-lg)" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--accent)", letterSpacing: "0.1em", fontFamily: "var(--font-display)" }}>{s.n}</div>
              <h3 style={{ margin: "var(--space-sm) 0 var(--space-xs)", fontSize: 20 }}>{s.title}</h3>
              <p style={{ margin: 0, color: "var(--fg-muted)", lineHeight: 1.5 }}>{s.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
