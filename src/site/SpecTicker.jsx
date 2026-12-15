// A slow mono line of real catalogue facts, the kinetic-type strip from the
// Awwwards research. Pauses on hover; a still, scrollable line under reduced
// motion. The second copy is hidden from screen readers.
const FACTS = [
  ['Coil heaters', 'up to 450 °C'],
  ['Sheaths', 'SS · Copper · Inconel · Titanium'],
  ['Thermocouples', 'J · K · R · S · N'],
  ['Band heaters', 'Mica · Ceramic · Brass sealed'],
  ['Cartridge', 'Low and high density · Split'],
  ['Built', 'to your drawing'],
  ['Price', 'within 1 working day'],
  ['Since', '2002'],
];

const Row = ({ hidden }) => (
  <div className="ih-ticker-row" aria-hidden={hidden || undefined}>
    {FACTS.map(([k, v]) => <span key={k}>{k} <b>{v}</b></span>)}
  </div>
);

export default function SpecTicker() {
  return (
    <div className="ih-ticker" role="region" aria-label="Key facts">
      <div className="ih-ticker-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
