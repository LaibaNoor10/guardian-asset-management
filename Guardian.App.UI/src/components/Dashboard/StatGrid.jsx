import { StatIcon } from "../../components/Icons/Icons";
import { getStats } from "../../config/dashboardConfig";

export function StatGrid({ dashboard }) {
  const stats = getStats(dashboard);

  return (
    <div className="stat-grid">
      {stats.map((stat) => {
        const changeValue = Number.parseFloat(stat.change);
        const isNoChange = Number.isFinite(changeValue) && changeValue === 0;

        return (
          <article className="stat-card" key={stat.label}>
            <div className={`stat-icon-wrap ${stat.tone}`}>
              <StatIcon type={stat.icon} />
            </div>
            <p>{stat.label}</p>
            <strong>{stat.value}</strong>
            <span className={`stat-change ${getChangeTone(stat, changeValue)}`}>
              {isNoChange ? (
                <small>No change from last month</small>
              ) : (
                <>
                  {stat.change} <small>{stat.note}</small>
                </>
              )}
            </span>
          </article>
        );
      })}
    </div>
  );
}

function getChangeTone(stat, changeValue) {
  if (!Number.isFinite(changeValue) || changeValue === 0) return "neutral";

  const isIncrease = changeValue > 0;
  const isPositiveChange =
    stat.changeDirection === "inverse" ? !isIncrease : isIncrease;
  return isPositiveChange ? "positive" : "negative";
}
