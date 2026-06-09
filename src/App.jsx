import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import "./index.css";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = loading
  const [page, setPage] = useState("dashboard");

  useEffect(() => {
    // Firebase auto-detects if user is already logged in
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser || null);
    });
    return () => unsub(); // cleanup listener on unmount
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setPage("dashboard");
  };

  // Still checking auth state
  if (user === undefined) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <p style={{ color: "var(--text-muted)" }}>Loading...</p>
      </div>
    );
  }

  if (!user) return <Auth />;

  return (
    <div className="app">
      <Dashboard user={user} onLogout={handleLogout} page={page} setPage={setPage} />
    </div>
  );
}
