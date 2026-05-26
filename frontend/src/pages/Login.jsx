import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import AuthCard from "../components/AuthCard.jsx";
import Field from "../components/Field.jsx";
import { validateLogin } from "../lib/validation.js";
import { api, setToken } from "../api/client.js";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const errs = validateLogin(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    setServerError("");
    try {
      const res = await api.login(form);
      setToken(res.token);
      nav("/");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Header />
      <AuthCard title="С возвращением" subtitle="Войдите в кабинет Mesa">
        <form onSubmit={submit} noValidate>
          <Field label="Email" type="email" value={form.email} onChange={upd("email")} error={errors.email} />
          <Field label="Пароль" type="password" value={form.password} onChange={upd("password")} error={errors.password} />
          {serverError && <p style={{ color: "var(--accent)", fontSize: 14 }}>{serverError}</p>}
          <button type="submit" disabled={loading} className="btn btn-accent" style={{
            width: "100%", marginTop: 8, background: "var(--accent)", color: "var(--accent-fg)",
            border: "none", padding: "13px 0", borderRadius: "var(--radius-sm)", fontWeight: 600, fontSize: 16,
            opacity: loading ? 0.7 : 1,
          }}>
            {loading ? "Входим…" : "Войти"}
          </button>
        </form>
        <p style={{ marginTop: 20, textAlign: "center", color: "var(--fg-muted)" }}>
          Нет аккаунта? <Link to="/register" style={{ color: "var(--accent)" }}>Зарегистрироваться</Link>
        </p>
      </AuthCard>
    </>
  );
}
