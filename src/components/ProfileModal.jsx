import { useState,useEffect} from "react";
import {
  updateProfile,
  sendPasswordResetEmail,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";

export default function ProfileModal({ user, onClose, onLogout }) {
  const [tab, setTab] = useState("profile");
  const [name, setName] = useState(user.displayName || "");
  const [status, setStatus] = useState({ msg: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false); // track if reset email was sent

  // Preferences
  const [currency, setCurrency] = useState(localStorage.getItem("pref_currency") || "Rs");
  const [theme, setTheme] = useState(localStorage.getItem("pref_theme") || "light");


  useEffect(() => {
    const load = async () => {
      const uid = auth.currentUser?.uid;
      const snap = await getDoc(doc(db, "users", uid, "settings", "preferences"));
      if (snap.exists()) {
        const data = snap.data();
        setCurrency(data.currency || "Rs");
        setTheme(data.theme || "light");
    }
    };
    load();
  }, []);



  // Delete account
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");

  const isGoogleUser = user.providerData?.[0]?.providerId === "google.com";

  const flash = (msg, type = "success") => {
    setStatus({ msg, type });
    setTimeout(() => setStatus({ msg: "", type: "" }), 4000);
  };

  const handleUpdateName = async () => {
    if (!name.trim()) return flash("Name cannot be empty.", "error");
    setLoading(true);
    try {
      await updateProfile(auth.currentUser, { displayName: name.trim() });
      flash("Name updated successfully!");
    } catch {
      flash("Failed to update name.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setLoading(true);
    setResetSent(false);
    try {
      await sendPasswordResetEmail(auth, user.email);
      setResetSent(true); // show persistent confirmation in the UI
      flash(`Reset link sent to ${user.email}`);
    } catch (err){
      const messages = {
        "auth/too-many-requests": "Too many requests. Please wait before trying again.",
        "auth/user-not-found":    "No account found with this email.",
      };
      flash(messages[err.code] || "Failed to send reset email. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
  const uid = auth.currentUser?.uid;
  await setDoc(doc(db, "users", uid, "settings", "preferences"), {
    currency,
    theme,
  });
  flash("Preferences saved!");
  setTimeout(() => window.location.reload(), 800);
};

  const handleDeleteAccount = async () => {
    setLoading(true);
    try {
      if (!isGoogleUser) {
        const credential = EmailAuthProvider.credential(user.email, deletePassword);
        await reauthenticateWithCredential(auth.currentUser, credential);
      }
      await deleteUser(auth.currentUser);
      onLogout();
    } catch (err) {
      if (err.code === "auth/wrong-password") {
        flash("Incorrect password.", "error");
      } else {
        flash("Failed to delete account. Try signing out and back in first.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const initials = user.displayName
    ? user.displayName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : (user.email ? user.email[0].toUpperCase() : "?");

  const TABS = [
    { id: "profile", label: "Profile" },
    { id: "security", label: "Security" },
    { id: "preferences", label: "Preferences" },
    { id: "danger", label: "Danger Zone" },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal"
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: 480, padding: 0, overflow: "hidden" }}
      >
        {/* Header */}
        <div style={{
          padding: "24px 28px 0",
          display: "flex", justifyContent: "space-between", alignItems: "center"
        }}>
          <span className="modal-title">Account Settings</span>
          <button className="modal-close" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Avatar row */}
        <div style={{
          padding: "20px 28px 0",
          display: "flex", alignItems: "center", gap: 14
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: "50%",
            background: "var(--text)", color: "#fff",
            display: "grid", placeItems: "center",
            fontSize: "1.2rem", fontWeight: 700, flexShrink: 0
          }}>
            {initials}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: ".95rem" }}>
              {user.displayName || "No name set"}
            </div>
            <div style={{ fontSize: ".78rem", color: "var(--text-3)" }}>{user.email}</div>
            {isGoogleUser && (
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                fontSize: ".7rem", color: "var(--blue)", background: "var(--blue-light)",
                padding: "2px 8px", borderRadius: 99, marginTop: 4
              }}>
                <svg width="10" height="10" viewBox="0 0 48 48">
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-2.9-11.3-7.1l-6.5 5C9.6 39.6 16.3 44 24 44z"/>
                  <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.8l6.2 5.2C41 35.2 44 30 44 24c0-1.3-.1-2.7-.4-4z"/>
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.1 18.9 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                  <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
                </svg>
                Google account
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", gap: 0, padding: "16px 28px 0",
          borderBottom: "1.5px solid var(--border)", marginTop: 16
        }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setStatus({ msg: "", type: "" }); }}
              style={{
                padding: "8px 14px", border: "none", background: "none",
                cursor: "pointer", fontSize: ".82rem", fontWeight: 600,
                fontFamily: "inherit",
                color: tab === t.id ? (t.id === "danger" ? "var(--red)" : "var(--accent)") : "var(--text-3)",
                borderBottom: tab === t.id
                  ? `2px solid ${t.id === "danger" ? "var(--red)" : "var(--accent)"}`
                  : "2px solid transparent",
                marginBottom: -1.5,
                transition: "color .15s",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ padding: "24px 28px 28px" }}>

          {/* ── PROFILE TAB ── */}
          {tab === "profile" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Display Name</label>
                <input
                  className="form-input"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  value={user.email}
                  disabled
                  style={{ opacity: 0.6, cursor: "not-allowed" }}
                />
                <div style={{ fontSize: ".72rem", color: "var(--text-3)", marginTop: 4 }}>
                  Email cannot be changed here.
                </div>
              </div>
              <button
                className="btn-submit"
                onClick={handleUpdateName}
                disabled={loading}
                style={{ marginTop: 4 }}
              >
                {loading ? "Saving…" : "Save changes"}
              </button>
            </div>
          )}

          {/* ── SECURITY TAB ── */}
          {tab === "security" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {isGoogleUser ? (
                <div style={{
                  background: "var(--blue-light)", border: "1.5px solid #457b9d33",
                  borderRadius: "var(--radius-sm)", padding: "14px 16px",
                  fontSize: ".85rem", color: "var(--blue)"
                }}>
                  You signed in with Google. Password management is handled by your Google account.
                </div>
              ) : (
                <>
                  <div style={{ fontSize: ".875rem", color: "var(--text-2)", lineHeight: 1.6 }}>
                    We'll send a password reset link to <strong>{user.email}</strong>. Click the link in the email to set a new password.
                  </div>
                   {/*Show this after email is sent */}
                  {resetSent && (
                    <div style={{
                      background: "var(--accent-light)", border: "1.5px solid #2d6a4f33",
                      borderRadius: "var(--radius-sm)", padding: "12px 14px",
                      fontSize: ".82rem", color: "var(--accent)", lineHeight: 1.5
                    }}>
                      ✓ Email sent to <strong>{user.email}</strong>. Check your inbox and spam folder. The link expires in 1 hour.
                    </div>
                  )}
                  <button
                    className="btn-submit"
                    onClick={handleResetPassword}
                    disabled={loading || resetSent}
                  >
                    {loading ? "Sending…" : "Send reset email"}
                  </button>
                  {resetSent && (
                    <button
                      style={{
                        background: "none", border: "none", color: "var(--text-3)",
                        fontSize: ".78rem", cursor: "pointer", textDecoration: "underline",
                        fontFamily: "inherit", padding: 0
                      }}
                      onClick={() => setResetSent(false)}
                    >
                      Resend email
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* ── PREFERENCES TAB ── */}
          {tab === "preferences" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Currency Symbol</label>
                <select
                  className="form-select"
                  value={currency}
                  onChange={e => setCurrency(e.target.value)}
                >
                  <option value="Rs">Rs — Nepali Rupee</option>
                  <option value="₹">₹ — Indian Rupee</option>
                  <option value="$">$ — US Dollar</option>
                  <option value="€">€ — Euro</option>
                  <option value="£">£ — British Pound</option>
                  <option value="¥">¥ — Japanese Yen</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Theme</label>
                <div className="type-toggle">
                  {["light", "dark"].map(t => (
                    <button
                      key={t}
                      className={`type-btn ${theme === t ? "active income" : ""}`}
                      onClick={() => setTheme(t)}
                      style={{ textTransform: "capitalize" }}
                    >
                      {t === "light" ? "Light" : "Dark"}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: ".72rem", color: "var(--text-3)", marginTop: 6 }}>
                  Dark mode — preference saved for when it launches.
                </div>
              </div>
              <button
                className="btn-submit"
                onClick={handleSavePreferences}
                disabled={loading}
              >
                Save preferences
              </button>
            </div>
          )}

          {/* ── DANGER ZONE TAB ── */}
          {tab === "danger" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {!confirmDelete ? (
                <>
                  <div style={{
                    background: "var(--red-light)", border: "1.5px solid #e6394633",
                    borderRadius: "var(--radius-sm)", padding: "14px 16px",
                    fontSize: ".85rem", color: "var(--red)", lineHeight: 1.6
                  }}>
                    <strong>Permanently delete your account.</strong> This removes all your transactions, budgets, and data. This cannot be undone.
                  </div>
                  <button
                    className="btn-danger"
                    style={{ alignSelf: "flex-start" }}
                    onClick={() => setConfirmDelete(true)}
                  >
                    Delete my account
                  </button>
                </>
              ) : (
                <>
                  <div style={{ fontSize: ".875rem", color: "var(--text-2)" }}>
                    {isGoogleUser
                      ? "Are you sure? This will permanently delete your account and all data."
                      : "Enter your password to confirm account deletion."}
                  </div>
                  {!isGoogleUser && (
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Password</label>
                      <input
                        className="form-input"
                        type="password"
                        value={deletePassword}
                        onChange={e => setDeletePassword(e.target.value)}
                        placeholder="Your current password"
                      />
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      className="btn-secondary"
                      onClick={() => { setConfirmDelete(false); setDeletePassword(""); }}
                      style={{ flex: 1 }}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn-danger"
                      onClick={handleDeleteAccount}
                      disabled={loading || (!isGoogleUser && !deletePassword)}
                      style={{ flex: 1 }}
                    >
                      {loading ? "Deleting…" : "Yes, delete account"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Status message */}
          {status.msg && (
            <div style={{
              marginTop: 16, padding: "10px 14px", borderRadius: "var(--radius-sm)",
              fontSize: ".82rem", fontWeight: 500,
              background: status.type === "error" ? "var(--red-light)" : "var(--accent-light)",
              color: status.type === "error" ? "var(--red)" : "var(--accent)",
              border: `1.5px solid ${status.type === "error" ? "#e6394633" : "#2d6a4f33"}`,
            }}>
              {status.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}