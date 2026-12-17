import RouterLink from './RouterLink';
import AddToEnquiryButton from './AddToEnquiryButton';
import SaveButton from '../components/SaveButton';
import { closeupOf } from '../utils/productPhotos';
import { whatsappLink } from '../utils/whatsapp';

// One product, one card, the photo first: a large close-up, the name, one
// sentence, and one line with Add to enquiry and a question on WhatsApp.
//   withSave  shows Save / Saved instead of the question (used on the Saved page)
export default function ProductCard({ product, headingLevel = 3, withSave = false }) {
  const href = `/products/${product.category}/${product.slug}`;
  const H = `h${headingLevel}`;
  const photo = closeupOf(product) || { src: product.images[0] };
  const question = `Hi Indus Heaters, I have a question about ${product.name}: ${window.location.origin}${href}`;
  return (
    <article className="il-pcard">
      {/* The photo repeats the name link, so it is hidden from keyboard and screen readers */}
      <RouterLink href={href} tabIndex={-1} aria-hidden="true" className="il-pcard-photo">
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 420px"
          alt=""
          width="1200"
          height="960"
          loading="lazy"
          decoding="async"
          style={{ viewTransitionName: `photo-${product.slug}` }}
        />
      </RouterLink>
      <H><RouterLink href={href}>{product.name}</RouterLink></H>
      {product.shortDescription && <p>{product.shortDescription}</p>}
      <div className="il-pcard-actions">
        <AddToEnquiryButton product={product} />
        {withSave
          ? <SaveButton product={product} />
          : <a href={whatsappLink(question)} target="_blank" rel="noopener noreferrer" aria-label={`Ask a question about ${product.name} on WhatsApp`}>Ask a question</a>}
      </div>
    </article>
  );
}
