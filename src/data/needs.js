// Two more ways to find a heater, beside the product families:
//   NEEDS       what the buyer wants to heat   /products?need=tank
//   INDUSTRIES  the buyer's kind of factory    /products?industry=packaging
//
// Each entry says which products it shows, in any of three ways:
//   families  whole product families (category slugs)
//   slugs     single products
//   uses      a pattern looked up in the product's "Used for" list, so a product
//             added in the admin panel shows up here once that list is filled in
// The first slug (or family) also gives the entry its photo.
//
// DRAFT: the Indus Heaters team still has to check these lists
// (redesign-options/INDUS-DETAILS-FORM.xlsx, page 4).

export const NEEDS = [
  { slug: 'tank', label: 'Water or oil in a tank', lead: 'These heaters sit inside the tank and heat the liquid directly.', slugs: ['screw-plug-immersion-heaters', 'flange-immersion-heaters'], uses: /water tank|oil tank|water heater|boiler/i },
  { slug: 'chemicals', label: 'Acids and chemicals', lead: 'Heaters with a plastic cover that acid cannot eat.', slugs: ['ptfe-immersion-heaters'], uses: /acid|plating/i },
  { slug: 'air', label: 'Air, ovens and dryers', lead: 'Heaters that warm moving air, or the space inside an oven.', slugs: ['finned-air-heaters', 'concentric-ring-oven-heaters', 'ceramic-cartridge-heaters'], uses: /air duct|\boven|dryer/i },
  { slug: 'moulds', label: 'Moulds and metal blocks', lead: 'Heaters that fit inside the metal, or around a mould nozzle.', slugs: ['high-density-cartridge-heaters'], families: ['cartridge-heaters', 'coil-heaters', 'hot-runner-heaters', 'manifold-heaters'], not: ['ceramic-cartridge-heaters'] },
  { slug: 'barrels', label: 'Pipes and machine barrels', lead: 'Heaters that clamp around the outside.', slugs: ['ceramic-band-heaters'], families: ['band-heaters'] },
  { slug: 'surfaces', label: 'Drying and shaping without touching', lead: 'These heaters warm with rays, so nothing touches your product.', slugs: ['short-wave-infrared-heaters'], families: ['glass-heaters'], not: ['silica-glass-heaters'] },
  { slug: 'plates', label: 'Hot plates and sealing', lead: 'Flat heat, for plates and sealing machines.', slugs: ['cast-in-plate-heaters', 'spiral-hot-plate-heaters'], uses: /sealing|hot plate/i },
  { slug: 'control', label: 'Measure and control heat', lead: 'Sensors that read the temperature, and units that keep it steady.', slugs: ['head-type-thermocouples'], families: ['thermocouples', 'temperature-controllers'] },
];

// `picture`: the industry has a card in the deck on Home (public/images/industries).
// `slugs` without `uses`: no product names this industry yet, so the link is our own suggestion.
export const INDUSTRIES = [
  { slug: 'plastic', label: 'Plastic', picture: true, lead: 'Heat for melting plastic, and keeping it hot until it fills the mould.', slugs: ['ceramic-band-heaters'], uses: /plastic (?!bottle)|hot runner/i },
  { slug: 'packaging', label: 'Packaging', picture: true, lead: 'Heat for sealing bags and shrinking film.', slugs: ['high-density-cartridge-heaters', 'cast-in-plate-heaters', 'medium-wave-quartz-infrared-heaters'], uses: /packag|sealing|shrink/i },
  { slug: 'food-processing', label: 'Food processing', picture: true, lead: 'Heat for cooking, baking, drying and packing food.', slugs: ['concentric-ring-oven-heaters'], uses: /food/i },
  { slug: 'medical', label: 'Medical', picture: true, lead: 'Heat for medical machines.', slugs: ['u-shaped-tubular-heaters'], uses: /medical/i },
  { slug: 'automotive', label: 'Automotive', picture: true, lead: 'Heat for moulding plastic parts and drying paint.', slugs: ['short-wave-infrared-heaters', 'ceramic-band-heaters', 'high-density-cartridge-heaters', 'hot-runner-nozzle-with-coil-heater', 'manifold-heaters'] },
  { slug: 'foundry', label: 'Metal casting', picture: true, lead: 'Heat for moulds and metal blocks.', slugs: ['split-type-cartridge-heaters'], uses: /metal casting/i },
  { slug: 'power-plant', label: 'Power plants', picture: true, lead: 'Heat for water, oil and air.', slugs: ['screw-plug-immersion-heaters', 'flange-immersion-heaters', 'finned-air-heaters'] },
  { slug: 'kitchen-equipment', label: 'Kitchens', picture: true, lead: 'Heat for ovens, hot plates and kettles.', slugs: ['spiral-hot-plate-heaters'], uses: /kitchen|kettle/i },
  { slug: 'rubber', label: 'Rubber', lead: 'Heat for shaping and hardening rubber.', slugs: ['mica-band-heaters'], uses: /rubber/i },
  { slug: 'cardboard-boxes', label: 'Cardboard boxes', lead: 'Heat for drying coated paper and for box making machines.', slugs: ['short-wave-infrared-heaters', 'high-density-cartridge-heaters', 'u-shaped-tubular-heaters'] },
  { slug: 'plastic-bottles', label: 'Plastic bottles', lead: 'Heat that softens the plastic before it is blown into a bottle.', slugs: ['short-wave-infrared-heaters'], uses: /bottle/i },
  { slug: 'moulds', label: 'Moulds', lead: 'Heat inside the mould, and at its nozzles.', slugs: ['manifold-heaters'], uses: /mould/i },
  { slug: 'painting', label: 'Painting and coating', lead: 'Heat for drying paint, ink and coatings.', slugs: ['short-wave-infrared-heaters'], uses: /paint|coating|lamination/i },
  { slug: 'liquids', label: 'Water, oil and chemicals', lead: 'Heat for liquids in tanks and baths.', slugs: ['flange-immersion-heaters'], uses: /water|\boil\b|chemical tank|liquid|acid|boiler/i },
  { slug: 'air-conditioning', label: 'Air conditioning', lead: 'Heat for moving air.', slugs: ['finned-air-heaters'], uses: /air (condition|duct)/i },
  { slug: 'cold-storage', label: 'Cold storage', lead: 'Heat that melts ice off the cooling parts.', slugs: ['u-shaped-tubular-heaters', 'double-ended-straight-tubular-heaters', 'serpentine-tubular-heaters'] },
];

const shows = (entry, product) =>
  !entry.not?.includes(product.slug) && (
    entry.slugs?.includes(product.slug) ||
    entry.families?.includes(product.category) ||
    (entry.uses ? (product.applications || []).some((a) => entry.uses.test(a)) : false)
  );

// The products of one entry. Those picked by name come first, in that order.
export function productsFor(entry, products) {
  const rank = (p) => { const i = (entry.slugs || []).indexOf(p.slug); return i < 0 ? 99 : i; };
  return products.filter((p) => shows(entry, p)).sort((a, b) => rank(a) - rank(b));
}

// Only entries that have something to show (a product can be hidden in the admin panel)
export const withProducts = (entries, products) => entries.filter((e) => products.some((p) => shows(e, p)));
