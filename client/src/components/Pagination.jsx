import Icon from './Icon.jsx';

// Pagination (F10) : ‹ 1 2 3 ›
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="page-btn" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Page précédente">
        <Icon name="left" size={18} />
      </button>
      {pages.map((p) => (
        <button
          key={p} type="button" className={`page-btn${p === page ? ' is-active' : ''}`}
          aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button type="button" className="page-btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Page suivante">
        <Icon name="right" size={18} />
      </button>
    </nav>
  );
}
