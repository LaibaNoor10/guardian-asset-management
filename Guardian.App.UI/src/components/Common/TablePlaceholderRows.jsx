export function TablePlaceholderRows({
  count,
  colSpan,
  showEmptyMessage,
  emptyMessage = "No records found.",
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <tr
          className="assets-page-table-placeholder"
          key={`placeholder-${index}`}>
          <td colSpan={colSpan}>
            {showEmptyMessage && index === 0 ? emptyMessage : ""}
          </td>
        </tr>
      ))}
    </>
  );
}
