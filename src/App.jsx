import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";                                   
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import "./index.css";

import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

import logo from "./logo.png";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = loading
  const [page, setPage] = useState("dashboard");

  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    // Firebase auto-detects if user is already logged in
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser || null);
    });
    return () => unsub(); // cleanup listener on unmount
  }, []);



    // Splash timer: hide splash after 2.2s
  useEffect(() => {
    const t = setTimeout(() => setSplashDone(true), 2200);
    return () => clearTimeout(t);
  }, []);

useEffect(() => {
  const loadPrefs = async () => {
    if (!user) {
      // Remove dark theme when logged out / on auth page
      document.body.removeAttribute("data-theme");
      return;
    }
    const snap = await getDoc(doc(db, "users", user.uid, "settings", "preferences"));
    if (snap.exists()) {
      const data = snap.data();
      localStorage.setItem("pref_currency", data.currency || "Rs");
      localStorage.setItem("pref_theme", data.theme || "light");
      document.body.setAttribute("data-theme", data.theme || "light");
    }
  };
  loadPrefs();
}, [user]);


  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setPage("dashboard");
  };


  // Still checking auth state — keep splash visible (it's already showing)
  if (user === undefined) {
    return <SplashScreen done={false} />;
  }
    // Auth resolved but splash still animating
  if (!splashDone) {
    return <SplashScreen done={false} />;
  }

  if (!user) return <Auth />;
 
  return (
    <div className="app">
      <Dashboard user={user} onLogout={handleLogout} page={page} setPage={setPage} />
    </div>
  );
}


function SplashScreen({ done }) {
  return (
    <div className={`splash-screen${done ? " splash-screen--out" : ""}`}>
      <div className="splash-logo">
        {/* <div className="splash-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div> */}
        <div className="splash-icon">
            <img src={logo} alt="ExpenseXpert" style={{ width: 60, height: 60, borderRadius: 14 }} />
        </div>

        <div className="splash-brand">ExpenseXpert</div>
        <div className="splash-tagline">Smart money tracking</div>
      </div>
    </div>
  );
}



  // Still checking auth state
  // if (user === undefined) {
  //   return (
  //     <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
  //       <p style={{ color: "var(--text-muted)" }}>Loading...</p>
  //     </div>
  //   );
  // }

  // if (!user) return <Auth />;

  // return (
  //   <div className="app">
  //     <Dashboard user={user} onLogout={handleLogout} page={page} setPage={setPage} />
  //   </div>
  // );

