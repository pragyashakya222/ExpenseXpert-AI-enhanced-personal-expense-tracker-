import { useState } from "react";
import { fmt, getCat, CATEGORIES } from "../data";

export default function BudgetsPage({ transactions, budgets, onAddBudget, onEditBudget, onDeleteBudget }) {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ category: "food", limit: "" });

  // const catSpend = (cat) => transactions.filter(t => t.type === "expense" && t.category === cat).reduce((s, t) => s + t.amount, 0);
  const catSpend = (cat) => {
  const now = new Date();
  return transactions
    .filter(t =>
      t.type === "expense" &&
      t.category === cat &&
      new Date(t.date).getMonth() === now.getMonth() &&
      new Date(t.date).getFullYear() === now.getFullYear()
    )
    .reduce((s, t) => s + t.amount, 0);
};
  const totalBudgeted = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + catSpend(b.category), 0);

  const openAdd = () => { setEditing(null); setForm({ category: "food", limit: "" }); setModal(true); };
  const openEdit = (b) => { setEditing(b); setForm({ category: b.category, limit: b.limit }); setModal(true); };

  const handleSave = () => {
    if (!form.limit || isNaN(form.limit) || +form.limit <= 0) return;
    const data = { category: form.category, limit: +form.limit };
    if (editing) {
      onEditBudget({ ...editing, ...data });
    } else {
      if (budgets.find(b => b.category === form.category)) {
        alert("Budget for this category already exists. Edit the existing one.");
        return;
      }
      onAddBudget({ ...data, id: `b-${Date.now()}` });
    }
    setModal(false);
  };

  const UNUSED_CATS = CATEGORIES.filter(c => !budgets.find(b => b.category === c.id));

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <div className="page-title">Budgets</div>
          <div className="page-subtitle">Track and control your spending limits</div>
        </div>
        <button className="fab" onClick={openAdd} disabled={UNUSED_CATS.length === 0}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Set Budget
        </button>
      </div>

      {/* Summary */}
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card blue">
          <div className="stat-label">Total Budgeted</div>
          <div className="stat-value">{fmt(totalBudgeted)}</div>
          <div className="stat-change">{budgets.length} categories</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value red">{fmt(totalSpent)}</div>
          <div className="stat-change">{totalBudgeted > 0 ? Math.round((totalSpent / totalBudgeted) * 100) : 0}% of budget</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Remaining</div>
          <div className="stat-value green">{fmt(Math.max(0, totalBudgeted - totalSpent))}</div>
          <div className="stat-change">Available to spend</div>
        </div>
      </div>

      {/* Alerts */}
      {budgets.filter(b => {
        const spent = catSpend(b.category);
        return spent >= b.limit * 0.8;
      }).map(b => {
        const cat = getCat(b.category);
        const spent = catSpend(b.category);
        const over = spent >= b.limit;
        return (
          <div key={b.id} className={`alert ${over ? "error" : "warn"}`} style={{ marginBottom: 8 }}>
            <span>{over ? "" : ""}</span>
            <span className="alert-text">
              <strong>{cat.emoji} {cat.label}</strong>: {over ? `Overspent by ${fmt(spent - b.limit)}` : `${Math.round((spent / b.limit) * 100)}% used — ${fmt(b.limit - spent)} remaining`}
            </span>
          </div>
        );
      })}

      {budgets.length === 0 ? (
        <div className="empty" style={{ background: "var(--surface)", borderRadius: "var(--radius)", border: "1.5px solid var(--border)", padding: 60 }}>
          <div className="empty-icon">📋</div>
          <div className="empty-text">No budgets set. Add your first budget above!</div>
        </div>
      ) : (
        <div className="budget-grid">
          {budgets.map(b => {
            const cat = getCat(b.category);
            const spent = catSpend(b.category);
            const pct = Math.min((spent / b.limit) * 100, 100);
            const cls = pct >= 100 ? "over" : pct >= 80 ? "warn" : "ok";
            const colors = { ok: "var(--accent)", warn: "#e9c46a", over: "var(--red)" };
            const remaining = b.limit - spent;
            return (
              <div className="budget-card" key={b.id}>
                <div className="budget-card-top">
                  <div className="budget-emoji">{cat.emoji}</div>
                  <div>
                    <div className="budget-card-name">{cat.label}</div>
                    <div className="budget-card-period">Monthly budget</div>
                  </div>
                  <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                    <button className="icon-btn edit" onClick={() => openEdit(b)} title="Edit">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button className="icon-btn delete" onClick={() => onDeleteBudget(b.id)} title="Delete">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/>
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="budget-card-amounts">
                  <span className="budget-card-spent" style={{ color: colors[cls] }}>{fmt(spent)} spent</span>
                  <span className="budget-card-limit">of {fmt(b.limit)}</span>
                </div>
                <div className="budget-bar" style={{ height: 8 }}>
                  <div className={`budget-fill ${cls}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="budget-card-pct" style={{ color: colors[cls] }}>
                  {pct >= 100 ? `Over by ${fmt(spent - b.limit)}` : `${Math.round(pct)}% used · ${fmt(remaining)} left`}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <div className="modal-title">{editing ? "Edit Budget" : "Set Budget"}</div>
              <button className="modal-close" onClick={() => setModal(false)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} disabled={!!editing}>
                {(editing ? CATEGORIES : UNUSED_CATS).map(c => (
                  <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Monthly Limit (₹)</label>
              <input
                className="form-input"
                type="number" min="1" placeholder="e.g. 5000"
                value={form.limit}
                onChange={e => setForm(f => ({ ...f, limit: e.target.value }))}
              />
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn-submit" onClick={handleSave}>{editing ? "Save changes" : "Set budget"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
