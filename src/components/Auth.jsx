import { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "../firebase";
import logo from "../logo.png";
import introBg from "../../intropage.png";  
 
export default function Auth() {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
 
  const upd = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(""); };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfo("");
 
    try {
      if (tab === "login") {
        // await signInWithEmailAndPassword(auth, form.email, form.password);
        // App.jsx onAuthStateChanged will automatically detect login
        const cred = await signInWithEmailAndPassword(auth, form.email, form.password);
        if (!cred.user.emailVerified) {
          await auth.signOut();
          setError("Your email is not verified. Please check your inbox and click the verification link.");
          setLoading(false);
          return;
        }
      } else {
        // ── SIGNUP ──
        if (!form.name.trim()) {
          setError("Please enter your name.");
          setLoading(false);
          return;
        }
        if (form.password !== form.confirmPassword) {
          setError("Passwords do not match.");
          setLoading(false);
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
        // Save display name to Firebase profile
        await updateProfile(cred.user, { displayName: form.name });
        await sendEmailVerification(cred.user);
        //Sign them out immediately — they must verify first
        await auth.signOut();
 
         // Switch to login tab and show success message
        setTab("login");
        setForm({ name: "", email: "", password: "", confirmPassword: "" });
        setInfo(`A verification email has been sent to ${form.email}. Please check your inbox and click the link before logging in.`);
      }
    } catch (err) {
      // Convert Firebase error codes to friendly messages
      const messages = {
        "auth/invalid-credential":       "Invalid email or password.",
        "auth/user-not-found":           "No account found with this email.",
        "auth/wrong-password":           "Incorrect password.",
        "auth/email-already-in-use":     "An account with this email already exists.",
        "auth/weak-password":            "Password must be at least 6 characters.",
        "auth/invalid-email":            "Please enter a valid email address.",
        "auth/too-many-requests":        "Too many attempts. Please try again later.",
      };
      setError(messages[err.code] || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
 
 
  const handleGoogle = async () => {
  setLoading(true);
  setError("");
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    // onAuthStateChanged in App.jsx handles the rest automatically
  } catch (err) {
    const messages = {
      "auth/popup-closed-by-user":    "Sign-in cancelled.",
      "auth/popup-blocked":           "Popup blocked. Please allow popups for this site.",
      "auth/cancelled-popup-request": "Sign-in cancelled.",
    };
    setError(messages[err.code] || "Google sign-in failed. Try again.");
  } finally {
    setLoading(false);
  }
};
 
  return (
    <div className="auth-root">
      <div className="auth-panel" style={{ backgroundImage: `url(${introBg})` }}>
        <div>
          <div className="auth-panel-logo">
            <img src={logo} alt="ExpenseXpert" style={{ width: 36, height: 36, borderRadius: 10 }} />
 
            <div>
              <div className="auth-panel-brand"><strong>ExpenseXpert</strong></div>
              <div className="auth-panel-tagline">Smart money tracking</div>
            </div>
          </div>
        </div>
        <div>
          <div className="auth-panel-quote">
            Spend Smart.<br />
            <strong>Track every rupee that matters.</strong> 
          </div>
        </div>
        <div className="auth-panel-stats">
          <div><div className="auth-stat-label">Expenses</div><div className="auth-stat-value">Track daily spending</div></div>
          <div><div className="auth-stat-label">Budgets</div><div className="auth-stat-value">Plan monthly goals</div></div>
          <div><div className="auth-stat-label">Reports</div><div className="auth-stat-value">Visualize trends</div></div>
        </div>
      </div>
 
      <div className="auth-form-wrap">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-title">{tab === "login" ? "Welcome back" : "Get started"}</div>
          <div className="auth-subtitle">
            {tab === "login" ? "Sign in to your account" : "Create a free account today"}
          </div>
 
          <div className="auth-tabs">
            <button type="button" className={`auth-tab ${tab === "login" ? "active" : ""}`}
              onClick={() => { setTab("login"); setError(""); }}>Login</button>
            <button type="button" className={`auth-tab ${tab === "signup" ? "active" : ""}`}
              onClick={() => { setTab("signup"); setError(""); }}>Sign up</button>
          </div>
 
          {tab === "signup" && (
            <div className="field">
              <label>Full Name</label>
              <input value={form.name} onChange={e => upd("name", e.target.value)} placeholder="Your name" />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => upd("email", e.target.value)} placeholder="you@email.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => upd("password", e.target.value)} placeholder="••••••••" />
          </div>
 
          {tab === "signup" && (
            <div className="field">
              <label>Confirm Password</label>
              <input type="password" value={form.confirmPassword} onChange={e => upd("confirmPassword", e.target.value)} placeholder="••••••••" />
            </div>
          )}
 
          {error && (
            <div style={{ color: "var(--red)", fontSize: ".8rem", marginBottom: 14, background: "var(--red-light)", padding: "10px 12px", borderRadius: 8 }}>
              {error}
            </div>
          )}
 
          {info && (
            <div style={{ color: "green", fontSize: ".8rem", marginBottom: 14, background: "#f0fff4", padding: "10px 12px", borderRadius: 8 }}>
              {info}
            </div>
          )}
 
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? "Please wait…" : tab === "login" ? "Sign in →" : "Create account →"}
          </button>
 
 
          <div className="auth-divider">or continue with</div>
 
<button
  type="button"
  className="btn-google"
  onClick={handleGoogle}
  disabled={loading}
>
  <svg width="18" height="18" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1l-6.5 5C9.6 39.6 16.3 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.8l6.2 5.2C41 35.2 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
      </svg>
  Continue with Google
          </button>
        </form>
      </div>
    </div>
  );
}