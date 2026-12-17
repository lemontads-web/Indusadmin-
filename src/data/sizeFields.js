// The details a buyer can give for a product (all optional), asked by kind of
// heater: a band needs its inside diameter, an immersion heater its thread.
// Used on the product page and in the quote request list.
// `key` is what the team sees in the enquiry email and admin inbox ("Length (mm): 150").
const field = (label, unit, example) => ({ key: unit ? `${label} (${unit})` : label, label, unit, placeholder: `e.g. ${example}` });

const DIAMETER = field('Diameter', 'mm', '12');
const OUTSIDE = field('Outside diameter', 'mm', '200');
const INSIDE = field('Inside diameter', 'mm', '120');
const TUBE = field('Tube thickness', 'mm', '8');
const LENGTH = field('Length', 'mm', '150');
const WIDTH = field('Width', 'mm', '60');
const IN_TANK = field('Length in tank', 'mm', '300');
const LIQUID = field('What liquid?', '', 'water');
const POWER = field('Power', 'W', '1000');
const VOLTAGE = field('Voltage', 'V', '230');
const SENSOR = field('Sensor type', '', 'J or K');
const PROBE = field('Probe thickness', 'mm', '6');
const CABLE = field('Cable length', 'm', '2');

const BY_FAMILY = {
  'tubular-heaters': [TUBE, LENGTH, POWER, VOLTAGE],
  'cartridge-heaters': [DIAMETER, LENGTH, POWER, VOLTAGE],
  'band-heaters': [INSIDE, WIDTH, POWER, VOLTAGE],
  'coil-heaters': [INSIDE, LENGTH, POWER, VOLTAGE],
  'hot-runner-heaters': [INSIDE, LENGTH, POWER, VOLTAGE],
  'manifold-heaters': [TUBE, LENGTH, POWER, VOLTAGE],
  'glass-heaters': [TUBE, LENGTH, POWER, VOLTAGE],
  thermocouples: [SENSOR, PROBE, LENGTH, CABLE],
  'temperature-controllers': [SENSOR, VOLTAGE],
};

// Products that differ from the rest of their family
const BY_PRODUCT = {
  'ring-tubular-heaters': [OUTSIDE, TUBE, POWER, VOLTAGE],
  'concentric-ring-oven-heaters': [OUTSIDE, TUBE, POWER, VOLTAGE],
  'spiral-hot-plate-heaters': [OUTSIDE, TUBE, POWER, VOLTAGE],
  'screw-plug-immersion-heaters': [field('Thread size', 'inch', '1 1/4'), IN_TANK, LIQUID, POWER, VOLTAGE],
  'flange-immersion-heaters': [field('Flange size', 'mm', '100'), IN_TANK, LIQUID, POWER, VOLTAGE],
  'ptfe-immersion-heaters': [IN_TANK, LIQUID, POWER, VOLTAGE],
  'cast-in-plate-heaters': [LENGTH, WIDTH, POWER, VOLTAGE],
  'manifold-plate-heaters': [LENGTH, WIDTH, POWER, VOLTAGE],
  'ceramic-infrared-heaters': [LENGTH, WIDTH, POWER, VOLTAGE],
  'quartz-infrared-heater-modules': [LENGTH, WIDTH, POWER, VOLTAGE],
  'washer-nozzle-thermocouples': [SENSOR, field('Hole size', 'mm', '6'), CABLE],
};

// A family added later in the admin panel gets these
const DEFAULT = [DIAMETER, LENGTH, POWER, VOLTAGE];

// Takes a catalogue product, or a line of the buyer's list (which may be older
// and carry only the product's slug).
export const sizeFieldsFor = ({ slug, category }) => BY_PRODUCT[slug] || BY_FAMILY[category] || DEFAULT;
