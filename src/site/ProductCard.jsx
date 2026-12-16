import Photo from './Photo';
import Glow from './Glow';
import RouterLink from './RouterLink';
import AddToEnquiryButton from './AddToEnquiryButton';
import SaveButton from '../components/SaveButton';
import { specLine } from '../utils/specSummary';

// Product card: the real photo on white, which heats up when a mouse is over
// the card; then name, one line of specs and the two actions.
export default function ProductCard({ product, showCategory = true, headingLevel = 3, index }) {
  const href = `/products/${product.category}/${product.slug}`;
  const specs = specLine(product.specs || []) || product.shortDescription;
  const H = `h${headingLevel}`;
  return (
    <article className="il-pcard">
      {/* The photo repeats the name link, so it is hidden from keyboard and screen readers */}
      <RouterLink href={href} tabIndex={-1} aria-hidden="true" className="il-pcard-photo">
        {index != null && <span className="il-label il-pcard-n">{String(index + 1).padStart(2, '0')}</span>}
        <Photo src={product.images[0]} alt="" width={1400} height={933} ratio={4 / 3} vtName={`photo-${product.slug}`} />
        <Glow src={product.images[0]} category={product.category} hot />
      </RouterLink>
      <div className="il-pcard-text">
        {showCategory && <span className="il-label">{product.categoryLabel}</span>}
        <H><RouterLink href={href}>{product.name}</RouterLink></H>
        {specs && <span className="ih-mono">{specs}</span>}
        <div className="il-pcard-actions">
          <AddToEnquiryButton product={product} />
          <SaveButton product={product} />
        </div>
      </div>
    </article>
  );
}
