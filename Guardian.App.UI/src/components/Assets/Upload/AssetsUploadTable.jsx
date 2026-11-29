export function AssetsUploadTable({ uploadedFiles }) {
  return (
    <section className="assets-table-section">
      <div className="assets-table-heading">
        <div>
          <p className="card-kicker">Uploaded files</p>
          <h2>Asset Inventory</h2>
        </div>
        <span>
          {uploadedFiles.length ? "Recently added" : "No uploads yet"}
        </span>
      </div>

      <div className="assets-table-wrap">
        <table className="assets-table">
          <thead>
            <tr>
              <th>File name</th>
              <th>Format</th>
              <th>Size</th>
              <th>Uploaded</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {uploadedFiles.length === 0 ? (
              <tr className="assets-empty-row">
                <td colSpan="5">Uploaded files will appear here.</td>
              </tr>
            ) : (
              uploadedFiles.map((file) => (
                <tr key={file.id}>
                  <td className="asset-file-name">
                    <span className="file-icon" aria-hidden="true">
                      ↗
                    </span>
                    {file.name}
                  </td>
                  <td>{file.type}</td>
                  <td>{file.size}</td>
                  <td>{file.uploaded}</td>
                  <td>
                    <span
                      className={
                        file.status === "Failed"
                          ? "asset-status-failed"
                          : "asset-status"
                      }>
                      {file.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
