// Section / page heading. Plain sentence-case title in one colour, optional
// subtitle and action link. Use as="h1" for the main title at the top of a page.
// (The small capital "eyebrow" label and one-blue-word titles were removed on purpose:
// the hero is the only place that uses the two-colour brand treatment.)
export default function SectionHeading({
  as = 'h2',
  title,
  subtitle,
  align = 'left',
  theme = 'on-white', // 'on-white' | 'on-red' | 'on-grey' (coloured backgrounds use white text)
  action = null,
  className = '',
}) {
  const Tag = as;
  const alignClasses = align === 'center' ? 'text-center items-center' : 'text-left items-start';
  const onColour = theme !== 'on-white';

  return (
    <div className={`flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10 lg:mb-12 ${className}`}>
      <div className={`flex flex-col ${alignClasses}`}>
        {title && (
          <Tag className={`font-heading text-3xl sm:text-4xl lg:text-5xl font-light normal-case tracking-tight leading-[1.15] text-balance ${onColour ? 'text-white' : 'text-primary'}`}>
            {title}
          </Tag>
        )}
        {subtitle && (
          <p className={`mt-3 text-base sm:text-lg max-w-2xl leading-normal ${onColour ? 'text-white/90' : 'text-primary'}`}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
