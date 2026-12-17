import Title from './Title';

// Heater coil in side view: five loops between two straight leads
const COIL = (() => {
  const points = Array.from({ length: 121 }, (_, i) => {
    const t = (i / 120) * 10 * Math.PI;
    return `${(26 + (148 * i) / 120 - 13 * Math.sin(t)).toFixed(1)} ${(34 + 24 * Math.cos(t)).toFixed(1)}`;
  });
  return `M2 58 L${points.join(' L')} L198 58`;
})();

// Home headline. A coil winds out of "heat" and a measuring line, as on a
// drawing, runs out of "Built to"; both end where "Engineered" ends.
export default function HeroTitle() {
  return (
    <Title as="h1" className="il-h1 il-hero-title">
      <span>Engineered </span>
      <span className="il-row">
        <span>to <span className="il-blue-text">heat</span> </span>
        <svg viewBox="0 0 200 68" aria-hidden="true"><path className="il-stroke" d={COIL} pathLength="1" /></svg>
      </span>
      <span className="il-row">
        <span>Built to </span>
        <svg viewBox="0 0 200 68" aria-hidden="true" className="is-measure">
          <path className="il-stroke" d="M100 36 H3 M100 36 H197" pathLength="1" />
          <path className="il-ends" d="M3 14 V58 M197 14 V58 M19 26 L4 36 L19 46 M181 26 L196 36 L181 46" />
        </svg>
      </span>
      <span className="il-blue-text">perform</span>
    </Title>
  );
}
