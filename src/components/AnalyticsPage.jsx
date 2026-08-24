// import { useState, useEffect } from "react";
// import { useMemo } from "react";
// import { fmt, getCat, categoryTotals, monthlyData } from "../data";

// const PIE_COLORS = ["#2d6a4f","#e76f51","#457b9d","#9b5de5","#f72585","#e9c46a","#4cc9f0","#adb5bd"];

// export default function AnalyticsPage({ transactions }) {
//   const income  = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
//   const expense = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
//   const catData = useMemo(() => categoryTotals(transactions), [transactions]);
//   const barData = useMemo(() => monthlyData(transactions), [transactions]);

//   // Savings trend
//   const savings = income - expense;
//   const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;
//   const avgMonthlyExpense = barData.reduce((s, d) => s + d.expense, 0) / barData.filter(d => d.expense > 0).length || 0;

//   // Pie
//   const pieTotal = catData.reduce((s, d) => s + d.total, 0);
//   let pieOffset = 0;
//   const R = 60; const cx = 75; const cy = 75;
//   const segments = catData.slice(0, 8).map((d, i) => {
//     const pct = d.total / pieTotal;
//     const angle = pct * 2 * Math.PI;
//     const x1 = cx + R * Math.sin(pieOffset);
//     const y1 = cy - R * Math.cos(pieOffset);
//     pieOffset += angle;
//     const x2 = cx + R * Math.sin(pieOffset);
//     const y2 = cy - R * Math.cos(pieOffset);
//     const large = pct > 0.5 ? 1 : 0;
//     return { ...d, path: `M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} Z`, color: PIE_COLORS[i], pct };
//   });

//   const maxBar = Math.max(...barData.flatMap(d => [d.income, d.expense]), 1);

//   const topExpenses = [...transactions].filter(t => t.type === "expense").sort((a, b) => b.amount - a.amount).slice(0, 5);


//   return (
//     <div className="page-enter">
//       <div className="page-header">
//         <div>
//           <div className="page-title">Analytics</div>
//           <div className="page-subtitle">Insights into your spending patterns</div>
//         </div>
//       </div>

//       {/* KPI Row */}
//       <div className="stat-grid" style={{ marginBottom: 24 }}>
//         <div className="stat-card blue">
//           <div className="stat-label">Savings Rate</div>
//           <div className="stat-value" style={{ color: savingsRate >= 20 ? "var(--accent)" : savingsRate >= 10 ? "#e9c46a" : "var(--red)" }}>{savingsRate}%</div>
//           <div className="stat-change">{savingsRate >= 20 ? " Great!" : savingsRate >= 10 ? "Good" : "Low"}</div>
//         </div>
//         <div className="stat-card green">
//           <div className="stat-label">Avg Monthly Expense</div>
//           <div className="stat-value">{fmt(Math.round(avgMonthlyExpense))}</div>
//           <div className="stat-change">Last 6 months</div>
//         </div>
//         <div className="stat-card red">
//           <div className="stat-label">Top Category</div>
//           {/* <div className="stat-value" style={{ fontSize: "1.2rem" }}>{catData[0] ? `${catData[0].emoji} ${catData[0].label}` : "—"}</div> */}
//           <div className="stat-value" style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: 6 }}>
//             {catData[0] ? (
//               <>
//                 {catData[0].icon
//                   ? <img src={catData[0].icon} alt={catData[0].label} width={18} height={18} style={{ filter: "invert(0.3)" }} />
//                   : catData[0].emoji
//                 }
//                 {catData[0].label}
//               </>
//             ) : "—"}
//           </div>
//           <div className="stat-change">{catData[0] ? fmt(catData[0].total) : "No data"}</div>
//         </div>
//         <div className="stat-card yellow">
//           <div className="stat-label">Total Transactions</div>
//           <div className="stat-value">{transactions.length}</div>
//           <div className="stat-change">{transactions.filter(t => t.type === "income").length} income, {transactions.filter(t => t.type === "expense").length} expense</div>
//         </div>
//       </div>

//       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
//         {/* Pie Chart */}
//         <div className="card">
//           <div className="card-title">Expense Breakdown</div>
//           {pieTotal === 0 ? (
//             <div className="empty"><div className="empty-icon">📊</div><div className="empty-text">No expense data</div></div>
//           ) : (
//             <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
//               <svg width="150" height="150" viewBox="0 0 150 150" style={{ flexShrink: 0 }}>
//                 {segments.map((s, i) => (
//                   <path key={i} d={s.path} fill={s.color} opacity=".85" stroke="var(--surface)" strokeWidth="2" />
//                 ))}
//                 <circle cx="75" cy="75" r="36" fill="var(--surface)" />
//                 <text x="75" y="71" textAnchor="middle" fontSize="10" fill="var(--text-3)" fontFamily="DM Sans">Expenses</text>
//                 <text x="75" y="84" textAnchor="middle" fontSize="9" fill="var(--text)" fontWeight="700" fontFamily="DM Mono">{fmt(pieTotal)}</text>
//               </svg>
//               <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
//                 {segments.map((s, i) => (
//                   <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
//                     <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
//                     <span style={{ fontSize: ".78rem", color: "var(--text-2)", flex: 1 }}>{s.emoji} {s.label}</span>
//                     <span style={{ fontSize: ".75rem", fontWeight: 600, fontFamily: "DM Mono" }}>{Math.round(s.pct * 100)}%</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>

      

//         {/* Monthly Bar */}
//         <div className="card">
//           <div className="card-title">6-Month Trends</div>
//           <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
//             <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".72rem", color: "var(--text-2)" }}>
//               <span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--accent)", display: "inline-block" }} /> Income
//             </span>
//             <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".72rem", color: "var(--text-2)" }}>
//               <span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--red)", display: "inline-block", opacity: .7 }} /> Expense
//             </span>
//           </div>
//           <div className="bar-chart" style={{ height: 140 }}>
//             {barData.map((d, i) => (
//               <div key={i} className="bar-col">
//                 <div className="bar-pair" style={{ height: 120 }}>
//                   <div className="bar income" style={{ height: `${(d.income / maxBar) * 100}%` }} title={`Income: ${fmt(d.income)}`} />
//                   <div className="bar expense" style={{ height: `${(d.expense / maxBar) * 100}%` }} title={`Expense: ${fmt(d.expense)}`} />
//                 </div>
//                 <div className="bar-label">{d.month}</div>
//               </div>
//             ))}
//           </div>

//           {/* Monthly net */}
//           <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
//             {barData.map((d, i) => {
//               const net = d.income - d.expense;
//               return (
//                 <div key={i} style={{ flex: 1, minWidth: 50, textAlign: "center", padding: "6px 4px", borderRadius: 6, background: net >= 0 ? "var(--accent-light)" : "var(--red-light)" }}>
//                   <div style={{ fontSize: ".65rem", color: "var(--text-3)" }}>{d.month}</div>
//                   <div style={{ fontSize: ".72rem", fontWeight: 600, color: net >= 0 ? "var(--accent)" : "var(--red)", fontFamily: "DM Mono" }}>
//                     {net >= 0 ? "+" : ""}{Math.round(net / 1000)}K
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </div>
//       </div>

//       {/* Category table + top expenses */}
//       <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
//         <div className="card">
//           <div className="card-title">Category Spending</div>
//           {catData.length === 0 ? (
//             <div className="empty"><div className="empty-icon">📦</div><div className="empty-text">No data</div></div>
//           ) : catData.map((c, i) => (
//             <div key={i} className="budget-item">
//               <div className="budget-header">
//                 {/* <span className="budget-cat">{c.emoji} {c.label}</span> */}
//                 <span className="budget-cat">
//                   {c.icon
//                      ? <img src={c.icon} alt={c.label} width={14} height={14} style={{ verticalAlign: "middle", marginRight: 4, filter: "invert(0.3)" }} />
//                      : c.emoji
//                   }
//                   {c.label}
//                 </span>

//                 <span className="budget-vals">{fmt(c.total)}</span>
//               </div>
//               <div className="budget-bar">
//                 <div className="budget-fill ok" style={{ width: `${(c.total / catData[0].total) * 100}%`, background: c.color, opacity: .8 }} />
//               </div>
//             </div>
//           ))}
//         </div>

//         <div className="card">
//           <div className="card-title">Largest Expenses</div>
//           {topExpenses.length === 0 ? (
//             <div className="empty"><div className="empty-icon">💸</div><div className="empty-text">No expenses yet</div></div>
//           ) : (
//             <div className="txn-list">
//               {topExpenses.map((t, i) => {
//                 const cat = getCat(t.category);
//                 return (
//                   <div className="txn-item" key={t.id}>
//                     {/* <div style={{ width: 28, height: 28, borderRadius: 6, background: cat.color + "22", display: "grid", placeItems: "center", fontSize: ".85rem", flexShrink: 0 }}>
//                       {cat.emoji}
//                     </div> */}
//                     <div className="txn-icon" style={{ background: cat.color + "22", width: 28, height: 28, borderRadius: 6 }}>
//                       {cat.icon
//                         ? <img src={cat.icon} alt={cat.label} width={16} height={16} />
//                         : cat.emoji
//                       }
//                     </div>
//                     <div className="txn-details">
//                       <div className="txn-name" style={{ fontSize: ".82rem" }}>{t.note || cat.label}</div>
//                       <div className="txn-cat">{t.date}</div>
//                     </div>
//                     <div className="txn-amount expense" style={{ fontSize: ".82rem" }}>−{fmt(t.amount)}</div>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import { useState, useEffect } from "react";
import { useMemo } from "react";
import { fmt, getCat, categoryTotals, monthlyData, monthlyCategoryData, CATEGORIES } from "../data";

const PIE_COLORS = ["#2d6a4f","#e76f51","#457b9d","#9b5de5","#f72585","#e9c46a","#4cc9f0","#adb5bd"];

export default function AnalyticsPage({ transactions }) {
  const income  = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
  const expense = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
  const catData = useMemo(() => categoryTotals(transactions), [transactions]);
  const barData = useMemo(() => monthlyData(transactions), [transactions]);
  const monthlyCatData = useMemo(() => monthlyCategoryData(transactions), [transactions]);

  // Savings trend
  const savings = income - expense;
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;
  const avgMonthlyExpense = barData.reduce((s, d) => s + d.expense, 0) / barData.filter(d => d.expense > 0).length || 0;

  // Pie
  const pieTotal = catData.reduce((s, d) => s + d.total, 0);
  let pieOffset = 0;
  const R = 60; const cx = 75; const cy = 75;
  const segments = catData.slice(0, 8).map((d, i) => {
    const pct = d.total / pieTotal;
    const angle = pct * 2 * Math.PI;
    const x1 = cx + R * Math.sin(pieOffset);
    const y1 = cy - R * Math.cos(pieOffset);
    pieOffset += angle;
    const x2 = cx + R * Math.sin(pieOffset);
    const y2 = cy - R * Math.cos(pieOffset);
    const large = pct > 0.5 ? 1 : 0;
    return { ...d, path: `M${cx},${cy} L${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} Z`, color: PIE_COLORS[i], pct };
  });

  const maxBar = Math.max(...barData.flatMap(d => [d.income, d.expense]), 1);

  const topExpenses = [...transactions].filter(t => t.type === "expense").sort((a, b) => b.amount - a.amount).slice(0, 5);





  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <div className="page-title">Analytics</div>
          <div className="page-subtitle">Insights into your spending patterns</div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card blue">
          <div className="stat-label">Savings Rate</div>
          <div className="stat-value" style={{ color: savingsRate >= 20 ? "var(--accent)" : savingsRate >= 10 ? "#e9c46a" : "var(--red)" }}>{savingsRate}%</div>
          <div className="stat-change">{savingsRate >= 20 ? " Great!" : savingsRate >= 10 ? "Good" : "Low"}</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Avg Monthly Expense</div>
          <div className="stat-value">{fmt(Math.round(avgMonthlyExpense))}</div>
          <div className="stat-change">Last 6 months</div>
        </div>
        <div className="stat-card red">
          <div className="stat-label">Top Category</div>
          {/* <div className="stat-value" style={{ fontSize: "1.2rem" }}>{catData[0] ? `${catData[0].emoji} ${catData[0].label}` : "—"}</div> */}
          <div className="stat-value" style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", gap: 6 }}>
            {catData[0] ? (
              <>
                {catData[0].icon
                  ? <img src={catData[0].icon} alt={catData[0].label} width={18} height={18} style={{ filter: "invert(0.3)" }} />
                  : catData[0].emoji
                }
                {catData[0].label}
              </>
            ) : "—"}
          </div>
          <div className="stat-change">{catData[0] ? fmt(catData[0].total) : "No data"}</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-label">Total Transactions</div>
          <div className="stat-value">{transactions.length}</div>
          <div className="stat-change">{transactions.filter(t => t.type === "income").length} income, {transactions.filter(t => t.type === "expense").length} expense</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        {/* Pie Chart */}
        <div className="card">
          <div className="card-title">Expense Breakdown</div>
          {pieTotal === 0 ? (
            <div className="empty"><div className="empty-icon">📊</div><div className="empty-text">No expense data</div></div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
              <svg width="150" height="150" viewBox="0 0 150 150" style={{ flexShrink: 0 }}>
                {segments.map((s, i) => (
                  <path key={i} d={s.path} fill={s.color} opacity=".85" stroke="var(--surface)" strokeWidth="2" />
                ))}
                <circle cx="75" cy="75" r="36" fill="var(--surface)" />
                <text x="75" y="71" textAnchor="middle" fontSize="10" fill="var(--text-3)" fontFamily="DM Sans">Expenses</text>
                <text x="75" y="84" textAnchor="middle" fontSize="9" fill="var(--text)" fontWeight="700" fontFamily="DM Mono">{fmt(pieTotal)}</text>
              </svg>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                {segments.map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, flexShrink: 0 }} />
                    <span style={{ fontSize: ".78rem", color: "var(--text-2)", flex: 1 }}>{s.emoji} {s.label}</span>
                    <span style={{ fontSize: ".75rem", fontWeight: 600, fontFamily: "DM Mono" }}>{Math.round(s.pct * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Monthly Bar */}
        <div className="card">
          <div className="card-title">6-Month Trends</div>
          <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".72rem", color: "var(--text-2)" }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--accent)", display: "inline-block" }} /> Income
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".72rem", color: "var(--text-2)" }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--red)", display: "inline-block", opacity: .7 }} /> Expense
            </span>
          </div>
          <div className="bar-chart" style={{ height: 140 }}>
            {barData.map((d, i) => (
              <div key={i} className="bar-col">
                <div className="bar-pair" style={{ height: 120 }}>
                  <div className="bar income" style={{ height: `${(d.income / maxBar) * 100}%` }} title={`Income: ${fmt(d.income)}`} />
                  <div className="bar expense" style={{ height: `${(d.expense / maxBar) * 100}%` }} title={`Expense: ${fmt(d.expense)}`} />
                </div>
                <div className="bar-label">{d.month}</div>
              </div>
            ))}
          </div>

          {/* Monthly net */}
          <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {barData.map((d, i) => {
              const net = d.income - d.expense;
              return (
                <div key={i} style={{ flex: 1, minWidth: 50, textAlign: "center", padding: "6px 4px", borderRadius: 6, background: net >= 0 ? "var(--accent-light)" : "var(--red-light)" }}>
                  <div style={{ fontSize: ".65rem", color: "var(--text-3)" }}>{d.month}</div>
                  <div style={{ fontSize: ".72rem", fontWeight: 600, color: net >= 0 ? "var(--accent)" : "var(--red)", fontFamily: "DM Mono" }}>
                    {net >= 0 ? "+" : ""}{Math.round(net / 1000)}K
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category table + top expenses */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card">
          <div className="card-title">Category Spending</div>
          {catData.length === 0 ? (
            <div className="empty"><div className="empty-icon">📦</div><div className="empty-text">No data</div></div>
          ) : catData.map((c, i) => (
            <div key={i} className="budget-item">
              <div className="budget-header">
                {/* <span className="budget-cat">{c.emoji} {c.label}</span> */}
                <span className="budget-cat">
                  {c.icon
                     ? <img src={c.icon} alt={c.label} width={14} height={14} style={{ verticalAlign: "middle", marginRight: 4, filter: "invert(0.3)" }} />
                     : c.emoji
                  }
                  {c.label}
                </span>

                <span className="budget-vals">{fmt(c.total)}</span>
              </div>
              <div className="budget-bar">
                <div className="budget-fill ok" style={{ width: `${(c.total / catData[0].total) * 100}%`, background: c.color, opacity: .8 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title">Largest Expenses</div>
          {topExpenses.length === 0 ? (
            <div className="empty"><div className="empty-icon">💸</div><div className="empty-text">No expenses yet</div></div>
          ) : (
            <div className="txn-list">
              {topExpenses.map((t, i) => {
                const cat = getCat(t.category);
                return (
                  <div className="txn-item" key={t.id}>
                    {/* <div style={{ width: 28, height: 28, borderRadius: 6, background: cat.color + "22", display: "grid", placeItems: "center", fontSize: ".85rem", flexShrink: 0 }}>
                      {cat.emoji}
                    </div> */}
                    <div className="txn-icon" style={{ background: cat.color + "22", width: 28, height: 28, borderRadius: 6 }}>
                      {cat.icon
                        ? <img src={cat.icon} alt={cat.label} width={16} height={16} />
                        : cat.emoji
                      }
                    </div>
                    <div className="txn-details">
                      <div className="txn-name" style={{ fontSize: ".82rem" }}>{t.note || cat.label}</div>
                      <div className="txn-cat">{t.date}</div>
                    </div>
                    <div className="txn-amount expense" style={{ fontSize: ".82rem" }}>−{fmt(t.amount)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Monthly spending flow — stacked bar chart by category */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-title">Monthly Spending Flow</div>
        {monthlyCatData.every(m => m.total === 0) ? (
          <div className="empty"><div className="empty-icon">📊</div><div className="empty-text">No expense data yet</div></div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end", height: 200, marginTop: 12 }}>
              {monthlyCatData.map((m, i) => {
                const maxTotal = Math.max(...monthlyCatData.map(mm => mm.total), 1);
                return (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div
                      style={{
                        width: "100%",
                        maxWidth: 46,
                        height: 160,
                        display: "flex",
                        flexDirection: "column-reverse",
                        borderRadius: 6,
                        overflow: "hidden",
                        background: "var(--surface-2, #f3f3f3)",
                      }}
                    >
                      {m.total > 0 && (
                        <div style={{ height: `${(m.total / maxTotal) * 100}%`, display: "flex", flexDirection: "column-reverse", width: "100%" }}>
                          {m.categories.map((c, j) => (
                            <div
                              key={j}
                              title={`${c.label}: ${fmt(c.total)}`}
                              style={{ height: `${(c.total / m.total) * 100}%`, background: c.color, opacity: .85 }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: ".7rem", color: "var(--text-3)", marginTop: 8 }}>{m.month}</div>
                  </div>
                );
              })}
            </div>

            {/* Legend — only categories that actually appear */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 18 }}>
              {CATEGORIES.filter(c => monthlyCatData.some(m => m.categories.some(mc => mc.id === c.id))).map(c => (
                <span key={c.id} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: ".72rem", color: "var(--text-2)" }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.color, display: "inline-block" }} />
                  {c.label}
                </span>
              ))}
            </div>

            {/* Highest-spend category called out per month */}
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 6 }}>
              {monthlyCatData.filter(m => m.topCategory).map((m, i) => (
                <div key={i} style={{ fontSize: ".78rem", color: "var(--text-2)" }}>
                  <strong style={{ color: "var(--text)" }}>{m.month}:</strong> highest spend on <strong style={{ color: "var(--text)" }}>{m.topCategory.label}</strong> ({fmt(m.topCategory.total)})
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}