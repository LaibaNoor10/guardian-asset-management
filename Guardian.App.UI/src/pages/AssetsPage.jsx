import { useEffect, useState } from "react";
import { Header } from "../components/Layout/Header";
import { getAssets } from "../services/assetsService";
import { normalizeAsset } from "../utils/table";
import { AssetsHeading } from "../components/Assets/AssetsHeading";
import { AssetsSummaryGrid } from "../components/Assets/AssetsSummaryGrid";
import { AssetsWorkspaceToolbar } from "../components/Assets/Table/AssetsWorkspaceToolbar";
import { AssetsTable } from "../components/Assets/Table/AssetsTable";
import "../components/Dashboard/Dashboard.css";
import "../components/Assets/AssetsPage.css";

//Determines whether an asset belongs to the selected tab.
function matchesTab(asset, tab) {
  if (tab === "All Assets") return true;
  if (tab === "Under Repair")
    return asset.device_State.toLowerCase().includes("repair");
  if (tab === "Decommissioned")
    return asset.device_State.toLowerCase().includes("decommission");
  if (tab === "Billing")
    return asset.device_State.toLowerCase().includes("active");
  return asset.device_State.toLowerCase().includes("newasset");
}

export function AssetsPage() {
  const pageSize = 10;
  const [activeTab, setActiveTab] = useState("All Assets");
  const [search, setSearch] = useState("");
  const [assets, setAssets] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalAssets, setTotalAssets] = useState(0);
  const [summaryRefresh, setSummaryRefresh] = useState(0);

  useEffect(() => {
    //prevents state updates after component unmounts.
    let isCurrent = true;

    //getting assets from backend using API
    async function getAssetsData() {
      try {
        const response =
          (await getAssets(currentPage, pageSize, search, activeTab)) || [];
        const items = response?.assets || [];
        const total =
          response?.totalCount ??
          response?.totalAssets ??
          response?.total ??
          items.length;

        //checks: components still exists && data exsits then converts every asset
        if (isCurrent && items.length) {
          const normalizedAssets = items.map(normalizeAsset);

          setAssets(normalizedAssets);
          setTotalAssets(total);
        }
      } catch (error) {
        console.error("Error fetching assets:", error);
      }
    }

    getAssetsData();

    return () => {
      isCurrent = false;
    };
  }, [currentPage, pageSize, search, activeTab]);

  //Filters the assets
  const visibleAssets = assets.filter((asset) => {
    //create searchable text (e.g. "gps dubai")
    const searchable = Object.values(asset).join(" ").toLowerCase();
    return (
      //return filter result (e.g. activeTab = "Under Repair" search = "gps")
      matchesTab(asset, activeTab) && searchable.includes(search.toLowerCase())
    );
  });

  function handleAssetUpdated(updatedAsset) {
    setAssets((currentAssets) =>
      currentAssets.map((asset) =>
        asset.id === updatedAsset.assetID
          ? { ...asset, ...updatedAsset }
          : asset,
      ),
    );
    setSummaryRefresh((value) => value + 1);
  }

  const totalPages = Math.max(1, Math.ceil(totalAssets / pageSize));

  function handleTabChange(tab) {
    setActiveTab(tab);
    setCurrentPage(1);
  }

  return (
    <main className="page dashboard-page assets-page">
      <Header activeView="Assets" setActiveView={() => {}} />

      <section className="page-content assets-page-content">
        <AssetsHeading />

        <AssetsSummaryGrid refreshKey={summaryRefresh} />

        <section className="assets-workspace">
          <AssetsWorkspaceToolbar
            search={search}
            setSearch={setSearch}
            visibleAssets={visibleAssets}
            activeTab={activeTab}
            setActiveTab={handleTabChange}
          />

          <AssetsTable
            visibleAssets={visibleAssets}
            onAssetUpdated={handleAssetUpdated}
            pageSize={pageSize}
          />

          <div className="assets-pagination" aria-label="Asset pagination">
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <div>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}>
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}>
                Next
              </button>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
