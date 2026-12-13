import React, { useState, useEffect } from "react";

function DashboardLayout({
  brand,
  brandBg = "#ffc107",
  brandColor = "#042954",
  sidebarWidth = "240px",
  itemBorderColor = "#05366d",
  itemPadding = "15px 25px",
  backgroundColor = "#f0f1f3",
  sidebarItems,
  activeTab,
  onSelectTab,
  topbarLeft,
  topbarRight,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSelect = (key) => {
    onSelectTab(key);
    setDrawerOpen(false);
  };

  return (
    <div
      className="uf-shell"
      style={{ backgroundColor, "--uf-sidebar-width": sidebarWidth }}
    >
      <div
        className={`uf-backdrop ${drawerOpen ? "is-open" : ""}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`uf-sidebar ${drawerOpen ? "is-open" : ""}`}>
        <div
          className="uf-sidebar-header"
          style={{ backgroundColor: brandBg, color: brandColor }}
        >
          {brand}
          <button
            type="button"
            className="uf-sidebar-close"
            aria-label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
          >
            ✕
          </button>
        </div>
        <ul className="uf-sidebar-list">
          {sidebarItems.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <li
                key={item.key}
                onClick={() => handleSelect(item.key)}
                style={{
                  padding: itemPadding,
                  cursor: "pointer",
                  borderBottom: `1px solid ${itemBorderColor}`,
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  backgroundColor: isActive ? "#001f3f" : "transparent",
                  color: isActive ? "#ffc107" : "white",
                  fontWeight: isActive ? "bold" : "normal",
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="uf-main">
        <header className="uf-topbar">
          <div className="uf-topbar-left">
            <button
              type="button"
              className="uf-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
            >
              ☰
            </button>
            <div style={{ minWidth: 0 }}>{topbarLeft}</div>
          </div>
          {topbarRight && <div>{topbarRight}</div>}
        </header>

        <main className="uf-content">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;
