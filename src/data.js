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
  { id: "food",        label: "Food & Dining",    icon : dinnerIcon, color: "#3daf4bff" },
  { id: "transport",   label: "Transport",         icon : transportationIcon, color: "#87b6d3ff" },
  { id: "shopping",    label: "Shopping",          icon : shoppingIcon, color: "#b18fdaff" },
  { id: "bills",       label: "Bills & Utilities", icon : UtilitiesIcon, color: "#e1d8c0ff" },
  { id: "entertainment", label: "Entertainment",   icon : entertainmentIcon, color: "#de9dbaff" },
  { id: "health",      label: "Health",            icon : healthIcon, color: "#4cc9f0" },
  { id: "education",   label: "Education",         icon : educationIcon, color: "#3a86ff" },
  { id: "salary",      label: "Salary",            icon : salaryIcon, color: "#8c9e96ff" },
  { id: "freelance",   label: "Freelance",         icon : freelancerIcon, color: "#c6e6d8ff" },
  { id: "other",       label: "Other",             icon : otherIcon, color: "#adb5bd" },
];

export const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES.at(-1);

let idSeed = 100;
export const genId = () => `t-${++idSeed}-${Date.now()}`;

const d = (days) => {
  const dt = new Date();
  dt.setDate(dt.getDate() - days);
  return dt.toISOString().split("T")[0];
};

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
