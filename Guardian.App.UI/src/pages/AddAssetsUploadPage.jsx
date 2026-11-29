import { useState, useEffect } from "react";
import { Header } from "../components/Layout/Header";
import { AssetsUploadHeading } from "../components/Assets/Upload/AssetsUploadHeading";
import { AssetsDropzone } from "../components/Assets/Upload/AssetsDropzone";
import { AssetsUploadTable } from "../components/Assets/Upload/AssetsUploadTable";
import "../components/Assets/Upload/AddAssetsUpload.css";

export function AddAssetsUploadPage() {
  //load from sessionStorage when component starts
  const [uploadedFiles, setUploadedFiles] = useState(() => {
    const savedFiles = sessionStorage.getItem("uploadedFiles");

    return savedFiles ? JSON.parse(savedFiles) : [];
  });

  //save whenever a file is added, updated to Uploaded, or updated to Failed, the storage is updated automatically.
  useEffect(() => {
    sessionStorage.setItem("uploadedFiles", JSON.stringify(uploadedFiles));
  }, [uploadedFiles]);

  return (
    <main className="page upload-page">
      <Header activeView="" setActiveView={() => {}} />

      <section className="page-content asset-upload-content">
        <AssetsUploadHeading uploadedFiles={uploadedFiles} />

        <AssetsDropzone setUploadedFiles={setUploadedFiles} />

        <AssetsUploadTable uploadedFiles={uploadedFiles} />
      </section>
    </main>
  );
}
