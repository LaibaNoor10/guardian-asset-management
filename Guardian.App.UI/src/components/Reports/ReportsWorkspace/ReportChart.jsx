import { money } from "../../../utils/money";

export function ReportChart({ config, rows, maximum, total }) {
  const formatValue = (value) =>
    config.metric === "amount" ? money(value) : Number(value) || 0;

  return (
    <section className="reports-visualization" aria-label={config.title}>
      <div className="reports-visualization-heading">
        <span>{config.title}</span>
        {formatValue(total)} {config.label.toLowerCase()}
      </div>
      {rows.length ? (
        config.type === "bar" ? (
          <div
            className="reports-column-chart"
            role="group"
            aria-label={config.title}>
            {rows.map((row) => {
              const value = Number(row[config.metric]) || 0;
              const barHeight = value
                ? Math.max(6, (value / maximum) * 85)
                : 0;
              return (
                <div
                  className="reports-column"
                  key={row.label}
                  aria-label={`${row.label}: ${formatValue(value)} ${config.label.toLowerCase()}`}>
                  <div className="reports-column-plot">
                    <strong
                      className="reports-column-value"
                      style={{ "--bar-height": `${barHeight}%` }}>
                      {formatValue(value)}
                    </strong>
                    <i
                      style={{ height: `${barHeight}%` }}
                    />
                  </div>
                  <span>{row.label}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className={`reports-chart${config.metric === "amount" ? " reports-chart-amount" : ""}`}
            role="group"
            aria-label={config.title}>
            {rows.map((row) => {
              const value = Number(row[config.metric]) || 0;
              return (
                <div className="reports-chart-row" key={row.label}>
                  <span title={row.label}>{row.label}</span>
                  <div className="reports-chart-track">
                    <i
                      style={{
                        width: `${value ? Math.max(4, (value / maximum) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <strong>{formatValue(value)}</strong>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <p className="reports-empty">No data for this report.</p>
      )}
    </section>
  );
}
