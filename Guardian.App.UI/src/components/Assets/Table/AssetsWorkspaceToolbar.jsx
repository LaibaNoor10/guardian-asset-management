import { tabs } from "../../../config/assetFormConfig";

export function AssetsWorkspaceToolbar({
  search,
  setSearch,
  visibleAssets,
  activeTab,
  setActiveTab,
}) {
  return (
    <>
      <div className="assets-workspace-toolbar">
        <div
          className="assets-tabs"
          role="tablist"
          aria-label="Asset categories">
          {tabs.map((tab) => (
            <button
              className={activeTab === tab ? "active" : ""}
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}>
              {tab}
            </button>
          ))}
        </div>
        <label className="asset-search">
          <span aria-hidden="true">⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search assets"
            aria-label="Search assets"
          />
        </label>
      </div>

      <div className="assets-list-heading">
        <div>
          <p className="card-kicker">Inventory overview</p>
          <h2>{activeTab}</h2>
        </div>
        <span>{visibleAssets.length} assets</span>
      </div>
    </>
  );
}
