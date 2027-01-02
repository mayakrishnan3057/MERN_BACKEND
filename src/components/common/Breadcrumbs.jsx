import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ items = [] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <Home size={13} />
        Home
      </Link>
      {items.map((item, idx) => (
        <span key={`${item.label}-${idx}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <ChevronRight size={13} />
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span className="current">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
