// import { useMemo } from "react";
// import { fmt, getCat, categoryTotals, monthlyData, MONTHS } from "../data";
// import TxnModal from "./TxnModal";
// import { useState } from "react";

// const PIE_COLORS = ["#2d6a4f","#e76f51","#457b9d","#9b5de5","#f72585","#e9c46a","#4cc9f0"];

// function PieChart({ data }) {
//   const total = data.reduce((s, d) => s + d.total, 0);
//   if (!total) return <div className="empty"><div className="empty-icon"></div><div className="empty-text">No expense data</div></div>;

//   let offset = 0;
//   const R = 48; const cx = 60; const cy = 60;
//   const segments = data.slice(0, 7).map((d, i) => {
//     const pct = d.total / total;
//     const angle = pct * 2 * Math.PI;
//     const x1 = cx + R * Math.sin(offset);
//     const y1 = cy - R * Math.cos(offset);
//     offset += angle;
//     const x2 = cx + R * Math.sin(offset);
//     const y2 = cy - R * Math.cos(offset);
//     const large = pct > 0.5 ? 1 : 0;
//     return { ...d, path: `M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} Z`, color: PIE_COLORS[i] || "#adb5bd", pct };
//   });

//   return (
//     <div className="pie-wrap">
//       <svg width="120" height="120" viewBox="0 0 120 120" style={{ flexShrink: 0 }}>
//         {segments.map((s, i) => (
//           <path key={i} d={s.path} fill={s.color} opacity=".85" stroke="var(--surface)" strokeWidth="2" />
//         ))}
//         <circle cx="60" cy="60" r="28" fill="var(--surface)" />
//         <text x="60" y="58" textAnchor="middle" fontSize="9" fill="var(--text-3)" fontFamily="DM Sans">Total</text>
//         <text x="60" y="70" textAnchor="middle" fontSize="8" fill="var(--text)" fontWeight="600" fontFamily="DM Mono">
//           {fmt(total).replace("₹", "₹")}
//         </text>
//       </svg>
//       <div className="pie-legend">
//         {segments.map((s, i) => (
//           <div className="legend-item" key={i}>
//             <div className="legend-dot" style={{ background: s.color }} />
//             <span className="legend-name">{s.label}</span>
//             <span className="legend-val">{Math.round(s.pct * 100)}%</span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function BarChart({ data }) {
//   const max = Math.max(...data.flatMap(d => [d.income, d.expense]), 1);
//   return (
//     <div className="bar-chart">
//       {data.map((d, i) => (
//         <div key={i} className="bar-col">
//           <div className="bar-pair">
//             <div className="bar income" style={{ height: `${(d.income / max) * 100}%` }} title={`Income: ${fmt(d.income)}`} />
//             <div className="bar expense" style={{ height: `${(d.expense / max) * 100}%` }} title={`Expense: ${fmt(d.expense)}`} />
//           </div>
//           <div className="bar-label">{d.month}</div>
//         </div>
//       ))}
//     </div>
//   );
// }

// export default function DashboardPage({ transactions, budgets, onAdd }) {
//   const [modal, setModal] = useState(false);

//   const income  = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
//   const expense = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
//   const balance = income - expense;
//   const savings = Math.max(0, balance);
//   const catData = useMemo(() => categoryTotals(transactions), [transactions]);
//   const barData = useMemo(() => monthlyData(transactions), [transactions]);

//   const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

//   const alerts = useMemo(() => {
//     return budgets.filter(b => {
//       const spent = transactions.filter(t => t.type === "expense" && t.category === b.category).reduce((s, t) => s + t.amount, 0);
//       return spent >= b.limit * 0.8;
//     }).map(b => {
//       const cat = getCat(b.category);
//       const spent = transactions.filter(t => t.type === "expense" && t.category === b.category).reduce((s, t) => s + t.amount, 0);
//       const over = spent >= b.limit;
//       return { cat, over, spent, limit: b.limit };
//     });
//   }, [budgets, transactions]);

//   return (
//     <div className="page-enter">
//       <div className="page-header">
//         <div>
//           <div className="page-title">Dashboard</div>
//           <div className="page-subtitle">Your financial overview</div>
//         </div>
//         <button className="fab" onClick={() => setModal(true)}>
//           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
//           Add Transaction
//         </button>
//       </div>

//       {alerts.map((a, i) => (
//         <div key={i} className={`alert ${a.over ? "error" : "warn"}`}>
//           <span className="alert-text">
//             {a.over ? "Overspent" : "Near limit"} on <strong>{a.cat.label}</strong> — {fmt(a.spent)} of {fmt(a.limit)} budget used
//           </span>
//         </div>
//       ))}

//       <div className="stat-grid">
//         <div className="stat-card blue">
//           <div className="stat-icon blue">
//             <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
//           </div>
//           <div className="stat-label">Net Balance</div>
//           <div className={`stat-value ${balance >= 0 ? "green" : "red"}`}>{fmt(Math.abs(balance))}</div>
//           <div className="stat-change">{balance >= 0 ? "Positive" : "Negative"} balance</div>
//         </div>
//         <div className="stat-card green">
//           <div className="stat-icon green">
//             <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
//           </div>
//           <div className="stat-label">Total Income</div>
//           <div className="stat-value green">{fmt(income)}</div>
//           <div className="stat-change up">↑ This month</div>
//         </div>
//         <div className="stat-card red">
//           <div className="stat-icon red">
//             <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
//           </div>
//           <div className="stat-label">Total Expenses</div>
//           <div className="stat-value red">{fmt(expense)}</div>
//           <div className="stat-change down">↓ This month</div>
//         </div>
//         <div className="stat-card yellow">
//           <div className="stat-icon yellow">
//             <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
//           </div>
//           <div className="stat-label">Savings</div>
//           <div className="stat-value">{fmt(savings)}</div>
//           <div className="stat-change">{income > 0 ? Math.round((savings / income) * 100) : 0}% savings rate</div>
//         </div>
//       </div>

//       <div className="dash-grid">
//         <div className="dash-col">
//           <div className="card">
//             <div className="card-title">Monthly Overview — Income vs Expenses</div>
//             <div style={{ display: "flex", gap: 16, marginBottom: 10 }}>
//               <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "var(--text-2)" }}>
//                 <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--accent)", display: "inline-block" }} /> Income
//               </span>
//               <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "var(--text-2)" }}>
//                 <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--red)", display: "inline-block", opacity: .7 }} /> Expenses
//               </span>
//             </div>
//             <BarChart data={barData} />
//           </div>

//           <div className="card">
//             <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//               Recent Transactions
//             </div>
//             <div className="txn-list">
//               {recent.length === 0 && <div className="empty"><div className="empty-icon">💸</div><div className="empty-text">No transactions yet</div></div>}
//               {recent.map(t => {
//                 const cat = getCat(t.category);
//                 return (
//                   <div className="txn-item" key={t.id}>
//                     {/* <div className="txn-icon" style={{ background: cat.color + "22" }}>{cat.emoji}</div> */}
//                     <div className="txn-icon" style={{ background: cat.color + "22" }}>
//                         {cat.icon
//                           ? <img src={cat.icon} alt={cat.label} width={18} height={18} />
//                           : cat.emoji
//                         }
//                     </div>

//                     <div className="txn-details">
//                       <div className="txn-name">{t.note || cat.label}</div>
//                       <div className="txn-cat">{cat.label} · {t.date}</div>
//                     </div>
//                     <div>
//                       <div className={`txn-amount ${t.type}`}>{t.type === "income" ? "+" : "−"}{fmt(t.amount)}</div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         <div className="dash-col">
//           <div className="card">
//             <div className="card-title">Expenses by Category</div>
//             <PieChart data={catData} />
//           </div>

//           <div className="card">
//             <div className="card-title">Budget Status</div>
//             {budgets.slice(0, 4).map(b => {
//               const cat = getCat(b.category);
//               const spent = transactions.filter(t => t.type === "expense" && t.category === b.category).reduce((s, t) => s + t.amount, 0);
//               const pct = Math.min((spent / b.limit) * 100, 100);
//               const cls = pct >= 100 ? "over" : pct >= 80 ? "warn" : "ok";
//               return (
//                 <div className="budget-item" key={b.id}>
//                   <div className="budget-header">
//                     <span className="budget-cat">{cat.emoji} {cat.label}</span>
//                     <span className="budget-vals">{fmt(spent)} / {fmt(b.limit)}</span>
//                   </div>
//                   <div className="budget-bar">
//                     <div className={`budget-fill ${cls}`} style={{ width: `${pct}%` }} />
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       </div>

//       {modal && <TxnModal onSave={onAdd} onClose={() => setModal(false)} />}
//     </div>
//   );
// }


import { useMemo } from "react";
import { fmt, getCat, categoryTotals, monthlyData, MONTHS } from "../data";
import TxnModal from "./TxnModal";
import { useState } from "react";

const PIE_COLORS = ["#2d6a4f","#e76f51","#457b9d","#9b5de5","#f72585","#e9c46a","#4cc9f0"];

const isThisMonth = (dateStr) => {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
};

function PieChart({ data }) {
  const total = data.reduce((s, d) => s + d.total, 0);
  if (!total) return <div className="empty"><div className="empty-icon"></div><div className="empty-text">No expense data</div></div>;

  let offset = 0;
  const R = 48; const cx = 60; const cy = 60;
  const segments = data.slice(0, 7).map((d, i) => {
    const pct = d.total / total;
    const angle = pct * 2 * Math.PI;
    const x1 = cx + R * Math.sin(offset);
    const y1 = cy - R * Math.cos(offset);
    offset += angle;
    const x2 = cx + R * Math.sin(offset);
    const y2 = cy - R * Math.cos(offset);
    const large = pct > 0.5 ? 1 : 0;
    return { ...d, path: `M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} Z`, color: PIE_COLORS[i] || "#adb5bd", pct };
  });

  return (
    <div className="pie-wrap">
      <svg width="120" height="120" viewBox="0 0 120 120" style={{ flexShrink: 0 }}>
        {segments.map((s, i) => (
          <path key={i} d={s.path} fill={s.color} opacity=".85" stroke="var(--surface)" strokeWidth="2" />
        ))}
        <circle cx="60" cy="60" r="28" fill="var(--surface)" />
        <text x="60" y="58" textAnchor="middle" fontSize="9" fill="var(--text-3)" fontFamily="DM Sans">Total</text>
        <text x="60" y="70" textAnchor="middle" fontSize="8" fill="var(--text)" fontWeight="600" fontFamily="DM Mono">
          {fmt(total).replace("₹", "₹")}
        </text>
      </svg>
      <div className="pie-legend">
        {segments.map((s, i) => (
          <div className="legend-item" key={i}>
            <div className="legend-dot" style={{ background: s.color }} />
            <span className="legend-name">{s.label}</span>
            <span className="legend-val">{Math.round(s.pct * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.flatMap(d => [d.income, d.expense]), 1);
  return (
    <div className="bar-chart">
      {data.map((d, i) => (
        <div key={i} className="bar-col">
          <div className="bar-pair">
            <div className="bar income" style={{ height: `${(d.income / max) * 100}%` }} title={`Income: ${fmt(d.income)}`} />
            <div className="bar expense" style={{ height: `${(d.expense / max) * 100}%` }} title={`Expense: ${fmt(d.expense)}`} />
          </div>
          <div className="bar-label">{d.month}</div>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage({ transactions, budgets, onAdd }) {
  const [modal, setModal] = useState(false);

  const income  = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
  const expense = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
  const balance = income - expense;
  const savings = Math.max(0, balance);
  const catData = useMemo(() => categoryTotals(transactions), [transactions]);
  const barData = useMemo(() => monthlyData(transactions), [transactions]);

  const recent = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const alerts = useMemo(() => {
    return budgets.filter(b => {
      const spent = transactions.filter(t => t.type === "expense" && t.category === b.category && isThisMonth(t.date)).reduce((s, t) => s + t.amount, 0);
      return spent >= b.limit * 0.8;
    }).map(b => {
      const cat = getCat(b.category);
      const spent = transactions.filter(t => t.type === "expense" && t.category === b.category && isThisMonth(t.date)).reduce((s, t) => s + t.amount, 0);
      const over = spent >= b.limit;
      return { cat, over, spent, limit: b.limit };
    });
  }, [budgets, transactions]);

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Your financial overview</div>
        </div>
        <button className="fab" onClick={() => setModal(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Transaction
        </button>
      </div>

      {alerts.map((a, i) => (
        <div key={i} className={`alert ${a.over ? "error" : "warn"}`}>
          <span className="alert-text">
            {a.over ? "Overspent" : "Near limit"} on <strong>{a.cat.label}</strong> — {fmt(a.spent)} of {fmt(a.limit)} budget used
          </span>
        </div>
      ))}

      <div className="stat-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
          </div>
          <div className="stat-label">Net Balance</div>
          <div className={`stat-value ${balance >= 0 ? "green" : "red"}`}>{fmt(Math.abs(balance))}</div>
          <div className="stat-change">{balance >= 0 ? "Positive" : "Negative"} balance</div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          </div>
          <div className="stat-label">Total Income</div>
          <div className="stat-value green">{fmt(income)}</div>
          <div className="stat-change up">↑ This month</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon red">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
          </div>
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value red">{fmt(expense)}</div>
          <div className="stat-change down">↓ This month</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-icon yellow">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <div className="stat-label">Savings</div>
          <div className="stat-value">{fmt(savings)}</div>
          <div className="stat-change">{income > 0 ? Math.round((savings / income) * 100) : 0}% savings rate</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-col">
          <div className="card">
            <div className="card-title">Monthly Overview — Income vs Expenses</div>
            <div style={{ display: "flex", gap: 16, marginBottom: 10 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "var(--text-2)" }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--accent)", display: "inline-block" }} /> Income
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".75rem", color: "var(--text-2)" }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: "var(--red)", display: "inline-block", opacity: .7 }} /> Expenses
              </span>
            </div>
            <BarChart data={barData} />
          </div>

          <div className="card">
            <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              Recent Transactions
            </div>
            <div className="txn-list">
              {recent.length === 0 && <div className="empty"><div className="empty-icon">💸</div><div className="empty-text">No transactions yet</div></div>}
              {recent.map(t => {
                const cat = getCat(t.category);
                return (
                  <div className="txn-item" key={t.id}>
                    {/* <div className="txn-icon" style={{ background: cat.color + "22" }}>{cat.emoji}</div> */}
                    <div className="txn-icon" style={{ background: cat.color + "22" }}>
                        {cat.icon
                          ? <img src={cat.icon} alt={cat.label} width={18} height={18} />
                          : cat.emoji
                        }
                    </div>

                    <div className="txn-details">
                      <div className="txn-name">{t.note || cat.label}</div>
                      <div className="txn-cat">{cat.label} · {t.date}</div>
                    </div>
                    <div>
                      <div className={`txn-amount ${t.type}`}>{t.type === "income" ? "+" : "−"}{fmt(t.amount)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="dash-col">
          <div className="card">
            <div className="card-title">Expenses by Category</div>
            <PieChart data={catData} />
          </div>

          <div className="card">
            <div className="card-title">Budget Status</div>
            {budgets.slice(0, 4).map(b => {
              const cat = getCat(b.category);
              const spent = transactions.filter(t => t.type === "expense" && t.category === b.category && isThisMonth(t.date)).reduce((s, t) => s + t.amount, 0);
              const pct = Math.min((spent / b.limit) * 100, 100);
              const cls = pct >= 100 ? "over" : pct >= 80 ? "warn" : "ok";
              return (
                <div className="budget-item" key={b.id}>
                  <div className="budget-header">
                    <span className="budget-cat">{cat.emoji} {cat.label}</span>
                    <span className="budget-vals">{fmt(spent)} / {fmt(b.limit)}</span>
                  </div>
                  <div className="budget-bar">
                    <div className={`budget-fill ${cls}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {modal && <TxnModal onSave={onAdd} onClose={() => setModal(false)} />}
    </div>
  );
}