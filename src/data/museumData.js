export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', rate: 1 },
  GBP: { code: 'GBP', symbol: '£', rate: 0.79 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92 },
  NOK: { code: 'NOK', symbol: 'kr ', rate: 10.8 },
  CAD: { code: 'CAD', symbol: 'CA$', rate: 1.38 },
};

export function formatMoney(usdAmount, currencyCode = 'USD', { decimals = 2 } = {}) {
  const currency = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = usdAmount * currency.rate;
  if (currencyCode === 'NOK') {
    return `${currency.symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }
  const formatted = decimals === 0 ? Math.round(converted).toString() : converted.toFixed(decimals);
  return `${currency.symbol}${formatted}`;
}

export const PAPER_OPTIONS = [
  { id: 'budget', label: 'Budget Art Paper', addUsd: 0, gsm: '200gsm Matte Satin' },
  { id: 'giclee', label: 'Giclée Fine Art Paper', addUsd: 25, gsm: '308gsm Archival Cotton' },
  { id: 'hahnemuhle', label: 'Hahnemühle Photo Rag', addUsd: 45, gsm: '310gsm Museum Rag' },
];

export const SIZE_OPTIONS = [
  { id: 'a3', label: '11.7 × 16.5" (A3)', short: 'A3', addUsd: 0 },
  { id: 'a2', label: '16.5 × 23.4" (A2)', short: 'A2', addUsd: 35 },
  { id: 'a1', label: '23.4 × 33.1" (A1)', short: 'A1', addUsd: 75 },
  { id: 'a0', label: '33.1 × 46.8" (A0)', short: 'A0', addUsd: 135 },
];

export const SIGNATURE_OPTIONS = [
  { id: 'unsigned', label: 'Unsigned', addUsd: 0 },
  { id: 'signed', label: 'Signed and Numbered', addUsd: 30 },
];

export const FRAME_OPTIONS = [
  { id: 'unframed', label: 'Unframed', addUsd: 0 },
  { id: 'classic', label: 'Classic frame', addUsd: 55 },
  { id: 'canvas', label: 'Framed canvas', addUsd: 85 },
];

export const FRAME_COLOURS = [
  { id: 'black', label: 'Black', hex: '#141413' },
  { id: 'white', label: 'White', hex: '#f5f4f0' },
];

export const galleryCollections = [
  {
    slug: 'arrival-studies',
    title: 'Arrival Studies',
    description:
      'Foundational studies in presence, horizon, and salt air. Bold brushwork and quiet portraiture staged at the opening arc of the circular gallery.',
    year: '2026',
  },
  {
    slug: 'land-and-horizon',
    title: 'Land & Horizon',
    description:
      'Atmospheric landscapes exploring morning mist, coastal stone geometry, and luminous alpine ridges across large-format studio editions.',
    year: '2026',
  },
  {
    slug: 'tidal-and-canyon',
    title: 'Tidal & Canyon',
    description:
      'Mineral pigments, shifting currents, and nocturnal horizons balancing raw earth textures against luminous sky gradients.',
    year: '2026',
  },
  {
    slug: 'atmospheric-finale',
    title: 'Atmospheric Finale',
    description:
      'Closing series focused on color fields, cloud formations, and sculptural warmth designed as anchor pieces for living spaces.',
    year: '2026',
  },
];

// User's original 7 wall paintings (kept intact and enriched with shop metadata)
export const wallArtworks = [
  {
    slug: 'the-loyal-watcher',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: 'https://picsum.photos/id/237/1000/1000',
    width: 5,
    height: 5,
    position: [-9.8, 5, -8],
    rotation: [0, Math.PI / 2, 0],
    title: 'The Loyal Watcher',
    desc: 'Oil on canvas, 1890.',
    blurb:
      'A study in quiet watchfulness and deep tonal contrast, balancing velvety obsidian shadows against warm highlights. Reproduced on archival cotton paper with deep pigment fidelity.',
    priceUsd: 65,
    editionSize: 100,
    chapter: 'arrival',
    location: 'Inner wall',
  },
  {
    slug: 'mist-in-the-valley',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: 'https://picsum.photos/id/10/800/1200',
    width: 5,
    height: 7.5,
    position: [-9.8, 5, -20],
    rotation: [0, Math.PI / 2, 0],
    title: 'Mist in the Valley',
    desc: 'Landscape. The ethereal quiet of dawn.',
    blurb:
      'Tall vertical panorama capturing cool morning fog rising through evergreen ridges above still water. Printed edge-to-edge for dramatic presence on tall walls.',
    priceUsd: 85,
    editionSize: 75,
    chapter: 'collection',
    location: 'Outer wall',
  },
  {
    slug: 'rivers-edge',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: 'https://picsum.photos/id/1015/1000/1000',
    width: 5,
    height: 5,
    position: [-9.8, 5, -35],
    rotation: [0, Math.PI / 2, 0],
    title: "River's Edge",
    desc: 'Study of tidal shift.',
    blurb:
      'Crisp emerald foliage and granite cliffs mirroring a winding river bend. Rich mid-tones hold delicate highlights across both matte and Hahnemühle museum papers.',
    priceUsd: 70,
    editionSize: 100,
    chapter: 'immersion',
    location: 'Inner wall',
  },
  {
    slug: 'oceans-form',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: 'https://picsum.photos/id/28/1200/800',
    width: 6.5,
    height: 4,
    position: [9.8, 5, -12],
    rotation: [0, -Math.PI / 2, 0],
    title: "Ocean's Form",
    desc: 'Algorithmic painting. The relentless power of the sea.',
    blurb:
      'Deep forest greens and sunlit river stones rendered in wide horizontal balance, evoking movement and stillness simultaneously.',
    priceUsd: 75,
    editionSize: 100,
    chapter: 'arrival',
    location: 'Outer wall',
  },
  {
    slug: 'coastal-stones',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: 'https://cdn.shopify.com/s/files/1/2659/1556/files/kdjf_6.jpg?v=1734924612',
    width: 5,
    height: 5,
    position: [9.8, 5, -28],
    rotation: [0, -Math.PI / 2, 0],
    title: 'Coastal Stones',
    desc: "Nature's architecture.",
    blurb:
      'Saturated twilight horizon glowing over neon ridges and mirrored river reflections. High-contrast chromatic depth designed to anchor contemporary interiors.',
    priceUsd: 60,
    editionSize: 100,
    chapter: 'collection',
    location: 'Outer wall',
  },
  {
    slug: 'canyon-echoes',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: 'https://picsum.photos/id/1016/1200/800',
    width: 6.5,
    height: 5,
    position: [9.8, 5, -45],
    rotation: [0, -Math.PI / 2, 0],
    title: 'Canyon Echoes',
    desc: 'Earth tones and texture.',
    blurb:
      'Warm sandstone strata bathed in late-afternoon desert light. Earth pigments and clean architectural geometry bring warmth to minimalist rooms.',
    priceUsd: 80,
    editionSize: 75,
    chapter: 'immersion',
    location: 'Outer wall',
  },
  {
    slug: 'the-finale',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: 'https://sp-ao.shortpixel.ai/client/to_auto,q_glossy,ret_img,w_1024,h_576/https://homebodyhall.com/wp-content/uploads/2024/12/image.png',
    width: 5,
    height: 3,
    position: [0, 4, -88],
    rotation: [0, 0, 0],
    title: 'The Finale',
    desc: 'Masterpiece collection.',
    blurb:
      'Translucent washes of amber, cobalt, and horizon mist layered in delicate watercolor texture. Designed as a serene focal point.',
    priceUsd: 95,
    editionSize: 50,
    chapter: 'finale',
    location: 'Outer wall',
  },
];

// User's original 6 floor archive paintings (kept intact and shoppable)
export const floorArtworks = [
  {
    slug: 'stored-memory',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTX9WDeZU6TGs5dnB-S0TczJWTwMcq2czvtvg&s',
    width: 2,
    height: 3,
    position: [-4.3, 0.06, -14],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Stored Memory',
    desc: 'Awaiting restoration.',
    blurb:
      'Intimate archival study preserved from the early studio folio. Compact vertical proportion suited for curated gallery walls and bedside pairings.',
    priceUsd: 45,
    editionSize: 100,
    chapter: 'collection',
    location: 'Floor archive',
  },
  {
    slug: 'flight',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: 'https://render.fineartamerica.com/images/images-profile-flow/400/images/artworkimages/mediumlarge/3/shady-path-alice-leggett.jpg',
    width: 2,
    height: 3,
    position: [3.5, 0.06, -21],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Flight',
    desc: 'Bird study.',
    blurb:
      'Delicate study of movement across sunlit canopy paths and dappled shadow. Printed with rich tonal gradation on archival paper.',
    priceUsd: 50,
    editionSize: 100,
    chapter: 'collection',
    location: 'Floor archive',
  },
  {
    slug: 'bear',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: 'https://i.ebayimg.com/images/g/kOgAAOSwLWBZh3Ta/s-l400.jpg',
    width: 2,
    height: 3,
    position: [-1.6, 0.06, -31],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Bear',
    desc: 'Wildlife sketch.',
    blurb:
      'Expressive brushwork capturing quiet strength and natural posture on warm studio ground.',
    priceUsd: 50,
    editionSize: 100,
    chapter: 'immersion',
    location: 'Floor archive',
  },
  {
    slug: 'void',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: 'https://5.imimg.com/data5/SELLER/Default/2020/11/TU/LR/PJ/68239602/4x6-feet-oil-canvas-painting-500x500.jpg',
    width: 2,
    height: 3,
    position: [4.4, 0.06, -39],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Void',
    desc: 'Fragmented Horizon.',
    blurb:
      'Bold textural knife work splitting light and shadow across a minimal abstracted horizon line.',
    priceUsd: 55,
    editionSize: 100,
    chapter: 'immersion',
    location: 'Floor archive',
  },
  {
    slug: 'clouds',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: 'https://i.ebayimg.com/images/g/ay8AAOSwuVBmz5Uq/s-l1600.jpg',
    width: 2,
    height: 3,
    position: [-5.1, 0.06, -52],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Clouds',
    desc: 'Atmospheric perspective.',
    blurb:
      'Soft layered sky gradients drifting between silver haze and warm evening light.',
    priceUsd: 55,
    editionSize: 100,
    chapter: 'finale',
    location: 'Floor archive',
  },
  {
    slug: 'bear-ii',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: 'https://i.pinimg.com/564x/2b/3b/94/2b3b94f20a0177941548f25fe9d9f9d4.jpg',
    width: 2,
    height: 3,
    position: [1.9, 0.06, -63],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Bear II',
    desc: 'Wildlife sketch II.',
    blurb:
      'Companion wildlife composition balancing loose expressive ink contours with warm earthy washes.',
    priceUsd: 50,
    editionSize: 100,
    chapter: 'finale',
    location: 'Floor archive',
  },
];

// Additional framed gallery slots to match shutabug.com corridor frame density;
// replace `url: null` with image URLs whenever new paintings are ready.
export const extraGalleryFrames = [
  {
    slug: 'reserved-frame-01',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: null,
    palette: ['#1d2432', '#c88d55', '#ede6d9'],
    width: 4.5,
    height: 5.5,
    title: 'Studio Frame 01',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved studio edition frame positioned along the opening gallery curve. Swap in your painting image anytime.',
    priceUsd: 60,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-02',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: null,
    palette: ['#2c2520', '#9b5b2d', '#f1ece2'],
    width: 5.2,
    height: 4.2,
    title: 'Studio Frame 02',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved horizontal studio frame along the opening arc. Ready for your upcoming painting release.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-03',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: null,
    palette: ['#232f28', '#89a087', '#efe9dc'],
    width: 4.2,
    height: 5.2,
    title: 'Studio Frame 03',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved inner-wall frame balancing the opening collection rhythm.',
    priceUsd: 55,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-04',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: null,
    palette: ['#3d2a22', '#d48b57', '#f5ede0'],
    width: 4.8,
    height: 5.6,
    title: 'Studio Frame 04',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved gallery frame in the Land & Horizon wing.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-05',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: null,
    palette: ['#1c2833', '#547a8e', '#eae6de'],
    width: 5.4,
    height: 4.4,
    title: 'Studio Frame 05',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved wide-format gallery frame ready for landscape works.',
    priceUsd: 70,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-06',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: null,
    palette: ['#2c2824', '#b89f7d', '#f2ece1'],
    width: 4.4,
    height: 5.0,
    title: 'Studio Frame 06',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved square study frame positioned on the curved inner wall.',
    priceUsd: 60,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-07',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: null,
    palette: ['#2e1d18', '#b05d42', '#efe7da'],
    width: 4.6,
    height: 5.8,
    title: 'Studio Frame 07',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved portrait frame along the outer horizon arc.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-08',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: null,
    palette: ['#18242b', '#4e7c7b', '#eae5dc'],
    width: 5.5,
    height: 4.5,
    title: 'Studio Frame 08',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved horizontal frame in the Tidal & Canyon wing.',
    priceUsd: 70,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-09',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: null,
    palette: ['#322219', '#c47a3a', '#f2ebe0'],
    width: 4.4,
    height: 5.4,
    title: 'Studio Frame 09',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved vertical frame curated for warm mineral works.',
    priceUsd: 60,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-10',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: null,
    palette: ['#242426', '#7b7870', '#ece8df'],
    width: 4.8,
    height: 4.8,
    title: 'Studio Frame 10',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved square inner-wall frame ready for upcoming studio pieces.',
    priceUsd: 60,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-11',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: null,
    palette: ['#2b1e1d', '#9e5347', '#f0e9dd'],
    width: 5.6,
    height: 4.3,
    title: 'Studio Frame 11',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved canyon palette frame positioned along the outer curve.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-12',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: null,
    palette: ['#1e272e', '#6f8798', '#edeae2'],
    width: 4.5,
    height: 5.4,
    title: 'Studio Frame 12',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved studio study frame on the outer corridor.',
    priceUsd: 60,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-13',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: null,
    palette: ['#25212b', '#7b6c94', '#eeeaeb'],
    width: 4.6,
    height: 5.5,
    title: 'Studio Frame 13',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved vertical frame in the Atmospheric Finale collection.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-14',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: null,
    palette: ['#222723', '#8a9978', '#efece4'],
    width: 5.2,
    height: 4.2,
    title: 'Studio Frame 14',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved inner-wall horizon frame ready for new artwork.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-15',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: null,
    palette: ['#2d241b', '#d19a52', '#f5efe4'],
    width: 4.8,
    height: 5.4,
    title: 'Studio Frame 15',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved closing arc frame bridging back to the entrance bay.',
    priceUsd: 70,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-16',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: null,
    palette: ['#262320', '#a98761', '#efeae0'],
    width: 4.6,
    height: 5.6,
    title: 'Studio Frame 16',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved portrait frame near the arrival gallery wing.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-17',
    collectionSlug: 'arrival-studies',
    collectionTitle: 'Arrival Studies',
    url: null,
    palette: ['#1d2228', '#7d93a1', '#ece9e1'],
    width: 5.2,
    height: 4.4,
    title: 'Studio Frame 17',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved landscape frame in the Arrival Studies wing.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-18',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: null,
    palette: ['#2b231b', '#bf7c48', '#f2ece1'],
    width: 4.5,
    height: 5.5,
    title: 'Studio Frame 18',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved warm horizon frame ready for upcoming studio additions.',
    priceUsd: 60,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-19',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: null,
    palette: ['#1f2924', '#638073', '#ede9df'],
    width: 5.4,
    height: 4.2,
    title: 'Studio Frame 19',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved sage landscape frame on the outer horizon wall.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-20',
    collectionSlug: 'land-and-horizon',
    collectionTitle: 'Land & Horizon',
    url: null,
    palette: ['#292624', '#9e9589', '#f3efe6'],
    width: 4.4,
    height: 5.2,
    title: 'Studio Frame 20',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved neutral tonal frame along the inner curve.',
    priceUsd: 60,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-21',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: null,
    palette: ['#2e211b', '#c96f4b', '#f2eae0'],
    width: 4.7,
    height: 5.5,
    title: 'Studio Frame 21',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved terracotta canyon frame ready for artwork placement.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-22',
    collectionSlug: 'tidal-and-canyon',
    collectionTitle: 'Tidal & Canyon',
    url: null,
    palette: ['#172026', '#46687a', '#ebe7df'],
    width: 5.5,
    height: 4.3,
    title: 'Studio Frame 22',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved oceanic study frame along the outer curve.',
    priceUsd: 70,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-23',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: null,
    palette: ['#292329', '#998099', '#efeceb'],
    width: 4.5,
    height: 5.4,
    title: 'Studio Frame 23',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved plum mist frame in the closing wing.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-24',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: null,
    palette: ['#24261f', '#8d9674', '#efece3'],
    width: 5.1,
    height: 4.3,
    title: 'Studio Frame 24',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved horizontal inner frame ready for artwork upload.',
    priceUsd: 65,
    editionSize: 100,
    isPlaceholder: true,
  },
  {
    slug: 'reserved-frame-25',
    collectionSlug: 'atmospheric-finale',
    collectionTitle: 'Atmospheric Finale',
    url: null,
    palette: ['#211c19', '#b8834d', '#f4ede1'],
    width: 4.8,
    height: 5.6,
    title: 'Studio Frame 25',
    desc: 'Reserved corridor frame — ready for artwork upload.',
    blurb: 'Reserved warm amber finale frame ready for new paintings.',
    priceUsd: 70,
    editionSize: 100,
    isPlaceholder: true,
  },
];

// Real shop artworks (the user's 13 paintings, grouped by collection)
export const shopArtworks = [...wallArtworks, ...floorArtworks];

// All 38 frames shown in the 3D gallery view (ordered with the 13 real paintings featured first,
// followed by all reserved studio frames, so the shop clothesline mirrors the full 3D corridor)
export const allGalleryArtworks = [
  wallArtworks[3], // Ocean's Form
  wallArtworks[0], // The Loyal Watcher
  wallArtworks[1], // Mist in the Valley
  wallArtworks[4], // Coastal Stones
  wallArtworks[2], // River's Edge
  wallArtworks[5], // Canyon Echoes
  wallArtworks[6], // The Finale
  floorArtworks[0], // Stored Memory
  floorArtworks[1], // Flight
  floorArtworks[2], // Bear
  floorArtworks[3], // Void
  floorArtworks[4], // Clouds
  floorArtworks[5], // Bear II
  ...extraGalleryFrames,
];

export function getCollectionBySlug(slug) {
  return galleryCollections.find((col) => col.slug === slug) || galleryCollections[0];
}

export function getArtworksByCollection(slug, { includePlaceholders = false } = {}) {
  const source = includePlaceholders ? allGalleryArtworks : shopArtworks;
  return source.filter((art) => art.collectionSlug === slug);
}

export function getArtworkBySlug(collectionSlug, productSlug) {
  return (
    shopArtworks.find(
      (art) => art.collectionSlug === collectionSlug && art.slug === productSlug,
    ) ||
    extraGalleryFrames.find(
      (art) => art.collectionSlug === collectionSlug && art.slug === productSlug,
    ) ||
    shopArtworks.find((art) => art.slug === productSlug) ||
    null
  );
}

// Keep Info (/gallery) page metadata aligned with painting gallery & online print shop
export const chapterSections = [
  {
    id: 'arrival',
    index: '01',
    label: 'Arrival',
    title: 'A circular gallery built for browsing original paintings and editions.',
    description:
      'Step straight into the curved gallery corridor where natural perspective leads your eye from piece to piece.',
  },
  {
    id: 'collection',
    index: '02',
    label: 'Editions',
    title: 'Archival fine art prints crafted for collectors and interiors.',
    description:
      'Every painting in the gallery is available across museum-grade cotton rag papers, multiple formats, and custom solid frames.',
  },
  {
    id: 'immersion',
    index: '03',
    label: 'Walkthrough',
    title: 'Scroll, drag, and step up to any canvas before you collect.',
    description:
      'Inspect brushwork at scale inside the 3D space or browse the full print index in clothesline and editorial list views.',
  },
  {
    id: 'finale',
    index: '04',
    label: 'Studio',
    title: 'Small-batch releases, numbered editions, worldwide shipping.',
    description:
      'Each print run is produced to order with color-calibrated archival inks and protective flat or tube packaging.',
  },
];

export const collectionStats = [
  { value: '13', label: 'Original paintings' },
  { value: '04', label: 'Curated collections' },
  { value: '100%', label: 'Archival cotton editions' },
];

export const curatorialPrinciples = [
  {
    title: 'Archival Pigment Fidelity',
    body: 'Every print is produced with museum-grade archival inks on 200gsm to 310gsm cotton papers so tonal depth and subtle brushwork stay true for decades.',
  },
  {
    title: 'Gallery-Scale Viewing',
    body: 'Instead of flat thumbnails alone, the 3D circular gallery lets you walk past paintings in sequence, step closer on click, and judge proportions naturally.',
  },
  {
    title: 'Bespoke Framing Options',
    body: 'Order prints unframed, paired with clean Black or White classic solid wood frames, or stretched as ready-to-hang framed canvas editions.',
  },
];

export const immersiveHighlights = [
  {
    title: 'Curated Studio Releases',
    body: 'Each series brings together landscapes, portraiture, and atmospheric color studies ready to anchor living spaces and studios.',
  },
  {
    title: 'Direct Edition Sizing',
    body: 'Choose from A3, A2, A1, and A0 formats with transparent pricing and live multi-currency conversion across the shop.',
  },
  {
    title: 'Protected Global Delivery',
    body: 'Prints ship wrapped in acid-free tissue inside reinforced tubes or custom-fitted gallery crates with tracked international delivery.',
  },
];
