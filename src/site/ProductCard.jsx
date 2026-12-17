import Photo from './Photo';
import RouterLink from './RouterLink';
import AddToEnquiryButton from './AddToEnquiryButton';
import SaveButton from '../components/SaveButton';
import { specLine } from '../utils/specSummary';
import { whatsappLink } from '../utils/whatsapp';

// One product, one card: photo, name, what it is for, one line of specs, then
// Add to enquiry, and under it the details page and a question on WhatsApp.
//   withSave  shows Save / Saved instead of the question (used on the Saved page)
export default function ProductCard({ product, showCategory = true, headingLevel = 3, withSave = false }) {
  const href = `/products/${product.category}/${product.slug}`;
  const specs = specLine(product.specs || []);
  const H = `h${headingLevel}`;
  const question = `Hi Indus Heaters, I have a question about ${product.name}: ${window.location.origin}${href}`;
  return (
    <article className="il-pcard">
      {/* The photo repeats the name link, so it is hidden from keyboard and screen readers */}
      <RouterLink href={href} tabIndex={-1} aria-hidden="true" className="il-pcard-photo">
        <Photo src={product.images[0]} alt="" width={1400} height={933} ratio={4 / 3} vtName={`photo-${product.slug}`} />
      </RouterLink>
      <div className="il-pcard-text">
        {showCategory && <span className="il-eyebrow">{product.categoryLabel}</span>}
        <H><RouterLink href={href}>{product.name}</RouterLink></H>
        {product.shortDescription && <p>{product.shortDescription}</p>}
        {specs && <span className="il-pcard-spec">{specs}</span>}
      </div>
      <div className="il-pcard-actions">
        <AddToEnquiryButton product={product} />
        <div className="il-pcard-links">
          <RouterLink href={href} aria-label={`Details of ${product.name}`}>Details</RouterLink>
          {withSave
            ? <SaveButton product={product} />
            : <a href={whatsappLink(question)} target="_blank" rel="noopener noreferrer" aria-label={`Ask a question about ${product.name} on WhatsApp`}>Ask a question</a>}
        </div>
      </div>
    </article>
  );
}
