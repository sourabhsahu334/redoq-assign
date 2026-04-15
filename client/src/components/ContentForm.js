import React, { useState, useEffect } from "react";

export default function ContentForm({ onSubmit, initialData, onCancel, submitting }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setBody(initialData.body);
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onSubmit({ title: title.trim(), body: body.trim() });
    if (!initialData) {
      setTitle("");
      setBody("");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={styles.heading}>{initialData ? "Edit Content" : "Create New Content"}</h3>
      <input
        style={styles.input}
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        style={styles.textarea}
        placeholder="Body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        required
      />
      <div style={styles.btnRow}>
        <button style={{ ...styles.btnPrimary, opacity: submitting ? 0.7 : 1 }} type="submit" disabled={submitting}>
          {submitting ? "Saving..." : initialData ? "Update" : "Create"}
        </button>
        {onCancel && (
          <button style={styles.btnSecondary} type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

const styles = {
  form: { background: "#f9f9f9", padding: 20, borderRadius: 8, marginBottom: 24 },
  heading: { marginTop: 0, marginBottom: 12 },
  input: { display: "block", width: "100%", marginBottom: 10, padding: "8px 10px", fontSize: 14, borderRadius: 4, border: "1px solid #ccc", boxSizing: "border-box" },
  textarea: { display: "block", width: "100%", marginBottom: 10, padding: "8px 10px", fontSize: 14, borderRadius: 4, border: "1px solid #ccc", boxSizing: "border-box", resize: "vertical" },
  btnRow: { display: "flex", gap: 8 },
  btnPrimary: { padding: "8px 18px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14 },
  btnSecondary: { padding: "8px 18px", background: "#6b7280", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontSize: 14 },
};
