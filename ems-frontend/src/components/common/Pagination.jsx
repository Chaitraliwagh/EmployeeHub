import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const PAGE_SIZE_OPTIONS = [5, 10, 20];

const Pagination = ({
  page,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
}) => {
  if (totalItems === 0) return null;

  const pages = [];
  const start = Math.max(1, page - 1);
  const end = Math.min(totalPages, start + 2);

  for (let p = start; p <= end; p++) pages.push(p);

  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <div className="ems-pagination">
      <span className="text-soft ems-pagination-summary">
        Showing <strong>{firstItem}</strong>–<strong>{lastItem}</strong> of{' '}
        <strong>{totalItems}</strong>
      </span>

      <div className="ems-pagination-controls">
        <button
          className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          <FiChevronLeft />
        </button>

        {start > 1 && (
          <>
            <button className="ems-page-btn" onClick={() => onPageChange(1)}>1</button>
            {start > 2 && <span className="ems-page-ellipsis">…</span>}
          </>
        )}

        {pages.map((p) => (
          <button
            key={p}
            className={`ems-page-btn ${p === page ? 'active' : ''}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}

        {end < totalPages && (
          <>
            {end < totalPages - 1 && <span className="ems-page-ellipsis">…</span>}
            <button className="ems-page-btn" onClick={() => onPageChange(totalPages)}>
              {totalPages}
            </button>
          </>
        )}

        <button
          className="ems-btn ems-btn-outline ems-btn-icon ems-btn-sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
        >
          <FiChevronRight />
        </button>
      </div>

      <label className="ems-page-size">
        Rows per page
        <select
          className="ems-select"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
};

export default Pagination;
