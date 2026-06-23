import logo from "../logo.png";
const Icon = ({ d, size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const NAV = [
  { id: "dashboard",   label: "Dashboard",    d: ["M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z","M9 22V12h6v10"] },
  { id: "transactions",label: "Transactions", d: ["M8 6h13","M8 12h13","M8 18h13","M3 6h.01","M3 12h.01","M3 18h.01"] },
  { id: "analytics",   label: "Analytics",   d: ["M18 20V10","M12 20V4","M6 20v-6"] },
  { id: "budgets",     label: "Budgets",      d: "M12 2a10 10 0 100 20 10 10 0 000-20zm0 5v7l4 2" },
];

export default function Sidebar({ user, page, setPage, onLogout, onProfileOpen }) {
  // const initials = user.displayName || user.email.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  if (!user) return null; 
  const initials = user.displayName
    ? user.displayName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : (user.email ? user.email[0].toUpperCase() : "?");
    


  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        {/* <div className="sidebar-logo-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
          </svg>

        </div> */}

        <img src={logo} alt="ExpenseXpert" style={{ width: 36, height: 36, borderRadius: 10 }} />

        <div>
          <div className="sidebar-logo-text">ExpenseXpert</div>
          <div style={{ fontSize: ".68rem", color: "var(--text-3)" }}>Personal Finance</div>
        </div>
      </div>

      <div className="sidebar-section">Menu</div>
      {NAV.map(item => (
        <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
          <Icon d={item.d} />
          {item.label}
        </button>
      ))}

      <div className="sidebar-user" onClick={onProfileOpen} style={{ cursor: "pointer" }} >
        <div className="sidebar-avatar">{initials}</div>
        <div>
          {/* <div className="sidebar-name">{user.displayName || user.email}</div> */}
          <div className="sidebar-name" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100px" }}>
            {user.displayName || user.email}
          </div>

          <div className="sidebar-email">{user.email}</div>
        </div>
        <button className="logout-btn" onClick={onLogout} title="Logout">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </nav>
  );
}
