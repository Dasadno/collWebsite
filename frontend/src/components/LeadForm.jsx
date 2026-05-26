import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import Field from "./Field.jsx";
import Reveal from "./Reveal.jsx";
import { validateLead } from "../lib/validation.js";
import { api } from "../api/client.js";

export default function LeadForm() {
  const [form, setForm] = useState({ name: "", email: "", restaurant: "", message: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [serverError, setServerError] = useState("");

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const errs = validateLead(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus("sending");
    setServerError("");
    try {
      await api.createLead(form);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setServerError(err.message);
    }
  }

  return (
    <section id="lead" className="container" style={{ padding: "var(--space-3xl) var(--space-lg) var(--space-xl)" }}>
      <Reveal>
        <div style={{
          maxWidth: 560, margin: "0 auto", background: "var(--bg-elev)",
          border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "var(--space-xl)",
          boxShadow: "var(--shadow-md)",
        }}>
          <h2 style={{ margin: "0 0 6px", fontSize: 30, textAlign: "center" }}>Оставить заявку</h2>
          <p style={{ margin: "0 0 24px", color: "var(--fg-muted)", textAlign: "center" }}>
            Расскажем, как Mesa подойдёт вашему залу. Свяжемся в течение дня.
          </p>

          {status === "done" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ textAlign: "center", padding: "24px 0", color: "var(--fg)" }}
            >
              <CheckCircle2 size={40} color="var(--accent)" />
              <p style={{ marginTop: 12, fontSize: 18 }}>Заявка отправлена! Скоро свяжемся.</p>
            </motion.div>
          ) : (
            <form onSubmit={submit} noValidate>
              <Field label="Ваше имя" value={form.name} onChange={upd("name")} error={errors.name} />
              <Field label="Email" type="email" value={form.email} onChange={upd("email")} error={errors.email} />
              <Field label="Название заведения" value={form.restaurant} onChange={upd("restaurant")} error={errors.restaurant} />
              <Field label="Сообщение (необязательно)" value={form.message} onChange={upd("message")} />
              {serverError && (
                <p style={{ color: "var(--accent)", fontSize: 14 }}>{serverError}</p>
              )}
              <motion.button
                type="submit"
                disabled={status === "sending"}
                whileTap={{ scale: 0.98 }}
                className="btn btn-accent"
                style={{
                  width: "100%", marginTop: "var(--space-xs)", background: "var(--accent)",
                  color: "var(--accent-fg)", border: "none", padding: "13px 0",
                  borderRadius: "var(--radius-sm)", fontWeight: 600, fontSize: 16,
                  opacity: status === "sending" ? 0.7 : 1,
                }}
              >
                {status === "sending" ? "Отправляем…" : "Отправить заявку"}
              </motion.button>
            </form>
          )}
        </div>
      </Reveal>
    </section>
  );
}
