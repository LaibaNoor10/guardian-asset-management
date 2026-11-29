export function Pagination({ page, totalPages, onPage }) {
  return (
    <div className="reports-pagination">
      <span>
        Page {page} of {totalPages}
      </span>
      <div>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
