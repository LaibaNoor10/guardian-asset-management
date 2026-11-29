import {
  getDonutItems,
  getValue,
  getDonutGradient,
} from "../../../config/dashboardConfig";

export function AssetStatusDonutChart({ dashboard }) {
  const donutItems = getDonutItems(dashboard);
  const donutGradient = getDonutGradient(donutItems);

  const totalAssets = getValue(dashboard, "totalAssets", "TotalAssets");
  return (
    <article className="dashboard-card status-card">
      <div className="card-heading">
        <div>
          <p className="card-kicker">Current breakdown</p>
          <h2>Asset status</h2>
        </div>
      </div>
      <div className="donut-layout">
        <div className="donut-chart" style={{ background: donutGradient }}>
          <div>
            <strong>{totalAssets}</strong>
            <span>Total assets</span>
          </div>
        </div>
        <div className="legend">
          {donutItems.map((item) => (
            <span key={item.label}>
              <i className={`legend-dot ${item.tone}`} />
              {item.label} <b>{item.value}</b>
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
