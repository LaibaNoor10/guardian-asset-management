import { useEffect, useRef, useState } from "react";

export function ReportsHeading({ onExportCsv, onExportPdf }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function exportAndClose(exportAction) {
    exportAction();
    setMenuOpen(false);
  }

  return (
    <div className="assets-page-heading reports-heading">
      <div>
        <p className="dashboard-eyebrow">Insights &amp; analysis</p>
        <h1>Reports &amp; Analytics</h1>
        <p className="dashboard-subtitle">
          Analyze Guardian&apos;s asset operations, billing performance, and
          historical trends.
        </p>
      </div>
      <div className="reports-actions">
        <div
          className="reports-export-menu"
          ref={menuRef}
          onMouseEnter={() => setMenuOpen(true)}
          onMouseLeave={() => setMenuOpen(false)}
          onFocus={() => setMenuOpen(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setMenuOpen(false);
          }}>
          <button
            type="button"
            className="reports-button primary"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}>
            Export
          </button>
          {menuOpen && (
            <div className="reports-export-options" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() => exportAndClose(onExportCsv)}>
                CSV Export
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => exportAndClose(onExportPdf)}>
                PDF Export
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
