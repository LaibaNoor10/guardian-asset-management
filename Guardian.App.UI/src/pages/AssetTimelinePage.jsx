import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Header } from "../components/Layout/Header";
import {
  getAssetByAssetId,
  getAssetEventDeatils,
} from "../services/assetsService";
import { SkeletonBlock } from "../components/Loading/SkeletonBlock";
import { normalizeAsset } from "../utils/table";
import { toCssClass } from "../utils/layout";
//import { formatDateForTimeline } from "../utils/time";
import { timelineEvents } from "../config/assetTimelineConfig";
import "../components/Dashboard/Dashboard.css";
import "../components/Assets/AssetsPage.css";

// function getTimelineEvents1(asset) {
//   return [
//     {
//       date: formatDateForTimeline(asset.createdDate),
//       title: "Asset registered",
//       description: `${asset.assetNumber} was added to the inventory by ${asset.createdBy}.`,
//       tone: "created",
//     },
//     {
//       date: "Current",
//       title: `Status: ${asset.deviceState}`,
//       description: `The asset is currently assigned to ${asset.account} and tracked with IMEI ${asset.imei}.`,
//       tone: "current",
//     },
//   ];
// }

export function AssetTimelinePage() {
  const { assetId } = useParams();
  const { assetNumber } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    async function loadAsset() {
      try {
        const data = await getAssetByAssetId(assetId);

        const eventsData = await getAssetEventDeatils(assetNumber);

        if (isCurrent && data && eventsData) {
          setAsset(normalizeAsset(data));
          setEvents(timelineEvents(eventsData));
        }
      } catch (error) {
        console.error("Error fetching asset timeline:", error);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadAsset();

    return () => {
      isCurrent = false;
    };
  }, [assetId, assetNumber]);

  return (
    <main className="page dashboard-page assets-page asset-timeline-page">
      <Header activeView="Assets" setActiveView={() => navigate("/assets")} />
      <section className="page-content assets-page-content">
        <button
          className="asset-timeline-back"
          type="button"
          onClick={() => navigate("/assets")}>
          &larr; Back to Assets
        </button>

        {isLoading && (
          <div
            className="asset-timeline-loading"
            role="status"
            aria-label="Loading asset timeline">
            <span className="sr-only">Loading asset timeline</span>
            <div className="asset-timeline-loading-heading">
              <div>
                <SkeletonBlock className="asset-timeline-skeleton-kicker" />
                <SkeletonBlock className="asset-timeline-skeleton-title" />
                <SkeletonBlock className="asset-timeline-skeleton-copy" />
              </div>
              <SkeletonBlock className="asset-timeline-skeleton-status" />
            </div>
            <div className="asset-timeline-summary">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index}>
                  <SkeletonBlock className="asset-timeline-skeleton-label" />
                  <SkeletonBlock className="asset-timeline-skeleton-value" />
                </div>
              ))}
            </div>
            <section className="asset-timeline-panel">
              <div className="asset-timeline-panel-heading">
                <div>
                  <SkeletonBlock className="asset-timeline-skeleton-kicker" />
                  <SkeletonBlock className="asset-timeline-skeleton-section-title" />
                </div>
              </div>
              <div className="asset-timeline-skeleton-events">
                {Array.from({ length: 4 }, (_, index) => (
                  <div className="asset-timeline-skeleton-event" key={index}>
                    <SkeletonBlock className="asset-timeline-skeleton-marker skeleton-square" />
                    <div>
                      <SkeletonBlock className="asset-timeline-skeleton-date" />
                      <SkeletonBlock className="asset-timeline-skeleton-event-title" />
                      <SkeletonBlock className="asset-timeline-skeleton-description" />
                      <SkeletonBlock className="asset-timeline-skeleton-description short" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
        {!isLoading && !asset && (
          <p className="asset-timeline-message">Asset not found.</p>
        )}
        {asset && (
          <>
            <header className="asset-timeline-heading">
              <div>
                <p className="card-kicker">Asset timeline</p>
                <h1>{asset.assetNumber}</h1>
                <p>
                  {asset.category} · {asset.vehicle} · {asset.serial_Number}
                </p>
              </div>
              <span
                className={`asset-page-status ${toCssClass(asset.deviceState)}`}>
                {asset.deviceState}
              </span>
            </header>

            <section className="asset-timeline-summary">
              <div>
                <span>Account</span>
                <strong>{asset.account}</strong>
              </div>
              <div>
                <span>Fleet</span>
                <strong>{asset.fleet}</strong>
              </div>
              <div>
                <span>Created by</span>
                <strong>{asset.createdBy}</strong>
              </div>
              <div>
                <span>IMEI</span>
                <strong>{asset.imei}</strong>
              </div>
            </section>

            <section
              className="asset-timeline-panel"
              aria-labelledby="timeline-title">
              <div className="asset-timeline-panel-heading">
                <div>
                  <p className="card-kicker">History</p>
                  <h2 id="timeline-title">What happened with this asset</h2>
                </div>
              </div>
              <ol className="asset-timeline-list">
                {events.map((event) => (
                  <li
                    className={`asset-timeline-event ${event.tone} ${
                      event.isCurrent ? "current" : ""
                    }`}
                    key={`${event.title}-${event.date}`}>
                    <span
                      className={`asset-timeline-marker ${event.tone} ${
                        event.isCurrent ? "current" : ""
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <time>{event.date}</time>
                      <h3>{event.title}</h3>
                      <p>{event.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
