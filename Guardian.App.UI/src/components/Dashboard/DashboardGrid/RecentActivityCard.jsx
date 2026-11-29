import { useNavigate } from "react-router";
import { getRecentActivities } from "../../../config/dashboardConfig";

export function RecentActivityCard({ dashboard }) {
  const navigate = useNavigate();
  const activity = getRecentActivities(dashboard);
  const recentActivities = activity.slice(0, 4);

  return (
    <article className="dashboard-card activity-card">
      <div className="card-heading">
        <div>
          <p className="card-kicker">Workspace pulse</p>
          <h2>Recent activity</h2>
        </div>
        <button
          className="text-link"
          type="button"
          onClick={() => navigate("/reports?report=recent-activity")}>
          View all
        </button>
      </div>
      <div className="activity-list">
        {recentActivities.map((item) => (
          <div className="activity-row" key={item.auditLogID}>
            <i className={`activity-dot ${item.tone}`} />
            <div>
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
            </div>
            <time>{item.time}</time>
          </div>
        ))}
      </div>
    </article>
  );
}
