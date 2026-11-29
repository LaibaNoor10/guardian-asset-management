//Converts file size from bytes into a human-readable format.
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

//Receives the file object and return file.type if exists, otherwise use extension
function formatFileType(file) {
  const extension = file.name.includes(".")
    ? file.name.split(".").pop().toUpperCase()
    : "FILE";

  return file.type || extension;
}

//Creates an object that will be shown in the upload table.
export function createFileRow(file) {
  return {
    id: `${file.name}-${file.lastModified}-${file.size}`,
    name: file.name,
    type: formatFileType(file),
    size: formatFileSize(file.size),
    //modified: file.lastModified ? new Date(file.lastModified).toLocaleDateString() : "Just now",
    uploaded: new Date().toLocaleDateString(),
    status: "Ready",
  };
}
