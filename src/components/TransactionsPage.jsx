import { useState, useMemo } from "react";
import { fmt, getCat, CATEGORIES } from "../data";
import TxnModal from "./TxnModal";

export default function TransactionsPage({ transactions, onAdd, onEdit, onDelete }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [sortBy, setSortBy] = useState("date");

  const filtered = useMemo(() => {
    return transactions
      .filter(t => {
        if (typeFilter !== "all" && t.type !== typeFilter) return false;
        if (catFilter !== "all" && t.category !== catFilter) return false;
        if (search && !t.note.toLowerCase().includes(search.toLowerCase()) && !getCat(t.category).label.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "date") return new Date(b.date) - new Date(a.date);
        if (sortBy === "amount") return b.amount - a.amount;
        return 0;
      });
  }, [transactions, typeFilter, catFilter, search, sortBy]);

  const handleEdit = (t) => { setEditing(t); setModal(true); };
  const handleSave = (t) => { editing ? onEdit(t) : onAdd(t); setEditing(null); };
  const handleModalClose = () => { setModal(false); setEditing(null); };

  const CATS_USED = useMemo(() => {
    const used = new Set(transactions.map(t => t.category));
    return CATEGORIES.filter(c => used.has(c.id));
  }, [transactions]);

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <div className="page-title">Transactions</div>
          <div className="page-subtitle">{filtered.length} of {transactions.length} transactions</div>
        </div>
        <button className="fab" onClick={() => setModal(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add
        </button>
      </div>

      <div className="filters">
        <div className="search-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input className="search-input" placeholder="Search transactions…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button className={`filter-chip ${typeFilter === "all" ? "active" : ""}`} onClick={() => setTypeFilter("all")}>All</button>
        <button className={`filter-chip ${typeFilter === "income" ? "active" : ""}`} onClick={() => setTypeFilter("income")}>Income</button>
        <button className={`filter-chip ${typeFilter === "expense" ? "active" : ""}`} onClick={() => setTypeFilter("expense")}>Expense</button>
        <select
          className="form-select"
          style={{ padding: "7px 12px", fontSize: ".8rem", width: "auto" }}
          value={catFilter}
          onChange={e => setCatFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          {CATS_USED.map(c => <option key={c.id} value={c.id}> {c.label}</option>)}
        </select>
        <select
          className="form-select"
          style={{ padding: "7px 12px", fontSize: ".8rem", width: "auto" }}
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
        >
          <option value="date">Sort: Date</option>
          <option value="amount">Sort: Amount</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">🔍</div>
            <div className="empty-text">No transactions match your filters</div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="txn-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const cat = getCat(t.category);
                  return (
                    <tr key={t.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          {/* <div style={{ width: 32, height: 32, borderRadius: 8, background: cat.color + "22", display: "grid", placeItems: "center", fontSize: ".9rem", flexShrink: 0 }}>
                            <img src={cat.icon} alt={cat.label} width={18} height={18} />
                          </div> */}
                          <div className="txn-icon" style={{ background: cat.color + "22" }}>
                            <img src={cat.icon} alt={cat.label} width={18} height={18} />
                          </div>

                          <span style={{ fontWeight: 500 }}>{t.note || cat.label}</span>
                        </div>
                      </td>
                      <td style={{ color: "var(--text-2)", fontSize: ".82rem" }}>{cat.label}</td>
                      <td style={{ color: "var(--text-2)", fontSize: ".82rem", fontFamily: "DM Mono" }}>{t.date}</td>
                      <td>
                        <span className={`badge ${t.type === "income" ? "green" : "red"}`}>
                          {t.type}
                        </span>
                      </td>
                      <td>
                        <span className={`txn-amount ${t.type}`} style={{ fontSize: ".875rem" }}>
                          {t.type === "income" ? "+" : "−"}{fmt(t.amount)}
                        </span>
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="icon-btn edit" onClick={() => handleEdit(t)} title="Edit">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                          </button>
                          <button className="icon-btn delete" onClick={() => setDeleting(t)} title="Delete">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && <TxnModal txn={editing} onSave={handleSave} onClose={handleModalClose} />}

      {deleting && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleting(null)}>
          <div className="modal" style={{ maxWidth: 360 }}>
            <div className="modal-header">
              <div className="modal-title">Delete Transaction</div>
              <button className="modal-close" onClick={() => setDeleting(null)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <p style={{ color: "var(--text-2)", fontSize: ".875rem", marginBottom: 20 }}>
              Delete <strong>{deleting.note || getCat(deleting.category).label}</strong> ({fmt(deleting.amount)})? This cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => { onDelete(deleting.id); setDeleting(null); }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
