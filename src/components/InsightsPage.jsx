import { useState, useEffect, useMemo } from "react";
import { fetchForecast ,fetchCategoryForecast} from "../data";
import { fmt, getCat, categoryTotals, monthlyData } from "../data";

// --- Smart insight generation (rules-based, runs on client over live transaction data) ---
function generateInsights(transactions, barData, catData, forecast) {
  const insights = [];

  const monthsWithExpense = barData.filter(d => d.expense > 0);
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;



  // 1. Savings rate
  if (income > 0) {
    if (savingsRate >= 20) {
      insights.push({ type: "positive", icon: "", text: `Great job! Your savings rate of ${savingsRate}% is higher than the recommended 20%.` });
    } else if (savingsRate >= 0) {
      insights.push({ type: "warning", icon: "", text: `Your savings rate is ${savingsRate}%, below the recommended 20%. Small cuts to your top category could help.` });
    } else {
      insights.push({ type: "danger", icon: "", text: `You spent more than you earned this period (${savingsRate}% savings rate). Consider reviewing recent expenses.` });
    }
  }

  // 2. Month-over-month expense change
  if (monthsWithExpense.length >= 2) {
    const last = monthsWithExpense[monthsWithExpense.length - 1];
    const prev = monthsWithExpense[monthsWithExpense.length - 2];
    if (prev.expense > 0) {
      const pctChange = Math.round(((last.expense - prev.expense) / prev.expense) * 100);
      if (Math.abs(pctChange) >= 15) {
        insights.push({
          type: pctChange > 0 ? "warning" : "positive",
          icon: pctChange > 0 ? "" : "",
          text: `Your spending ${pctChange > 0 ? "increased" : "decreased"} by ${Math.abs(pctChange)}% from ${prev.month} to ${last.month}.`,
        });
      }
    }
  }

  // 3. Category concentration
  const totalExpense = catData.reduce((s, c) => s + c.total, 0);
  if (catData.length > 0 && totalExpense > 0) {
    const top = catData[0];
    const topPct = Math.round((top.total / totalExpense) * 100);
    if (topPct >= 35) {
      insights.push({ type: "warning", icon: "", text: `${top.label} makes up ${topPct}% of your total spending — your most concentrated category.` });
    }
  }

  // 4. Category spike vs its own average
  if (transactions.length > 0) {
    const byCat = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      byCat[t.category] = byCat[t.category] || {};
      byCat[t.category][key] = (byCat[t.category][key] || 0) + t.amount;
    });
    Object.entries(byCat).forEach(([catId, months]) => {
      const vals = Object.values(months);
      if (vals.length >= 3) {
        const latest = vals[vals.length - 1];
        const avgPrior = vals.slice(0, -1).reduce((s, v) => s + v, 0) / (vals.length - 1);
        if (avgPrior > 0 && latest > avgPrior * 1.5) {
          const cat = getCat(catId);
          insights.push({ type: "warning", icon: "", text: `${cat.label} spending this month is ${Math.round((latest / avgPrior - 1) * 100)}% above its usual average.` });
        }
      }
    });
  }

  // 5. Forecast-based insight
  if (forecast?.predicted_next_month != null) {
    const avgRecent = monthsWithExpense.slice(-3).reduce((s, d) => s + d.expense, 0) / Math.min(3, monthsWithExpense.length || 1);
    if (avgRecent > 0) {
      const diffPct = Math.round((forecast.predicted_next_month / avgRecent - 1) * 100);
      if (Math.abs(diffPct) >= 10) {
        insights.push({
          type: diffPct > 0 ? "warning" : "positive",
          icon: diffPct > 0 ? "" : "",
          text: `Next month's predicted spend (${fmt(Math.round(forecast.predicted_next_month))}) is ${Math.abs(diffPct)}% ${diffPct > 0 ? "higher" : "lower"} than your recent average.`,
        });
      } else {
        insights.push({ type: "info", icon: "", text: `Next month's spending is predicted to stay roughly steady at ${fmt(Math.round(forecast.predicted_next_month))}.` });
      }
    }
  }

  // 6. Largest single transaction
  const expenses = transactions.filter(t => t.type === "expense");
  if (expenses.length >= 3) {
    const sorted = [...expenses].sort((a, b) => b.amount - a.amount);
    const largest = sorted[0];
    const avg = expenses.reduce((s, t) => s + t.amount, 0) / expenses.length;
    if (largest.amount > avg * 3) {
      const cat = getCat(largest.category);
      insights.push({ type: "info", icon: "", text: `Your largest single expense was ${fmt(largest.amount)} on ${cat.label} — well above your average transaction.` });
    }
  }

  if (insights.length === 0) {
    insights.push({ type: "info", icon: "", text: "Add more transactions across a few months to unlock personalized insights." });
  }

  return insights;
}

const TYPE_STYLES = {
  positive: { bg: "var(--accent-light)", color: "var(--accent)" },
  warning:  { bg: "#f8f6ecff", color: "#efece3ff" },
  danger:   { bg: "var(--red-light)", color: "var(--red)" },
  info:     { bg: "#dbe3eeff", color: "#ced5e2ff" },
};

export default function InsightsPage({ transactions }) {
  const catData = useMemo(() => categoryTotals(transactions), [transactions]);
  const barData = useMemo(() => monthlyData(transactions), [transactions]);

  const [forecast, setForecast] = useState(null);
  const [forecastError, setForecastError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setForecastError(null);
    fetchForecast(transactions)
      .then((data) => {
        setForecast(data);
        setLoading(false);
      })
      .catch((err) => {
        setForecastError(err.message);
        setForecast(null);
        setLoading(false);
      });
  }, [transactions]);

  const [categoryForecast, setCategoryForecast] = useState(null);
const [categoryForecastError, setCategoryForecastError] = useState(null);
const [categoryLoading, setCategoryLoading] = useState(true);

useEffect(() => {
  setCategoryLoading(true);
  setCategoryForecastError(null);
  fetchCategoryForecast(transactions)
    .then((data) => {
      setCategoryForecast(data);
      setCategoryLoading(false);
    })
    .catch((err) => {
      setCategoryForecastError(err.message);
      setCategoryForecast(null);
      setCategoryLoading(false);
    });
}, [transactions]);

  const insights = useMemo(
    () => generateInsights(transactions, barData, catData, forecast),
    [transactions, barData, catData, forecast]
  );

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <div className="page-title">Insights</div>
          <div className="page-subtitle">AI-powered predictions and smart observations about your money</div>
        </div>
      </div>

      {/* Forecast card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title">Next Month Forecast</div>
        {loading ? (
          <div className="empty">
            <div className="empty-icon"></div>
            <div className="empty-text">Running the forecast model…</div>
          </div>
        ) : forecastError ? (
          <div className="empty">
            <div className="empty-icon"></div>
            <div className="empty-text">{forecastError}</div>
          </div>
        ) : forecast?.predicted_next_month != null ? (
          <>
            <div className="stat-value" style={{ fontSize: "2rem" }}>{fmt(Math.round(forecast.predicted_next_month))}</div>
            <div className="stat-change">
              {forecast.trend_slope > 0 ? " Trending up" : forecast.trend_slope < 0 ? " Trending down" : "Flat trend"}
              {" · based on "}{forecast.history.length} months. 
            </div>
            {forecast.history?.length > 0 && (
              <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                {forecast.history.map((h, i) => (
                  <div key={i} style={{ flex: 1, minWidth: 90, textAlign: "center", padding: "8px 4px", borderRadius: 6, background: "var(--surface-2, #f3f3f3)" }}>
                    <div style={{ fontSize: ".65rem", color: "var(--text-3)" }}>{h.month}</div>
                    <div style={{ fontSize: "1.05rem", fontWeight: 700, whiteSpace: "nowrap"}}>{fmt(h.total)}</div>
                  </div>
                ))}
                <div style={{ flex: 1, minWidth: 90, textAlign: "center", padding: "8px 4px", borderRadius: 6, background: "var(--accent-light)" }}>
                  <div style={{ fontSize: ".65rem", color: "var(--accent)" }}>Predicted</div>
                  <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--accent)" , whiteSpace: "nowrap" }}>{fmt(Math.round(forecast.predicted_next_month))}</div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty">
            <div className="empty-icon"></div>
            <div className="empty-text">No forecast available yet</div>
          </div>
        )}
      </div>

      {/* Category-wise forecast */}
<div className="card" style={{ marginBottom: 20 }}>
  <div className="card-title">Forecast by Category</div>
  {categoryLoading ? (
    <div className="empty">
      <div className="empty-icon"></div>
      <div className="empty-text">Running per-category forecasts…</div>
    </div>
  ) : categoryForecastError ? (
    <div className="empty">
      <div className="empty-icon"></div>
      <div className="empty-text">{categoryForecastError}</div>
    </div>
  ) : categoryForecast?.categories && Object.keys(categoryForecast.categories).length > 0 ? (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {Object.entries(categoryForecast.categories).map(([catId, data]) => {
        const cat = getCat(catId);
        return (
          <div
            key={catId}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 14px",
              borderRadius: 10,
              background: "var(--surface-2, #f3f2ee)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img src={cat.icon} alt="" style={{ width: 22, height: 22 }} />
              <div>
                <div style={{ fontSize: ".85rem", fontWeight: 600 }}>{cat.label}</div>
                <div style={{ fontSize: ".7rem", color: "var(--text-3)" }}>
                  {data.method === "average"
                    ? "based on limited history"
                    : data.trend_slope > 0
                    ? "trending up"
                    : data.trend_slope < 0
                    ? "trending down"
                    : "flat trend"}
                </div>
              </div>
            </div>
            <div style={{ fontSize: "1rem", fontWeight: 700 }}>
              {fmt(Math.round(data.predicted_next_month))}
            </div>
          </div>
        );
      })}
    </div>
  ) : (
    <div className="empty">
      <div className="empty-icon"></div>
      <div className="empty-text">No category forecast available yet</div>
    </div>
  )}
</div>

      {/* Smart insights */}
      <div className="card">
        <div className="card-title">Smart Insights</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {insights.map((ins, i) => {
            const style = { bg: "var(--surface-2, #f3f2ee)" };
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: style.bg,
                }}
              >
                <span style={{ fontSize: "1.1rem", lineHeight: 1 }}>{ins.icon}</span>
                <span style={{ fontSize: ".85rem", color: "var(--text)", lineHeight: 1.4 }}>{ins.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}



// import { useState, useEffect, useMemo } from "react";
// import { fetchForecast ,fetchCategoryForecast} from "../data";
// import { fmt, getCat, categoryTotals, monthlyData } from "../data";

// // --- Smart insight generation (rules-based, runs on client over live transaction data) ---
// function generateInsights(transactions, barData, catData, forecast) {
//   const insights = [];

//   const monthsWithExpense = barData.filter(d => d.expense > 0);
//   const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
//   const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
//   const savingsRate = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;



//   // 1. Savings rate
//   if (income > 0) {
//     if (savingsRate >= 20) {
//       insights.push({ type: "positive", icon: "", text: `Great job! Your savings rate of ${savingsRate}% is higher than the recommended 20%.` });
//     } else if (savingsRate >= 0) {
//       insights.push({ type: "warning", icon: "", text: `Your savings rate is ${savingsRate}%, below the recommended 20%. Small cuts to your top category could help.` });
//     } else {
//       insights.push({ type: "danger", icon: "", text: `You spent more than you earned this period (${savingsRate}% savings rate). Consider reviewing recent expenses.` });
//     }
//   }

//   // 2. Month-over-month expense change
//   if (monthsWithExpense.length >= 2) {
//     const last = monthsWithExpense[monthsWithExpense.length - 1];
//     const prev = monthsWithExpense[monthsWithExpense.length - 2];
//     if (prev.expense > 0) {
//       const pctChange = Math.round(((last.expense - prev.expense) / prev.expense) * 100);
//       if (Math.abs(pctChange) >= 15) {
//         insights.push({
//           type: pctChange > 0 ? "warning" : "positive",
//           icon: pctChange > 0 ? "" : "",
//           text: `Your spending ${pctChange > 0 ? "increased" : "decreased"} by ${Math.abs(pctChange)}% from ${prev.month} to ${last.month}.`,
//         });
//       }
//     }
//   }

//   // 3. Category concentration
//   const totalExpense = catData.reduce((s, c) => s + c.total, 0);
//   if (catData.length > 0 && totalExpense > 0) {
//     catData.forEach((c, idx) => {
//       const pct = Math.round((c.total / totalExpense) * 100);
//       if (pct >= 15) {
//         insights.push({
//           type: idx === 0 ? "warning" : "info",
//           icon: "",
//           text: idx === 0
//             ? `${c.label} makes up ${pct}% of your total spending — your most concentrated category.`
//             : `${c.label} makes up ${pct}% of your total spending.`,
//         });
//       }
//     });
//   }

//   // 5. Forecast-based insight
//   if (forecast?.predicted_next_month != null) {
//     const avgRecent = monthsWithExpense.slice(-3).reduce((s, d) => s + d.expense, 0) / Math.min(3, monthsWithExpense.length || 1);
//     if (avgRecent > 0) {
//       const diffPct = Math.round((forecast.predicted_next_month / avgRecent - 1) * 100);
//       if (Math.abs(diffPct) >= 10) {
//         insights.push({
//           type: diffPct > 0 ? "warning" : "positive",
//           icon: diffPct > 0 ? "" : "",
//           text: `Next month's predicted spend (${fmt(Math.round(forecast.predicted_next_month))}) is ${Math.abs(diffPct)}% ${diffPct > 0 ? "higher" : "lower"} than your recent average.`,
//         });
//       } else {
//         insights.push({ type: "info", icon: "", text: `Next month's spending is predicted to stay roughly steady at ${fmt(Math.round(forecast.predicted_next_month))}.` });
//       }
//     }
//   }

//   // 6. Largest single transaction
//   const expenses = transactions.filter(t => t.type === "expense");
//   if (expenses.length >= 3) {
//     const sorted = [...expenses].sort((a, b) => b.amount - a.amount);
//     const largest = sorted[0];
//     const avg = expenses.reduce((s, t) => s + t.amount, 0) / expenses.length;
//     if (largest.amount > avg * 3) {
//       const cat = getCat(largest.category);
//       insights.push({ type: "info", icon: "", text: `Your largest single expense was ${fmt(largest.amount)} on ${cat.label} — well above your average transaction.` });
//     }
//   }

//   if (insights.length === 0) {
//     insights.push({ type: "info", icon: "", text: "Add more transactions across a few months to unlock personalized insights." });
//   }

//   return insights;
// }

// const TYPE_STYLES = {
//   positive: { bg: "var(--accent-light)", color: "var(--accent)" },
//   warning:  { bg: "#f8f6ecff", color: "#efece3ff" },
//   danger:   { bg: "var(--red-light)", color: "var(--red)" },
//   info:     { bg: "#dbe3eeff", color: "#ced5e2ff" },
// };

// export default function InsightsPage({ transactions }) {
//   const catData = useMemo(() => categoryTotals(transactions), [transactions]);
//   const barData = useMemo(() => monthlyData(transactions), [transactions]);

//   const [forecast, setForecast] = useState(null);
//   const [forecastError, setForecastError] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     setLoading(true);
//     setForecastError(null);
//     fetchForecast(transactions)
//       .then((data) => {
//         setForecast(data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         setForecastError(err.message);
//         setForecast(null);
//         setLoading(false);
//       });
//   }, [transactions]);

//   const [categoryForecast, setCategoryForecast] = useState(null);
// const [categoryForecastError, setCategoryForecastError] = useState(null);
// const [categoryLoading, setCategoryLoading] = useState(true);

// useEffect(() => {
//   setCategoryLoading(true);
//   setCategoryForecastError(null);
//   fetchCategoryForecast(transactions)
//     .then((data) => {
//       setCategoryForecast(data);
//       setCategoryLoading(false);
//     })
//     .catch((err) => {
//       setCategoryForecastError(err.message);
//       setCategoryForecast(null);
//       setCategoryLoading(false);
//     });
// }, [transactions]);

//   const insights = useMemo(
//     () => generateInsights(transactions, barData, catData, forecast),
//     [transactions, barData, catData, forecast]
//   );

//   return (
//     <div className="page-enter">
//       <div className="page-header">
//         <div>
//           <div className="page-title">Insights</div>
//           <div className="page-subtitle">AI-powered predictions and smart observations about your money</div>
//         </div>
//       </div>

//       {/* Forecast card */}
//       <div className="card" style={{ marginBottom: 20 }}>
//         <div className="card-title">Next Month Forecast</div>
//         {loading ? (
//           <div className="empty">
//             <div className="empty-icon"></div>
//             <div className="empty-text">Running the forecast model…</div>
//           </div>
//         ) : forecastError ? (
//           <div className="empty">
//             <div className="empty-icon"></div>
//             <div className="empty-text">{forecastError}</div>
//           </div>
//         ) : forecast?.predicted_next_month != null ? (
//           <>
//             <div className="stat-value" style={{ fontSize: "2rem" }}>{fmt(Math.round(forecast.predicted_next_month))}</div>
//             <div className="stat-change">
//               {forecast.trend_slope > 0 ? " Trending up" : forecast.trend_slope < 0 ? " Trending down" : "Flat trend"}
//               {" · based on "}{forecast.history.length} months. 
//             </div>
//             {forecast.history?.length > 0 && (
//               <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
//                 {forecast.history.map((h, i) => (
//                   <div key={i} style={{ flex: 1, minWidth: 70, textAlign: "center", padding: "8px 4px", borderRadius: 6, background: "var(--surface-2, #f3f3f3)" }}>
//                     <div style={{ fontSize: ".65rem", color: "var(--text-3)" }}>{h.month}</div>
//                     <div style={{ fontSize: "1.05rem", fontWeight: 700 }}>{fmt(h.total)}</div>
//                   </div>
//                 ))}
//                 <div style={{ flex: 1, minWidth: 70, textAlign: "center", padding: "8px 4px", borderRadius: 6, background: "var(--accent-light)" }}>
//                   <div style={{ fontSize: ".65rem", color: "var(--accent)" }}>Predicted</div>
//                   <div style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--accent)" }}>{fmt(Math.round(forecast.predicted_next_month))}</div>
//                 </div>
//               </div>
//             )}
//           </>
//         ) : (
//           <div className="empty">
//             <div className="empty-icon"></div>
//             <div className="empty-text">No forecast available yet</div>
//           </div>
//         )}
//       </div>

//       {/* Category-wise forecast */}
// <div className="card" style={{ marginBottom: 20 }}>
//   <div className="card-title">Forecast by Category</div>
//   {categoryLoading ? (
//     <div className="empty">
//       <div className="empty-icon"></div>
//       <div className="empty-text">Running per-category forecasts…</div>
//     </div>
//   ) : categoryForecastError ? (
//     <div className="empty">
//       <div className="empty-icon"></div>
//       <div className="empty-text">{categoryForecastError}</div>
//     </div>
//   ) : categoryForecast?.categories && Object.keys(categoryForecast.categories).length > 0 ? (
//     <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
//       {Object.entries(categoryForecast.categories).map(([catId, data]) => {
//         const cat = getCat(catId);
//         return (
//           <div
//             key={catId}
//             style={{
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "space-between",
//               padding: "12px 14px",
//               borderRadius: 10,
//               background: "var(--surface-2, #f3f2ee)",
//             }}
//           >
//             <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
//               <img src={cat.icon} alt="" style={{ width: 22, height: 22 }} />
//               <div>
//                 <div style={{ fontSize: ".85rem", fontWeight: 600 }}>{cat.label}</div>
//                 <div style={{ fontSize: ".7rem", color: "var(--text-3)" }}>
//                   {data.method === "average"
//                     ? "based on limited history"
//                     : data.trend_slope > 0
//                     ? "trending up"
//                     : data.trend_slope < 0
//                     ? "trending down"
//                     : "flat trend"}
//                 </div>
//               </div>
//             </div>
//             <div style={{ fontSize: "1rem", fontWeight: 700 }}>
//               {fmt(Math.round(data.predicted_next_month))}
//             </div>
//           </div>
//         );
//       })}
//     </div>
//   ) : (
//     <div className="empty">
//       <div className="empty-icon"></div>
//       <div className="empty-text">No category forecast available yet</div>
//     </div>
//   )}
// </div>

//       {/* Smart insights */}
//       <div className="card">
//         <div className="card-title">Smart Insights</div>
//         <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
//           {insights.map((ins, i) => {
//             const style = { bg: "var(--surface-2, #f3f2ee)" };
//             return (
//               <div
//                 key={i}
//                 style={{
//                   display: "flex",
//                   alignItems: "flex-start",
//                   gap: 10,
//                   padding: "12px 14px",
//                   borderRadius: 10,
//                   background: style.bg,
//                 }}
//               >
//                 <span style={{ fontSize: "1.1rem", lineHeight: 1 }}>{ins.icon}</span>
//                 <span style={{ fontSize: ".85rem", color: "var(--text)", lineHeight: 1.4 }}>{ins.text}</span>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </div>
//   );
// }