export default function Field({ label, error, ...props }) {
  return (
    <label style={{ display: "block", marginBottom: 16 }}>
      <span style={{ display: "block", marginBottom: 6, fontSize: 14, color: "var(--fg-muted)" }}>
        {label}
      </span>
      <input
        {...props}
        style={{
          width: "100%",
          padding: "11px 14px",
          borderRadius: "var(--radius-sm)",
          border: `1px solid ${error ? "var(--accent)" : "var(--border)"}`,
          background: "var(--bg)",
          color: "var(--fg)",
          fontSize: 15,
          transition: "border-color 0.18s var(--ease-out), box-shadow 0.18s var(--ease-out)",
        }}
      />
      {error && (
        <span style={{ color: "var(--accent)", fontSize: 13, marginTop: 4, display: "block" }}>
          {error}
        </span>
      )}
    </label>
  );
}
