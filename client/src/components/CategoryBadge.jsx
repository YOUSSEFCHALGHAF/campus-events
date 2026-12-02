import { categoryLabel } from '../utils/format';

export default function CategoryBadge({ category }) {
  return <span className={`badge badge-${category}`}>{categoryLabel(category)}</span>;
}
