const sections = [
  { icon: "▦", title: "Projects", description: "Keep related work, files, tasks, and ideas together.", count: "No projects yet" },
  { icon: "▤", title: "Documents", description: "Notes, research, plans, and longer-form writing.", count: "No documents yet" },
  { icon: "</>", title: "Code Library", description: "Store code, snippets, scripts, and technical references.", count: "No code saved yet" },
  { icon: "◇", title: "Tools & Applications", description: "Track the tools you use and the applications you build.", count: "No tools added yet" },
  { icon: "☷", title: "Lists & Checklists", description: "Organize processes, tasks, and repeatable workflows.", count: "No lists yet" },
  { icon: "✧", title: "Prompts & AI Outputs", description: "Keep useful prompts and AI-generated material accessible.", count: "No saved outputs yet" }
];

const navigation = [
  ["⌂", "Home"], ["▦", "Projects"], ["▤", "Documents"], ["</>", "Code Library"],
  ["◇", "Tools & Applications"], ["☷", "Lists & Checklists"], ["✧", "Ideas"],
  ["✳", "Prompts & AI Outputs"]
];

export default function HomePage() {
  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">✳</div><span className="brand-name">Workspace</span></div>
        <div className="workspace-label">Workspace</div>
        <nav className="nav" aria-label="Main navigation">
          {navigation.map(([icon, label]) => (
            <button className={`nav-item ${label === "Home" ? "active" : ""}`} key={label}>
              <span className="nav-icon">{icon}</span><span className="nav-text">{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item"><span className="nav-icon">⌘</span><span className="nav-text">AI Instructions</span></button>
          <button className="nav-item"><span className="nav-icon">↺</span><span className="nav-text">Edit History</span></button>
          <button className="nav-item"><span className="nav-icon">⚙</span><span className="nav-text">Settings</span></button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div className="breadcrumb">Personal workspace / Home</div>
          <div className="top-actions"><button className="icon-button" aria-label="Notifications">♧</button><button className="icon-button">Profile</button></div>
        </div>

        <div className="page-heading">
          <div><div className="eyebrow">YOUR WORKSPACE</div><h1>Good to have you here.</h1><p className="subtitle">A central place for your projects, ideas, and work.</p></div>
          <button className="primary-button">＋ Create new</button>
        </div>

        <div className="search-wrap"><input className="search-input" placeholder="Search your workspace..." aria-label="Search your workspace" /></div>

        <div className="section-heading"><h2>Workspace</h2><span>YOUR CONTENT, ORGANIZED</span></div>
        <div className="card-grid">
          {sections.map((section) => (
            <article className="card" key={section.title}>
              <div className="card-top"><div className="card-symbol">{section.icon}</div><span className="muted-link">↗</span></div>
              <h3>{section.title}</h3><p>{section.description}</p>
              <p style={{ marginTop: 13, opacity: .75 }}>{section.count}</p>
            </article>
          ))}
        </div>

        <div className="section-heading"><h2>Recent activity</h2><span>YOUR LATEST CHANGES</span></div>
        <div className="activity-list"><div className="empty-note">Your recent activity will appear here as you create and edit resources.</div></div>
      </main>
    </div>
  );
}
