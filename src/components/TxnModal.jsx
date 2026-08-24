import { useState, useEffect } from "react";
import { categoriesFor, genId } from "../data";

const today = () => new Date().toISOString().split("T")[0];


export default function TxnModal({ txn, onSave, onClose }) {
  const isEdit = !!txn;
  const [catLoading, setCatLoading] = useState(false);
  const [form, setForm] = useState(
    txn ? { ...txn } :
    { type: "expense", amount: "", category: "food", note: "", date: today() }
  );

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const availableCategories = categoriesFor(form.type);

  const changeType = (type) => {
    setForm(f => {
      const validForNewType = categoriesFor(type);
      const stillValid = validForNewType.some(c => c.id === f.category);
      return { ...f, type, category: stillValid ? f.category : validForNewType[0]?.id ?? f.category };
    });
  };

  const suggestCategory = async (note) => {
  if (!note) return;
  setCatLoading(true);  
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
  } finally {
    setCatLoading(false);  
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
            <button type="button" className={`type-btn income ${form.type === "income" ? "active" : ""}`} onClick={() => changeType("income")}>
              ↑ Income
            </button>
            <button type="button" className={`type-btn expense ${form.type === "expense" ? "active" : ""}`} onClick={() => changeType("expense")}>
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
          <label className="form-label">Category {catLoading && <span style={{ color: "var(--text-2)", fontSize: ".75rem" }}>— suggesting…</span>}</label>
          <select className="form-select" value={form.category} onChange={e => upd("category", e.target.value)}>
            {availableCategories.map(c => (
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