// "Cold steel to red-hot": product photos shot on white, recoloured for black
// panels. Inverting a photo of metal on white gives lit metal on black; a colour
// ramp then makes it look cold (steel), hot (heat) or, for sensors and
// controllers, cool blue. No cut-outs needed, so any photo added in the admin
// panel works. Nothing here changes the photo files.

// Sensing and control products don't heat up, so they turn blue instead.
const COOL = new Set(['thermocouples', 'temperature-controllers']);

const LUMA = '-0.266 -0.894 -0.09 0 1.17 -0.266 -0.894 -0.09 0 1.17 -0.266 -0.894 -0.09 0 1.17 0 0 0 1 0';
const RAMPS = {
  'gl-steel': ['0 0.07 0.17 0.29 0.42 0.55 0.67 0.77 0.84', '0 0.07 0.18 0.31 0.44 0.58 0.7 0.81 0.88', '0 0.08 0.19 0.32 0.47 0.61 0.74 0.85 0.93'],
  'gl-heat': ['0 0.127 0.357 0.576 0.781 0.914 1 1 1', '0 0.025 0.064 0.12 0.197 0.319 0.471 0.699 0.941', '0 0.016 0.021 0.028 0.039 0.086 0.157 0.386 0.843'],
  'gl-cool': ['0 0.01 0.03 0.05 0.07 0.16 0.36 0.62 0.92', '0 0.07 0.17 0.29 0.43 0.58 0.72 0.85 0.97', '0 0.12 0.28 0.46 0.65 0.82 0.94 0.98 1'],
};

// Rendered once by MainLayout
export function GlowFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      {Object.entries(RAMPS).map(([id, [r, g, b]]) => (
        <filter key={id} id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={LUMA} />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={r} />
            <feFuncG type="table" tableValues={g} />
            <feFuncB type="table" tableValues={b} />
          </feComponentTransfer>
        </filter>
      ))}
    </svg>
  );
}

// Catalogue photo on a black surface: steel, warming up when its link is
// hovered or focused (touch screens: when it scrolls into view). `hot` keeps it lit.
export default function Glow({ src, alt = '', category, hot = false, priority = false, className = '' }) {
  const img = { src, width: 898, height: 500, decoding: 'async', loading: priority ? 'eager' : 'lazy' };
  return (
    <span className={`gl${hot ? ' is-hot' : ''}${COOL.has(category) ? ' is-cool' : ''} ${className}`.trim()}>
      <img {...img} alt={alt} className="gl-cold" />
      <img {...img} alt="" className="gl-hot" />
    </span>
  );
}
