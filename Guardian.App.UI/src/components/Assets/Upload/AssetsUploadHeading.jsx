import { useNavigate } from "react-router";

export function AssetsUploadHeading({ uploadedFiles }) {
  const navigate = useNavigate();
  return (
    <div className="dashboard-heading asset-upload-heading">
      <div>
        <button
          className="asset-timeline-back"
          type="button"
          onClick={() => navigate("/assets")}>
          &larr; Back to Assets
        </button>
        <p className="dashboard-eyebrow">Asset management</p>
        <h1>Upload assets</h1>
        <p className="dashboard-subtitle">
          Add your inventory files and keep every upload in one place.
        </p>
      </div>
      <span className="asset-upload-count">
        {uploadedFiles.length} {uploadedFiles.length === 1 ? "file" : "files"}
      </span>
    </div>
  );
}
