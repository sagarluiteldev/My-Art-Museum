export const chapterSections = [
  {
    id: 'arrival',
    index: '01',
    label: 'Arrival',
    title: 'A private collection staged like a film opening.',
    description:
      'The first viewport stays calm and architectural so the space feels expensive before the choreography begins.',
  },
  {
    id: 'collection',
    index: '02',
    label: 'Collection',
    title: 'Every wall becomes a chapter instead of a gallery grid.',
    description:
      'The route alternates left and right reveals so visitors feel guided, not dumped into an endless corridor.',
  },
  {
    id: 'immersion',
    index: '03',
    label: 'Immersion',
    title: 'Scroll behaves like a dolly move through the exhibition.',
    description:
      'The spatial flow is designed to mirror the rhythm of a physical walkthrough, where every transition is as deliberate as the placement of the frames themselves.',
  },
  {
    id: 'finale',
    index: '04',
    label: 'Finale',
    title: 'The far wall now earns a proper climax.',
    description:
      'A held ending, quieter UI, and warmer light give the last artwork the feeling of a destination rather than a stop.',
  },
];

export const collectionStats = [
  { value: '09', label: 'Curated artworks' },
  { value: '100m', label: 'Narrative corridor' },
  { value: '1890—Now', label: 'Historical breadth' },
];

export const curatorialPrinciples = [
  {
    title: 'The Narrative of Shadow',
    body: 'We treat darkness not as an absence, but as a deliberate canvas. By controlling the fall of light, we guide the eye to discover details that would be lost in a traditional, flat gallery environment.',
  },
  {
    title: 'Spatial Resonance',
    body: 'Every painting is placed to echo the architectural rhythm of the corridor. The distance between frames isn\'t calculated for efficiency, but for the breath required between visual chapters.',
  },
  {
    title: 'The Silent Dialogue',
    body: 'The museum is designed to be a conversation between the viewer and the void. Minimalist informational layers serve only to provide context, ensuring the artwork remains the primary voice in the room.',
  },
];

export const immersiveHighlights = [
  {
    title: 'Sonic Atmospheres',
    body: 'The collection is accompanied by a soundscape designed to react to your proximity, creating a unique auditory "halo" around each individual masterpiece.',
  },
  {
    title: 'Temporal Continuity',
    body: 'As you move through the space, time feels suspended. The transition between physical stillness and curated motion is seamless, prioritizing the visitor\'s inner pace.',
  },
  {
    title: 'Curatorial Precision',
    body: 'From the grain of the floorboards to the bloom of the spotlight, every detail is authored to evoke a sense of permanence and prestige rare in the modern world.',
  },
];

export const wallArtworks = [
  {
    url: 'https://picsum.photos/id/237/1000/1000',
    width: 5,
    height: 5,
    position: [-9.8, 5, -8],
    rotation: [0, Math.PI / 2, 0],
    title: 'The Loyal Watcher',
    desc: 'Oil on canvas, 1890.',
    chapter: 'arrival',
    location: 'Left wall',
  },
  {
    url: 'https://picsum.photos/id/10/800/1200',
    width: 5,
    height: 7.5,
    position: [-9.8, 5, -20],
    rotation: [0, Math.PI / 2, 0],
    title: 'Mist in the Valley',
    desc: 'Landscape. The ethereal quiet of dawn.',
    chapter: 'collection',
    location: 'Left wall',
  },
  {
    url: 'https://picsum.photos/id/1015/1000/1000',
    width: 5,
    height: 5,
    position: [-9.8, 5, -35],
    rotation: [0, Math.PI / 2, 0],
    title: "River's Edge",
    desc: 'Study of tidal shift.',
    chapter: 'immersion',
    location: 'Left wall',
  },
  {
    url: 'https://picsum.photos/id/28/1200/800',
    width: 6.5,
    height: 4,
    position: [9.8, 5, -12],
    rotation: [0, -Math.PI / 2, 0],
    title: "Ocean's Form",
    desc: 'Algorithmic painting. The relentless power of the sea.',
    chapter: 'arrival',
    location: 'Right wall',
  },
  {
    url: 'https://cdn.shopify.com/s/files/1/2659/1556/files/kdjf_6.jpg?v=1734924612',
    width: 5,
    height: 5,
    position: [9.8, 5, -28],
    rotation: [0, -Math.PI / 2, 0],
    title: 'Coastal Stones',
    desc: "Nature's architecture.",
    chapter: 'collection',
    location: 'Right wall',
  },
  {
    url: 'https://picsum.photos/id/1016/1200/800',
    width: 6.5,
    height: 5,
    position: [9.8, 5, -45],
    rotation: [0, -Math.PI / 2, 0],
    title: 'Canyon Echoes',
    desc: 'Earth tones and texture.',
    chapter: 'immersion',
    location: 'Right wall',
  },
  {
    url: 'https://sp-ao.shortpixel.ai/client/to_auto,q_glossy,ret_img,w_1024,h_576/https://homebodyhall.com/wp-content/uploads/2024/12/image.png',
    width: 5,
    height: 3,
    position: [0, 4, -88],
    rotation: [0, 0, 0],
    title: 'The Finale',
    desc: 'Masterpiece collection.',
    chapter: 'finale',
    location: 'Back wall',
  },
];

export const floorArtworks = [
  {
    url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTX9WDeZU6TGs5dnB-S0TczJWTwMcq2czvtvg&s',
    width: 2,
    height: 3,
    position: [-4.3, 0.06, -14],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Stored Memory',
    desc: 'Awaiting restoration.',
    chapter: 'collection',
    location: 'Floor archive',
  },
  {
    url: 'https://render.fineartamerica.com/images/images-profile-flow/400/images/artworkimages/mediumlarge/3/shady-path-alice-leggett.jpg',
    width: 2,
    height: 3,
    position: [3.5, 0.06, -21],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Flight',
    desc: 'Bird study.',
    chapter: 'collection',
    location: 'Floor archive',
  },
  {
    url: 'https://i.ebayimg.com/images/g/kOgAAOSwLWBZh3Ta/s-l400.jpg',
    width: 2,
    height: 3,
    position: [-1.6, 0.06, -31],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Bear',
    desc: 'Wildlife sketch.',
    chapter: 'immersion',
    location: 'Floor archive',
  },
  {
    url: 'https://5.imimg.com/data5/SELLER/Default/2020/11/TU/LR/PJ/68239602/4x6-feet-oil-canvas-painting-500x500.jpg',
    width: 2,
    height: 3,
    position: [4.4, 0.06, -39],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Void',
    desc: 'Fragmented Horizon.',
    chapter: 'immersion',
    location: 'Floor archive',
  },
  {
    url: 'https://i.ebayimg.com/images/g/ay8AAOSwuVBmz5Uq/s-l1600.jpg',
    width: 2,
    height: 3,
    position: [-5.1, 0.06, -52],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Clouds',
    desc: 'Atmospheric perspective.',
    chapter: 'finale',
    location: 'Floor archive',
  },
  {
    url: 'https://i.pinimg.com/564x/2b/3b/94/2b3b94f20a0177941548f25fe9d9f9d4.jpg',
    width: 2,
    height: 3,
    position: [1.9, 0.06, -63],
    rotation: [-Math.PI / 2, 0, 0],
    title: 'Bear II',
    desc: 'Wildlife sketch II.',
    chapter: 'finale',
    location: 'Floor archive',
  },
];
