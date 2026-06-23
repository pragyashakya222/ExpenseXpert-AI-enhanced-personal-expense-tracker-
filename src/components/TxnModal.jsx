import { useState, useEffect } from "react";
import { CATEGORIES, genId } from "../data";

const today = () => new Date().toISOString().split("T")[0];

export default function TxnModal({ txn, onSave, onClose }) {
  const isEdit = !!txn;
  const [form, setForm] = useState(
    txn ? { ...txn } :
    { type: "expense", amount: "", category: "food", note: "", date: today() }
  );

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));



  const suggestCategory = async (note) => {
  if (!note) return;
  try {
    const res = await fetch("http://127.0.0.1:8000/api/categorize/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: note }),
    });
    const data = await res.json();
    if (data.category) {
      upd("category", data.category.toLowerCase());
    }
  } catch (err) {
    console.error("Categorization failed:", err);
  }
};






  const handleSubmit = () => {
    if (!form.amount || isNaN(form.amount) || +form.amount <= 0) return;
    onSave({ ...form, amount: +form.amount, id: form.id || genId() });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{isEdit ? "Edit Transaction" : "Add Transaction"}</div>
          <button className="modal-close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Type</label>
          <div className="type-toggle">
            <button type="button" className={`type-btn income ${form.type === "income" ? "active" : ""}`} onClick={() => upd("type", "income")}>
              ↑ Income
            </button>
            <button type="button" className={`type-btn expense ${form.type === "expense" ? "active" : ""}`} onClick={() => upd("type", "expense")}>
              ↓ Expense
            </button>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input
              className="form-input"
              type="number" min="1" placeholder="0"
              value={form.amount}
              onChange={e => upd("amount", e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="date" value={form.date}
              onChange={e => upd("date", e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-select" value={form.category} onChange={e => upd("category", e.target.value)}>
            {CATEGORIES.map(c => (
              <option key={c.id} value={c.id}> {c.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Note</label>
          <input
            className="form-input"
            placeholder="Description…"
            value={form.note}
            onChange={e => upd("note", e.target.value)}
            onBlur={e => suggestCategory(e.target.value)}
          />
        </div>

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-submit" onClick={handleSubmit}>
            {isEdit ? "Save changes" : "Add transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}
