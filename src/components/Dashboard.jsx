import { useState, useEffect } from "react";
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, onSnapshot, query, orderBy
} from "firebase/firestore";
import { auth, db } from "../firebase";
import Sidebar from "./Sidebar";
import DashboardPage from "./DashboardPage";
import TransactionsPage from "./TransactionsPage";
import AnalyticsPage from "./AnalyticsPage";
import BudgetsPage from "./BudgetsPage";
import ProfileModal from "./ProfileModal";


export default function Dashboard({ user, onLogout, page, setPage }) {
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProfile, setShowProfile] = useState(false);

  const [currency, setCurrency] = useState(localStorage.getItem("pref_currency") || "Rs");

  const uid = auth.currentUser?.uid;

  // Real-time listener for transactions
  useEffect(() => {
    if (!uid) return;
    const q = query(
      collection(db, "users", uid, "transactions"),
      orderBy("date", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [uid]);

  // Real-time listener for budgets
  useEffect(() => {
    if (!uid) return;
    const unsub = onSnapshot(collection(db, "users", uid, "budgets"), (snap) => {
      setBudgets(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [uid]);



  const [aiInsights, setAiInsights] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

const getAIInsights = async () => {
  setAiLoading(true);
  try {
    const res = await fetch("http://127.0.0.1:8000/api/predict/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactions }),
    });
    const data = await res.json();
    setAiInsights(data);
  } catch (err) {
    console.error("AI request failed:", err);
  } finally {
    setAiLoading(false);
  }
};














  // --- Transaction CRUD ---
  const addTxn = async (t) => {
    const { id, ...data } = t; // don't store local id
    await addDoc(collection(db, "users", uid, "transactions"), data);
  };

  const editTxn = async (t) => {
    const { id, ...data } = t;
    await updateDoc(doc(db, "users", uid, "transactions", id), data);
  };

  const deleteTxn = async (id) => {
    await deleteDoc(doc(db, "users", uid, "transactions", id));
  };

  // --- Budget CRUD ---
  const addBudget = async (b) => {
    const { id, ...data } = b;
    await addDoc(collection(db, "users", uid, "budgets"), data);
  };

  const editBudget = async (b) => {
    const { id, ...data } = b;
    await updateDoc(doc(db, "users", uid, "budgets", id), data);
  };

  const deleteBudget = async (id) => {
    await deleteDoc(doc(db, "users", uid, "budgets", id));
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading your data…</p>
      </div>
    );
  }

  const pages = {
    dashboard:    <DashboardPage transactions={transactions} budgets={budgets} onAdd={addTxn} currency={currency} />,
    transactions: <TransactionsPage transactions={transactions} onAdd={addTxn} onEdit={editTxn} onDelete={deleteTxn} currency={currency} />,
    analytics:    <AnalyticsPage transactions={transactions}  currency={currency} />,
    budgets:      <BudgetsPage transactions={transactions} budgets={budgets} onAddBudget={addBudget} onEditBudget={editBudget} onDeleteBudget={deleteBudget} currency={currency}  />,
  };

  return (
    <div className="layout">
      <Sidebar user={user} page={page} setPage={setPage} onLogout={onLogout}  onProfileOpen={()=>setShowProfile(true)}/>
      <main className="main">
        {pages[page] || pages.dashboard}
        <button onClick={getAIInsights} disabled={aiLoading}>
        {aiLoading ? "Analyzing..." : "Get AI insights"}
        </button>
    
      {aiInsights && (
      <pre>{JSON.stringify(aiInsights, null, 2)}</pre>
      )}
      </main>

      {showProfile && (
        <ProfileModal
          user={user}
          onClose={() => setShowProfile(false)}
          onLogout={onLogout}
        />
)}
      
    </div>
  );
}
