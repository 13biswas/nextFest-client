import Button from "@/components/common/Button.jsx";
export default function Pagination({ setPage, pagination, label }) {
  return (
    <nav aria-label={`${label} pages`}>
      <Button
        type="button"
        onClick={() => setPage(pagination.prevPage)}
        disabled={!pagination.hasPrev}
      >
        Previous
      </Button>

      <span>
        Page {pagination.page} of {pagination.totalPages}
      </span>

      <Button
        type="button"
        onClick={() => setPage(pagination.nextPage)}
        disabled={!pagination.hasNext}
      >
        Next
      </Button>
    </nav>
  );
}
