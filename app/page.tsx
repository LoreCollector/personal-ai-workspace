"use client";

import { useEffect, useMemo, useState } from "react";

type Category = "Projects" | "Documents" | "Code Library" | "Tools & Applications" | "Lists & Checklists" | "Ideas" | "Prompts & AI Outputs";
type Resource = { id: string; title: string; description: string; category: Category; createdAt: string };

const categories: { icon: string; title: Category; description: string }[] = [
  { icon: "▦", title: "Projects", description: "Keep related work, files, tasks, and ideas together." },
  { icon: "▤", title: "Documents", description: "Notes, research, plans, and longer-form writing." },
  { icon: "</>", title: "Code Library", description: "Store code, snippets, scripts, and technical references." },
  { icon: "◇", title: "Tools & Applications", description: "Track the tools you use and the applications you build." },
  { icon: "☷", title: "Lists & Checklists", description: "Organize processes, tasks, and repeatable workflows." },
  { icon: "✧", title: "Ideas", description: "Capture ideas and things you may want to explore." },
  { icon: "✳", title: "Prompts & AI Outputs", description: "Keep useful prompts and AI-generated material accessible." },
];

const storageKey = "personal-ai-workspace.resources.v1";
const themeKey = "personal-ai-workspace.theme";

export default function HomePage() {
  const [activePage, setActivePage] = useState("Home");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [query, setQuery] = useState("");
  const [resources, setResources] = useState<Resource[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Projects");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(themeKey);
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setResources(JSON.parse(saved) as Resource[]);
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(themeKey, theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(resources));
  }, [resources]);

  const visibleCategories = useMemo(() => categories.filter((item) => {
    const pageMatch = activePage === "Home" || item.title === activePage;
    const q = query.trim().toLowerCase();
    return pageMatch && (!q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q));
  }), [activePage, query]);

  const visibleResources = useMemo(() => resources.filter((item) => {
    const pageMatch = activePage === "Home" || item.category === activePage;
    const q = query.trim().toLowerCase();
    return pageMatch && (!q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || item.category.toLowerCase().includes(q));
  }), [activePage, query, resources]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  function createResource(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    const item: Resource = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      category,
      createdAt: new Date().toISOString(),
    };
    setResources((current) => [item, ...current]);
    setActivePage(category);
    setQuery("");
    setCreateOpen(false);
    setTitle("");
    setDescription("");
    showNotice("Created " + item.title + " in " + category + ".");
  }

  const toggleTheme = () => setTheme((current) => current === "dark" ? "light" : "dark");
  const home = activePage === "Home";

  return (
    <div className="workspace">
      <aside className="sidebar">
        <button className="brand" onClick={() => setActivePage("Home")} aria-label="Go to home">
          <span className="brand-mark">✳</span><span className="brand-name">Workspace</span>
        </button>
        <div className="workspace-label">Workspace</div>
        <nav className="nav" aria-label="Main navigation">
          <button className={"nav-item " + (home ? "active" : "")} onClick={() => { setActivePage("Home"); setQuery(""); }}>
            <span className="nav-icon">⌂</span><span className="nav-text">Home</span>
          </button>
          {categories.map((item) => (
            <button key={item.title} className={"nav-item " + (activePage === item.title ? "active" : "")} onClick={() => { setActivePage(item.title); setQuery(""); }}>
              <span className="nav-icon">{item.icon}</span><span className="nav-text">{item.title}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => showNotice("AI instructions will be available when ChatGPT integration is added.")}><span className="nav-icon">⌘</span><span className="nav-text">AI Instructions</span></button>
          <button className="nav-item" onClick={() => showNotice("Version history is planned for the storage and editing stage.")}><span className="nav-icon">↺</span><span className="nav-text">Edit History</span></button>
          <button className="nav-item" onClick={toggleTheme}><span className="nav-icon">{theme === "dark" ? "☼" : "☾"}</span><span className="nav-text">Switch to {theme === "dark" ? "light" : "dark"} theme</span></button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div className="breadcrumb">Personal workspace / {activePage}</div>
          <div className="top-actions">
            <button className="icon-button theme-button" onClick={toggleTheme} aria-label="Toggle color theme">{theme === "dark" ? "☼" : "☾"}</button>
            <span className="profile-chip">Personal workspace</span>
          </div>
        </div>

        <div className="page-heading">
          <div>
            <div className="eyebrow">{home ? "YOUR WORKSPACE" : "WORKSPACE COLLECTION"}</div>
            <h1>{home ? "Good to have you here." : activePage}</h1>
            <p className="subtitle">{home ? "A central place for your projects, ideas, and work." : categories.find((item) => item.title === activePage)?.description}</p>
          </div>
          <button className="primary-button" onClick={() => { setCategory(home ? "Projects" : activePage as Category); setTitle(""); setDescription(""); setCreateOpen(true); }}>＋ Create new</button>
        </div>

        <div className="search-wrap">
          <span className="search-icon">⌕</span>
          <input className="search-input" placeholder={home ? "Search your workspace..." : "Search " + activePage.toLowerCase() + "..."} aria-label="Search your workspace" value={query} onChange={(event) => setQuery(event.target.value)} />
          {query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search">×</button>}
        </div>

        {notice && <div className="notice" role="status">{notice}</div>}

        {home && <div className="section-heading"><h2>Workspace</h2><span>YOUR CONTENT, ORGANIZED</span></div>}
        {visibleCategories.length > 0 && (
          <div className="card-grid">
            {visibleCategories.map((item) => {
              const count = resources.filter((resource) => resource.category === item.title).length;
              return (
                <button className="card" key={item.title} onClick={() => { setActivePage(item.title); setQuery(""); }}>
                  <div className="card-top"><div className="card-symbol">{item.icon}</div><span className="muted-link">↗</span></div>
                  <h3>{item.title}</h3><p>{item.description}</p>
                  <p className="card-count">{count === 0 ? "No items yet" : count + (count === 1 ? " item" : " items")}</p>
                </button>
              );
            })}
          </div>
        )}

        {(visibleResources.length > 0 || (!home && visibleCategories.length === 0)) && (
          <>
            <div className="section-heading"><h2>{home ? "Your resources" : "Resources"}</h2><span>{visibleResources.length} ITEMS</span></div>
            {visibleResources.length > 0 ? (
              <div className="resource-list">
                {visibleResources.map((item) => (
                  <article className="resource-row" key={item.id}>
                    <div className="resource-type">{categories.find((entry) => entry.title === item.category)?.icon}</div>
                    <div className="resource-info"><strong>{item.title}</strong><span>{item.description || item.category}</span></div>
                    <span className="resource-category">{item.category}</span>
                    <button className="delete-button" onClick={() => setResources((current) => current.filter((resource) => resource.id !== item.id))} aria-label={"Delete " + item.title}>×</button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">＋</div>
                <h3>{query ? "No matching resources" : "Nothing here yet"}</h3>
                <p>{query ? "Try a different search term." : "Create your first item to start building this collection."}</p>
                {!query && <button className="secondary-button" onClick={() => { setCategory(activePage as Category); setTitle(""); setDescription(""); setCreateOpen(true); }}>Create first item</button>}
              </div>
            )}
          </>
        )}

        {home && resources.length === 0 && !query && (
          <>
            <div className="section-heading"><h2>Recent activity</h2><span>YOUR LATEST CHANGES</span></div>
            <div className="activity-list"><div className="empty-note">Your recent activity will appear here as you create and edit resources.</div></div>
          </>
        )}
        {!home && visibleCategories.length === 0 && visibleResources.length === 0 && query && <div className="empty-state"><h3>No results found</h3><p>Try another search or clear your search term.</p></div>}
      </main>

      {createOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false); }}>
          <section className="create-modal" role="dialog" aria-modal="true" aria-labelledby="create-title">
            <div className="modal-heading"><div><div className="eyebrow">NEW WORKSPACE ITEM</div><h2 id="create-title">Create something</h2></div><button className="close-button" onClick={() => setCreateOpen(false)} aria-label="Close">×</button></div>
            <form onSubmit={createResource}>
              <label className="field-label" htmlFor="resource-category">Resource type</label>
              <select id="resource-category" value={category} onChange={(event) => setCategory(event.target.value as Category)}>
                {categories.map((item) => <option key={item.title} value={item.title}>{item.title}</option>)}
              </select>
              <label className="field-label" htmlFor="resource-title">Title</label>
              <input id="resource-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give it a name..." maxLength={100} required autoFocus />
              <label className="field-label" htmlFor="resource-description">Description <span>(optional)</span></label>
              <textarea id="resource-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is this item about?" rows={3} maxLength={500} />
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setCreateOpen(false)}>Cancel</button><button type="submit" className="primary-button">Create item</button></div>
            </form>
            <p className="storage-note">Items are currently saved in this browser only. Cloud storage and account sync will be added in a later step.</p>
          </section>
        </div>
      )}
    </div>
  );
}
