// import dinnerIcon from "./components/icons/dinner.png"
// import transportationIcon from "./components/icons/transportation.png"
// import shoppingIcon from "./components/icons/shopping.png"
// import entertainmentIcon from "./components/icons/entertainment.png"
// import UtilitiesIcon from "./components/icons/Utilities.png"
// import healthIcon from "./components/icons/health.png"
// import educationIcon from "./components/icons/education.png"
// import salaryIcon from "./components/icons/salary.png"
// import freelancerIcon from "./components/icons/freelancer.png"
// import otherIcon from "./components/icons/other.png"

// export const CATEGORIES = [
//   { id: "food",        label: "Food & Dining",    icon : dinnerIcon, color: "#dde9dfff" },
//   { id: "transport",   label: "Transport",         icon : transportationIcon, color: "#ced9dfff" },
//   { id: "shopping",    label: "Shopping",          icon : shoppingIcon, color: "#cec5d9ff" },
//   { id: "bills",       label: "Bills & Utilities", icon : UtilitiesIcon, color: "#ece8deff" },
//   { id: "entertainment", label: "Entertainment",   icon : entertainmentIcon, color: "#e1cfd7ff" },
//   { id: "health",      label: "Health",            icon : healthIcon, color: "#e3ecefff" },
//   { id: "education",   label: "Education",         icon : educationIcon, color: "#cbd2dcff" },
//   { id: "salary",      label: "Salary",            icon : salaryIcon, color: "#c5d4ceff" },
//   { id: "freelance",   label: "Freelance",         icon : freelancerIcon, color: "#cad6d1ff" },
//   { id: "other",       label: "Other",             icon : otherIcon, color: "#adb5bd" },
// ];

// export const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES.at(-1);

// let idSeed = 100;
// export const genId = () => `t-${++idSeed}-${Date.now()}`;

// // const d = (days) => {
// //   const dt = new Date();
// //   dt.setDate(dt.getDate() - days);
// //   return dt.toISOString().split("T")[0];
// // };

// export const fmt = (n) =>{
// const currency = localStorage.getItem("pref_currency") || "Rs";
//   return currency + " " + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })
// };

// export const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// export const monthlyData = (transactions) => {
//   const now = new Date();
//   return Array.from({ length: 6 }, (_, i) => {
//     const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
//     const m = d.getMonth(); const y = d.getFullYear();
//     const month = MONTHS[m];
//     const txns = transactions.filter(t => {
//       const td = new Date(t.date);
//       return td.getMonth() === m && td.getFullYear() === y;
//     });
//     const income = txns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
//     const expense = txns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
//     return { month, income, expense };
//   });
// };

// export const categoryTotals = (transactions) => {
//   const map = {};
//   transactions.filter(t => t.type === "expense").forEach(t => {
//     map[t.category] = (map[t.category] || 0) + t.amount;
//   });
//   return Object.entries(map)
//     .map(([id, total]) => ({ ...getCat(id), total }))
//     .sort((a, b) => b.total - a.total);
// };


// const API_BASE = "http://127.0.0.1:8000/api"; // match core/urls.py prefix

// export async function fetchForecast(transactions) {
//   const res = await fetch(`${API_BASE}/forecast/`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ transactions }),
//   });
//   if (!res.ok) throw new Error("Failed to fetch forecast");
//   return res.json();
// }


// import dinnerIcon from "./components/icons/dinner.png"
// import transportationIcon from "./components/icons/transportation.png"
// import shoppingIcon from "./components/icons/shopping.png"
// import entertainmentIcon from "./components/icons/entertainment.png"
// import UtilitiesIcon from "./components/icons/Utilities.png"
// import healthIcon from "./components/icons/health.png"
// import educationIcon from "./components/icons/education.png"
// import salaryIcon from "./components/icons/salary.png"
// import freelancerIcon from "./components/icons/freelancer.png"
// import otherIcon from "./components/icons/other.png"

// export const CATEGORIES = [
//   { id: "food",        label: "Food & Dining",    icon : dinnerIcon, color: "#5bd869ff" },
//   { id: "transport",   label: "Transport",         icon : transportationIcon, color: "#13618eff" },
//   { id: "shopping",    label: "Shopping",          icon : shoppingIcon, color: "#7752a7ff" },
//   { id: "bills",       label: "Bills & Utilities", icon : UtilitiesIcon, color: "#aa8521ff" },
//   { id: "entertainment", label: "Entertainment",   icon : entertainmentIcon, color: "#cf4483ff" },
//   { id: "health",      label: "Health",            icon : healthIcon, color: "#308aa3ff" },
//   { id: "education",   label: "Education",         icon : educationIcon, color: "#1060d7ff" },
//   { id: "salary",      label: "Salary",            icon : salaryIcon, color: "#085534ff" },
//   { id: "freelance",   label: "Freelance",         icon : freelancerIcon, color: "#7ef1c5ff" },
//   { id: "other",       label: "Other",             icon : otherIcon, color: "#04182fff" },
// ];

// export const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES.at(-1);

// let idSeed = 100;
// export const genId = () => `t-${++idSeed}-${Date.now()}`;

// // const d = (days) => {
// //   const dt = new Date();
// //   dt.setDate(dt.getDate() - days);
// //   return dt.toISOString().split("T")[0];
// // };

// export const fmt = (n) =>{
// const currency = localStorage.getItem("pref_currency") || "Rs";
//   return currency + " " + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })
// };

// export const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

// export const monthlyData = (transactions) => {
//   const now = new Date();
//   return Array.from({ length: 6 }, (_, i) => {
//     const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
//     const m = d.getMonth(); const y = d.getFullYear();
//     const month = MONTHS[m];
//     const txns = transactions.filter(t => {
//       const td = new Date(t.date);
//       return td.getMonth() === m && td.getFullYear() === y;
//     });
//     const income = txns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
//     const expense = txns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
//     return { month, income, expense };
//   });
// };

// export const categoryTotals = (transactions) => {
//   const map = {};
//   transactions.filter(t => t.type === "expense").forEach(t => {
//     map[t.category] = (map[t.category] || 0) + t.amount;
//   });
//   return Object.entries(map)
//     .map(([id, total]) => ({ ...getCat(id), total }))
//     .sort((a, b) => b.total - a.total);
// };

// // Per-category expense breakdown for each of the last 6 months — powers the
// // "monthly spending flow" stacked bar chart.
// export const monthlyCategoryData = (transactions) => {
//   const now = new Date();
//   return Array.from({ length: 6 }, (_, i) => {
//     const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
//     const m = d.getMonth(); const y = d.getFullYear();
//     const month = MONTHS[m];
//     const byCat = {};
//     transactions.forEach(t => {
//       if (t.type !== "expense") return;
//       const td = new Date(t.date);
//       if (td.getMonth() !== m || td.getFullYear() !== y) return;
//       byCat[t.category] = (byCat[t.category] || 0) + t.amount;
//     });
//     const categories = Object.entries(byCat)
//       .map(([id, total]) => ({ ...getCat(id), total }))
//       .sort((a, b) => b.total - a.total);
//     const total = categories.reduce((s, c) => s + c.total, 0);
//     return { month, year: y, categories, total, topCategory: categories[0] || null };
//   });
// };


// const API_BASE = "http://127.0.0.1:8000/api"; // match core/urls.py prefix

// export async function fetchForecast(transactions) {
//   const res = await fetch(`${API_BASE}/forecast/`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ transactions }),
//   });
//   if (!res.ok) throw new Error("Failed to fetch forecast");
//   return res.json();
// }




import dinnerIcon from "./components/icons/dinner.png"
import transportationIcon from "./components/icons/transportation.png"
import shoppingIcon from "./components/icons/shopping.png"
import entertainmentIcon from "./components/icons/entertainment.png"
import UtilitiesIcon from "./components/icons/Utilities.png"
import healthIcon from "./components/icons/health.png"
import educationIcon from "./components/icons/education.png"
import salaryIcon from "./components/icons/salary.png"
import freelancerIcon from "./components/icons/freelancer.png"
import otherIcon from "./components/icons/other.png"
 
export const CATEGORIES = [
  { id: "food",        label: "Food & Dining",    icon : dinnerIcon, color: "#5bd869ff", type: "expense" },
  { id: "transport",   label: "Transport",         icon : transportationIcon, color: "#13618eff", type: "expense" },
  { id: "shopping",    label: "Shopping",          icon : shoppingIcon, color: "#7752a7ff", type: "expense" },
  { id: "bills",       label: "Bills & Utilities", icon : utilitiesIcon, color: "#aa8521ff", type: "expense" },
  { id: "entertainment", label: "Entertainment",   icon : entertainmentIcon, color: "#cf4483ff", type: "expense" },
  { id: "health",      label: "Health",            icon : healthIcon, color: "#308aa3ff", type: "expense" },
  { id: "education",   label: "Education",         icon : educationIcon, color: "#1060d7ff", type: "expense" },
  { id: "salary",      label: "Salary",            icon : salaryIcon, color: "#085534ff", type: "income" },
  { id: "freelance",   label: "Freelance",         icon : freelancerIcon, color: "#7ef1c5ff", type: "income" },
  { id: "other",       label: "Other",             icon : otherIcon, color: "#04182fff", type: "both" },
];
 
export const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES.at(-1);
 
// Returns categories valid for a given transaction type ("income" | "expense"),
// always including the "both" ones (e.g. "Other").
export const categoriesFor = (type) =>
  CATEGORIES.filter(c => c.type === type || c.type === "both");
 
let idSeed = 100;
export const genId = () => `t-${++idSeed}-${Date.now()}`;
 
// const d = (days) => {
//   const dt = new Date();
//   dt.setDate(dt.getDate() - days);
//   return dt.toISOString().split("T")[0];
// };
 
export const fmt = (n) =>{
const currency = localStorage.getItem("pref_currency") || "Rs";
  return currency + " " + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 })
};
 
export const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
 
export const monthlyData = (transactions) => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const m = d.getMonth(); const y = d.getFullYear();
    const month = MONTHS[m];
    const txns = transactions.filter(t => {
      const td = new Date(t.date);
      return td.getMonth() === m && td.getFullYear() === y;
    });
    const income = txns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = txns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { month, income, expense };
  });
};
 
export const categoryTotals = (transactions) => {
  const map = {};
  transactions.filter(t => t.type === "expense").forEach(t => {
    map[t.category] = (map[t.category] || 0) + t.amount;
  });
  return Object.entries(map)
    .map(([id, total]) => ({ ...getCat(id), total }))
    .sort((a, b) => b.total - a.total);
};
 
// Per-category expense breakdown for each of the last 6 months — powers the
// "monthly spending flow" stacked bar chart.
export const monthlyCategoryData = (transactions) => {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const m = d.getMonth(); const y = d.getFullYear();
    const month = MONTHS[m];
    const byCat = {};
    transactions.forEach(t => {
      if (t.type !== "expense") return;
      const td = new Date(t.date);
      if (td.getMonth() !== m || td.getFullYear() !== y) return;
      byCat[t.category] = (byCat[t.category] || 0) + t.amount;
    });
    const categories = Object.entries(byCat)
      .map(([id, total]) => ({ ...getCat(id), total }))
      .sort((a, b) => b.total - a.total);
    const total = categories.reduce((s, c) => s + c.total, 0);
    return { month, year: y, categories, total, topCategory: categories[0] || null };
  });
};
 
 
const API_BASE = "http://127.0.0.1:8000/api"; // match core/urls.py prefix
 
export async function fetchForecast(transactions) {
  const res = await fetch(`${API_BASE}/forecast/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transactions }),
  });
  if (!res.ok) throw new Error("Failed to fetch forecast");
  return res.json();
}

export async function fetchCategoryForecast(transactions) {
  const res = await fetch(`${API_BASE}/forecast/category/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transactions }),
  });
  if (!res.ok) throw new Error("Failed to fetch category forecast");
  return res.json();
}
