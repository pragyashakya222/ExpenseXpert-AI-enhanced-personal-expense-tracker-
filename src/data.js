export const CATEGORIES = [
  { id: "food",        label: "Food & Dining",    emoji: "🍜", color: "#e76f51" },
  { id: "transport",   label: "Transport",         emoji: "🚌", color: "#457b9d" },
  { id: "shopping",    label: "Shopping",          emoji: "🛍️", color: "#9b5de5" },
  { id: "bills",       label: "Bills & Utilities", emoji: "⚡", color: "#e9c46a" },
  { id: "entertainment", label: "Entertainment",   emoji: "🎬", color: "#f72585" },
  { id: "health",      label: "Health",            emoji: "💊", color: "#4cc9f0" },
  { id: "education",   label: "Education",         emoji: "📚", color: "#3a86ff" },
  { id: "salary",      label: "Salary",            emoji: "💼", color: "#2d6a4f" },
  { id: "freelance",   label: "Freelance",         emoji: "💻", color: "#40916c" },
  { id: "other",       label: "Other",             emoji: "📦", color: "#adb5bd" },
];

export const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES.at(-1);

let idSeed = 100;
export const genId = () => `t-${++idSeed}-${Date.now()}`;

const d = (days) => {
  const dt = new Date();
  dt.setDate(dt.getDate() - days);
  return dt.toISOString().split("T")[0];
};

export const SAMPLE_TRANSACTIONS = [
  { id: "t1",  type: "income",  amount: 85000, category: "salary",        note: "Monthly Salary",       date: d(1)  },
  { id: "t2",  type: "expense", amount: 1200,  category: "food",           note: "Groceries",            date: d(1)  },
  { id: "t3",  type: "expense", amount: 450,   category: "transport",      note: "Fuel",                 date: d(2)  },
  { id: "t4",  type: "income",  amount: 12000, category: "freelance",      note: "Web project",          date: d(3)  },
  { id: "t5",  type: "expense", amount: 3200,  category: "bills",          note: "Electricity Bill",     date: d(3)  },
  { id: "t6",  type: "expense", amount: 850,   category: "entertainment",  note: "Netflix + Spotify",    date: d(4)  },
  { id: "t7",  type: "expense", amount: 2100,  category: "shopping",       note: "Clothes",              date: d(5)  },
  { id: "t8",  type: "expense", amount: 600,   category: "food",           note: "Restaurant dinner",    date: d(6)  },
  { id: "t9",  type: "expense", amount: 1800,  category: "health",         note: "Pharmacy",             date: d(7)  },
  { id: "t10", type: "expense", amount: 900,   category: "transport",      note: "Bus pass",             date: d(8)  },
  { id: "t11", type: "income",  amount: 5000,  category: "freelance",      note: "Logo design",          date: d(10) },
  { id: "t12", type: "expense", amount: 4500,  category: "education",      note: "Online course",        date: d(12) },
  { id: "t13", type: "expense", amount: 700,   category: "food",           note: "Coffee & snacks",      date: d(13) },
  { id: "t14", type: "expense", amount: 1500,  category: "bills",          note: "Internet bill",        date: d(14) },
  { id: "t15", type: "expense", amount: 3800,  category: "shopping",       note: "Gadget accessories",   date: d(15) },
];

export const SAMPLE_BUDGETS = [
  { id: "b1", category: "food",          limit: 8000  },
  { id: "b2", category: "transport",     limit: 3000  },
  { id: "b3", category: "shopping",      limit: 5000  },
  { id: "b4", category: "bills",         limit: 6000  },
  { id: "b5", category: "entertainment", limit: 2000  },
  { id: "b6", category: "health",        limit: 3000  },
];

export const fmt = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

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
