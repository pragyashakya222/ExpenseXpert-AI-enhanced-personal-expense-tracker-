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

export default function Dashboard({ user, onLogout, page, setPage }) {
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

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
    dashboard:    <DashboardPage transactions={transactions} budgets={budgets} onAdd={addTxn} />,
    transactions: <TransactionsPage transactions={transactions} onAdd={addTxn} onEdit={editTxn} onDelete={deleteTxn} />,
    analytics:    <AnalyticsPage transactions={transactions} />,
    budgets:      <BudgetsPage transactions={transactions} budgets={budgets} onAddBudget={addBudget} onEditBudget={editBudget} onDeleteBudget={deleteBudget} />,
  };

  return (
    <div className="layout">
      <Sidebar user={user} page={page} setPage={setPage} onLogout={onLogout} />
      <main className="main">
        {pages[page] || pages.dashboard}
      </main>
    </div>
  );
}
