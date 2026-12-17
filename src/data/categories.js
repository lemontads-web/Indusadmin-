// Single source of truth for product categories (names follow indusheaters.com).
// `slug` must match the `category` field in products.json.
const categories = [
  { slug: "tubular-heaters", label: "Tubular Heaters", image: "/images/products/main-image7.jpg", desc: "Metal tube heaters, straight or bent, for water, oil, air and ovens." },
  { slug: "cartridge-heaters", label: "Cartridge Heaters", image: "/images/products/main-image3.jpg", desc: "Rod-shaped heaters that fit inside a hole to heat metal parts." },
  { slug: "band-heaters", label: "Band Heaters", image: "/images/products/main-image9.jpg", desc: "Ring-shaped heaters that clamp around pipes and barrels." },
  { slug: "coil-heaters", label: "Coil Heaters", image: "/images/products/main-image5.jpg", desc: "Small, strong heaters wound like a spring. They work at up to 450°C." },
  { slug: "hot-runner-heaters", label: "Hot Runner Heaters", image: "/images/products/main-image1.jpg", desc: "Heaters for the nozzles that feed hot plastic into a mould." },
  { slug: "manifold-heaters", label: "Manifold Heaters", image: "/images/products/main-image6.jpg", desc: "Bent heaters that keep plastic hot inside a mould." },
  { slug: "glass-heaters", label: "Glass Heaters", image: "/images/products/main-image8.jpg", desc: "Glass and ceramic heaters that warm with rays, without touching." },
  { slug: "thermocouples", label: "Thermocouples", image: "/images/products/main-image2.jpg", desc: "Sensors that measure temperature." },
  { slug: "temperature-controllers", label: "Temperature Controllers", image: "/images/products/temperaturecontroller1.jpg", desc: "Units that show the temperature and control it." },
];

export const getCategory = (slug) => categories.find((c) => c.slug === slug);

export default categories;
