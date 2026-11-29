import { useNavigate } from "react-router";

export function AssetsHeading() {
  const navigate = useNavigate();
  return (
    <div className="assets-page-heading">
      <div>
        <p className="dashboard-eyebrow">Asset management</p>
        <h1>Assets</h1>
        <p className="dashboard-subtitle">
          View, organize, and manage every asset in your workspace.
        </p>
      </div>
      <button
        className="dashboard-action"
        type="button"
        onClick={() => navigate("/add-assets")}>
        <span aria-hidden="true">+</span> Add Assets
      </button>
    </div>
  );
}
