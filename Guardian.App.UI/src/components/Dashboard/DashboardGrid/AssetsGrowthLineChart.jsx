import { useState } from "react";
import { getMonthlyAssetGrowth } from "../../../config/dashboardConfig";

export function AssetsGrowthLineChart({ dashboard }) {
  const [activeMonth, setActiveMonth] = useState(null);
  const monthlyAssetGrowth = getMonthlyAssetGrowth(dashboard);

  const chart = { left: 42, right: 578, top: 24, bottom: 164 };
  const tooltipWidth = 170;
  const tooltipHeight = 114;
  const maxCumulative = Math.max(
    1,
    ...monthlyAssetGrowth.map((month) => month.cumulative),
  );
  const points = monthlyAssetGrowth.map((month, index) => {
    const x =
      monthlyAssetGrowth.length > 1
        ? chart.left +
          (index / (monthlyAssetGrowth.length - 1)) * (chart.right - chart.left)
        : (chart.left + chart.right) / 2;
    const y =
      chart.bottom -
      (month.cumulative / maxCumulative) * (chart.bottom - chart.top);
    return { ...month, x, y };
  });
  const linePoints = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const gridLines = Array.from({ length: 5 }, (_, index) => {
    const value = (maxCumulative * index) / 4;
    const y = chart.bottom - (index / 4) * (chart.bottom - chart.top);
    return { value: Math.round(value), y, index };
  });
  const activePoint = points.find((point) => point.month === activeMonth);
  const tooltipX = activePoint
    ? Math.max(
        chart.left,
        Math.min(activePoint.x + 12, chart.right - tooltipWidth),
      )
    : 0;
  const tooltipY = activePoint
    ? Math.max(
        4,
        Math.min(
          activePoint.y - tooltipHeight / 2,
          chart.bottom - tooltipHeight,
        ),
      )
    : 0;

  return (
    <article className="dashboard-card inventory-card">
      <div className="card-heading">
        <div>
          <p className="card-kicker">Asset overview</p>
          <h2>Asset Growth</h2>
        </div>
      </div>

      <svg
        className="asset-growth-chart"
        viewBox="0 0 600 210"
        role="img"
        aria-label="Total assets at the end of each month"
        onMouseLeave={() => setActiveMonth(null)}>
        {gridLines.map((line) => (
          <g key={line.index}>
            <line
              className="asset-growth-gridline"
              x1={chart.left}
              x2={chart.right}
              y1={line.y}
              y2={line.y}
            />
            <text
              className="asset-growth-y-label"
              x={chart.left - 10}
              y={line.y + 3}
              textAnchor="end">
              {line.value}
            </text>
          </g>
        ))}
        {points.length > 1 && (
          <polyline className="asset-growth-line" points={linePoints} />
        )}
        {points.map((point) => (
          <g
            className="asset-growth-point-group"
            key={point.month}
            tabIndex={0}
            role="img"
            onMouseEnter={() => setActiveMonth(point.month)}
            onFocus={() => setActiveMonth(point.month)}
            onBlur={() => setActiveMonth(null)}
            aria-label={`${point.month}: ${point.cumulative} total assets, ${point.newAsset} new assets, ${point.active} active, ${point.underRepair} under repair, ${point.decommissioned} decommissioned`}>
            <circle
              className="asset-growth-point"
              cx={point.x}
              cy={point.y}
              r="5"
            />
            <text
              className="asset-growth-value"
              x={point.x}
              y={point.y - 11}
              textAnchor="middle">
              {point.cumulative}
            </text>
            <text
              className="asset-growth-month"
              x={point.x}
              y={chart.bottom + 25}
              textAnchor="middle">
              {point.month}
            </text>
          </g>
        ))}
        {activePoint && (
          <g
            className="asset-growth-tooltip"
            transform={`translate(${tooltipX}, ${tooltipY})`}
            aria-hidden="true">
            <rect
              className="asset-growth-tooltip-box"
              width={tooltipWidth}
              height={tooltipHeight}
              rx="5"
            />
            <text className="asset-growth-tooltip-heading" x="14" y="23">
              {activePoint.month}: {activePoint.cumulative} total assets
            </text>
            <text className="asset-growth-tooltip-label" x="14" y="44">
              New assets
            </text>
            <text className="asset-growth-tooltip-value" x="156" y="44">
              {activePoint.newAsset}
            </text>
            <text className="asset-growth-tooltip-label" x="14" y="62">
              Active
            </text>
            <text className="asset-growth-tooltip-value" x="156" y="62">
              {activePoint.active}
            </text>
            <text className="asset-growth-tooltip-label" x="14" y="80">
              Under repair
            </text>
            <text className="asset-growth-tooltip-value" x="156" y="80">
              {activePoint.underRepair}
            </text>
            <text className="asset-growth-tooltip-label" x="14" y="98">
              Decommissioned
            </text>
            <text className="asset-growth-tooltip-value" x="156" y="98">
              {activePoint.decommissioned}
            </text>
          </g>
        )}
      </svg>
    </article>
  );
}
