import { useRef, useState } from "react";
import { bulkInsertByAssetUpload } from "../../../services/assetsService";
import { createFileRow } from "../../../utils/fileUpload";

export function AssetsDropzone({ setUploadedFiles }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  //Receives files from drag-drop/browse files
  async function addFiles(fileList) {
    //convert fileList to Array, because browser gives FileList not a real array
    const files = Array.from(fileList);

    //loop through files, processes each file one by one
    for (const file of files) {
      //create uploading row that will be shown in the upload table.
      const fileRow = {
        ...createFileRow(file),
        status: "Uploading...",
      };

      setUploadedFiles((currentFiles) => [...currentFiles, fileRow]);

      try {
        //upload API call, sends file to backend it waits until upload finishes
        await bulkInsertByAssetUpload(file);

        //update the status of the uploaded files
        const fileRow = {
          ...createFileRow(file),
          status: "Uploaded",
        };

        //updating state, react passes current state e.g.[{name:"old.csv"}]
        setUploadedFiles((currentFiles) =>
          currentFiles.map((f) =>
            f.id === fileRow.id ? { ...f, status: "Uploaded" } : f,
          ),
        );

        // eslint-disable-next-line no-unused-vars
      } catch (error) {
        //update the status of the uploaded files
        setUploadedFiles((currentFiles) =>
          currentFiles.map((f) =>
            f.id === fileRow.id ? { ...f, status: "Failed" } : f,
          ),
        );
      }
    }
  }

  //Runs when file dropped
  function handleDrop(event) {
    //without this browser may try opening file.
    event.preventDefault();

    //remove highlight
    setIsDragging(false);

    //start upload: gets dropped files
    addFiles(event.dataTransfer.files);
  }

  //Runs when user selects files
  function handleFileInput(event) {
    //get files
    addFiles(event.target.files);

    //Important because selecting same file again won't trigger change event unless reset.
    event.target.value = "";
  }

  return (
    <section
      className={`asset-dropzone${isDragging ? " is-dragging" : ""}`}
      //when file enters dropzone, prevent default and show highlight
      onDragEnter={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      //required for droppping to work, without it onDrop() won't fire.
      onDragOver={(event) => event.preventDefault()}
      //runs when dragging leaves area.
      onDragLeave={(event) => {
        //Prevents flickering when moving between child elements.
        if (event.currentTarget === event.target) setIsDragging(false);
      }}
      onDrop={handleDrop}>
      <span className="upload-mark" aria-hidden="true">
        +
      </span>
      <h2>Drop your files here</h2>
      <p>Only CSV file supported and up to 25 MB</p>
      <button
        className="upload-button"
        type="button"
        //programmatically clicks hidden file input.
        onClick={() => fileInputRef.current?.click()}>
        Browse files
      </button>
      <input
        //React automatically stores the DOM element inside: fileInputRef.current
        ref={fileInputRef}
        className="visually-hidden"
        type="file"
        accept=".csv"
        multiple
        onChange={handleFileInput}
      />
    </section>
  );
}
