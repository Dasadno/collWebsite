import Reveal from "./Reveal.jsx";

const quotes = [
  { text: "С Mesa мы перестали путаться в бронях по телефону. Вечер пятницы — без хаоса.", author: "Марина, «Прованс»" },
  { text: "Лист ожидания сам подтягивает гостей. Пустые столы почти исчезли.", author: "Давид, «Базилик»" },
  { text: "Аналитика показала, что мы недозагружены по средам. Запустили акцию — сработало.", author: "Олег, «Якорь»" },
];

export default function Testimonials() {
  return (
    <section style={{ background: "var(--bg-elev)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
      <div className="container" style={{ padding: "64px 24px" }}>
        <Reveal>
          <h2 style={{ fontSize: 34, textAlign: "center", margin: "0 0 48px" }}>Нам доверяют рестораны</h2>
        </Reveal>
        <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {quotes.map((q, i) => (
            <Reveal key={q.author} delay={i * 0.07}>
              <figure style={{ margin: 0, background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: 24, height: "100%" }}>
                <blockquote style={{ margin: 0, fontSize: 17, lineHeight: 1.5 }}>«{q.text}»</blockquote>
                <figcaption style={{ marginTop: 16, color: "var(--fg-muted)", fontWeight: 600 }}>{q.author}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
