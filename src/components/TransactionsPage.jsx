import { useState, useMemo, useRef } from "react";
import { fmt, getCat, CATEGORIES, genId } from "../data";
import TxnModal from "./TxnModal";

// ── eSewa PDF parser ─────────────────────────────────────────────────────────
async function parseEsewaReceipt(file) {
  // Read file as ArrayBuffer then extract text via PDF.js (loaded from CDN via script tag)
  // use a simpler approach: read as text after extracting with pdf-lib via fetch
  // Since we're in React without a bundled PDF lib, we load PDF.js dynamically
  if (!window.pdfjsLib) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    fullText += content.items.map(item => item.str).join(" ") + "\n";
  }

  // Parse fields from eSewa receipt text
  const get = (label) => {
    const regex = new RegExp(label + "\\s*:?\\s*([\\w.\\-/: ]+)", "i");
    const m = fullText.match(regex);
    return m ? m[1].trim() : null;
  };

  const titleMatch = fullText.match(/eSewa\s+(.+?)\s+PAYMENT RECEIPT/i);
  const title = titleMatch ? titleMatch[1].trim() : "eSewa Transaction";

  const amountRaw = get("Amount");
  const amount = amountRaw ? parseFloat(amountRaw.replace(/[^0-9.]/g, "")) : null;
  if (amount === null || isNaN(amount)) throw new Error("Could not read amount from this PDF.");


  const dateRaw = get("Date");
  let date = null;
  if (dateRaw) {
    const dateMatch = dateRaw.match(/(\d{4}-\d{2}-\d{2})/);
    if (dateMatch) date = dateMatch[1];
  }

  const refCode = get("Reference Code");
  const status = get("Status");

  // Detect if it's a wallet load (transfer) vs actual expense
  const isWalletLoad = /load from|load money|add money|topup wallet/i.test(title);

  // Auto-categorize based on title keywords
  let category = "other";
  if (/food|restaurant|dining|foodmandu|bhojdeals/i.test(title)) category = "food";
  else if (/taxi|bus|ride|transport|parking|fuel|petrol/i.test(title)) category = "transport";
  else if (/daraz|shopping|mall|store|cloth/i.test(title)) category = "shopping";
  else if (/nea|electricity|water|internet|wifi|bill|utility|topup|recharge/i.test(title)) category = "bills";
  else if (/movie|cinema|game|netflix|spotify|entertainment/i.test(title)) category = "entertainment";
  else if (/hospital|clinic|medical|pharmacy|health/i.test(title)) category = "health";
  else if (/school|college|course|education|tuition/i.test(title)) category = "education";

  return { title, amount, date, refCode, status, category, isWalletLoad, rawText: fullText };
}

export default function TransactionsPage({ transactions, onAdd, onEdit, onDelete }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [sortBy, setSortBy] = useState("date");

  // eSewa import state
  const [importModal, setImportModal] = useState(false);
  const [importParsed, setImportParsed] = useState(null);
  const [importError, setImportError] = useState("");
  const [importLoading, setImportLoading] = useState(false);
  const [importCategory, setImportCategory] = useState("other");
  const [importNote, setImportNote] = useState("");
  const fileInputRef = useRef(null);

  const handleEsewaFile = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  setImportLoading(true);
  setImportError("");
  setImportParsed(null);
  try {
    const parsed = await parseEsewaReceipt(file);
    if (!parsed.amount) throw new Error("Could not read amount from this PDF.");
    if (!parsed.date) throw new Error("Could not read date from this PDF.");

    // Ask Django to categorize instead of using keyword matching
    let category = "other";
    try {
      const res = await fetch("http://127.0.0.1:8000/api/categorize/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: parsed.title }),
      });
      const data = await res.json();
      if (data.category) category = data.category.toLowerCase();
    } catch {
      category = parsed.category; // fallback to keyword match if Django is down
    }

    setImportParsed({ ...parsed, category });
    setImportCategory(category);
    setImportNote(parsed.title);
  } catch (err) {
    setImportError(err.message || "Failed to read PDF.");
  } finally {
    setImportLoading(false);
    e.target.value = "";
  }
};

  const handleImportSave = () => {
    if (!importParsed) return;
    onAdd({
      id: genId(),
      type: "expense",
      amount: Number(importParsed.amount),
      date: importParsed.date,
      category: importCategory,
      note: importNote || importParsed.title,
    });
    setImportModal(false);
    setImportParsed(null);
    setImportError("");
  };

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
        <div style={{ display: "flex", gap: 8 }}>
          <button className="fab" style={{ background: "var(--bg-2)", color: "var(--text-1)", border: "1px solid var(--border)" }}
            onClick={() => { setImportModal(true); setImportParsed(null); setImportError(""); }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            Import eSewa
          </button>
          <button className="fab" onClick={() => setModal(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add
          </button>
        </div>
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
                      <td style={{ color: "var(--text-2)", fontSize: ".82rem" }}>{t.date}</td>
                      <td>
                        <span className={`badge ${t.type === "income" ? "green" : "red"}`}>
                          {t.type}
                        </span>
                      </td>
                      <td>
                        <span className={`txn-amount ${t.type}`} style={{ fontSize: ".875rem",fontFamily:"inherit" }}>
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

      {/* ── eSewa Import Modal ── */}
      {importModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setImportModal(false)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <div className="modal-title">Import eSewa Receipt</div>
              <button className="modal-close" onClick={() => setImportModal(false)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {!importParsed ? (
              <>
                <p style={{ color: "var(--text-2)", fontSize: ".875rem", marginBottom: 16 }}>
                  Upload a PDF receipt from eSewa. The amount, date, and description will be read automatically.
                </p>

                <div
                  style={{ border: "2px dashed var(--border)", borderRadius: 12, padding: "32px 20px", textAlign: "center", cursor: "pointer", background: "var(--bg-2)" }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div style={{ fontSize: "2rem", marginBottom: 8 }}> </div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>Click to upload eSewa PDF</div>
                  <div style={{ color: "var(--text-2)", fontSize: ".8rem" }}>Supports eSewa payment receipts</div>
                  <input ref={fileInputRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={handleEsewaFile} />
                </div>

                {importLoading && (
                  <div style={{ textAlign: "center", marginTop: 16, color: "var(--text-2)", fontSize: ".875rem" }}>
                    Reading receipt…
                  </div>
                )}

                {importError && (
                  <div style={{ marginTop: 12, color: "var(--red)", fontSize: ".8rem", background: "var(--red-light)", padding: "10px 12px", borderRadius: 8 }}>
                    {importError}
                  </div>
                )}
              </>
            ) : (
              <>
                {importParsed.isWalletLoad && (
                  <div style={{ marginBottom: 14, background: "#fffbeb", border: "1px solid #fcd34d", padding: "10px 12px", borderRadius: 8, fontSize: ".8rem", color: "#92400e" }}>
                    ⚠️ This looks like a <strong>wallet top-up</strong> (money added to eSewa, not spent). You can still save it, but it may not be an expense.
                  </div>
                )}

                <div style={{ background: "var(--bg-2)", borderRadius: 10, padding: "14px 16px", marginBottom: 16, fontSize: ".875rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 20px" }}>
                    <div>
                      <div style={{ color: "var(--text-2)", fontSize: ".75rem", marginBottom: 2 }}>AMOUNT</div>
                      <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>Rs {importParsed.amount?.toLocaleString("en-IN")}</div>
                    </div>
                    <div>
                      <div style={{ color: "var(--text-2)", fontSize: ".75rem", marginBottom: 2 }}>DATE</div>
                      <div style={{ fontWeight: 600 }}>{importParsed.date}</div>
                    </div>
                    <div style={{ gridColumn: "1/-1" }}>
                      <div style={{ color: "var(--text-2)", fontSize: ".75rem", marginBottom: 2 }}>TRANSACTION</div>
                      <div style={{ fontWeight: 500 }}>{importParsed.title}</div>
                    </div>
                    {importParsed.refCode && (
                      <div style={{ gridColumn: "1/-1" }}>
                        <div style={{ color: "var(--text-2)", fontSize: ".75rem", marginBottom: 2 }}>REFERENCE</div>
                        <div style={{ fontFamily: "monospace", fontSize: ".8rem" }}>{importParsed.refCode}</div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label className="form-label">Category</label>
                  <select className="form-select" value={importCategory} onChange={e => setImportCategory(e.target.value)}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label">Note</label>
                  <input className="form-input" value={importNote} onChange={e => setImportNote(e.target.value)} placeholder="Description…" />
                </div>

                <div className="modal-actions">
                  <button className="btn-secondary" onClick={() => { setImportParsed(null); setImportError(""); }}>← Back</button>
                  <button className="btn-submit" onClick={handleImportSave}>Save Transaction</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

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