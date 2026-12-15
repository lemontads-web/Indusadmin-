import { Link } from 'react-router-dom';

export default function HeroButton({
  to,
  variant = 'solid', // 'solid' | 'outline' | 'white' | 'outline-white'
  children,
  icon: Icon = null,
  className = '',
}) {
  const baseStyles =
    'w-full md:w-auto md:min-w-[220px] h-[52px] px-8 rounded-full inline-flex items-center justify-center gap-3 font-heading font-light text-sm   transition-[background-color,color,border-color,transform,box-shadow] duration-300 select-none';

  let variantStyles = '';
  if (variant === 'solid') {
    variantStyles = 'bg-accent text-white border border-accent shadow-[0_10px_24px_-8px_rgba(19,111,168,0.55),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-accent-dark hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-8px_rgba(19,111,168,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] active:translate-y-0';
  } else if (variant === 'outline') {
    variantStyles = 'bg-white text-accent border border-accent/30 hover:bg-accent hover:text-white hover:border-accent active:translate-y-0';
  } else if (variant === 'white') {
    variantStyles = 'bg-white text-accent border border-white hover:bg-white/90 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0';
  } else if (variant === 'outline-white') {
    variantStyles = 'bg-transparent text-white border border-white hover:bg-white/15 hover:-translate-y-0.5 active:translate-y-0';
  }

  return (
    <Link to={to} className={`${baseStyles} ${variantStyles} ${className}`}>
      <span>{children}</span>
      {Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />}
    </Link>
  );
}
