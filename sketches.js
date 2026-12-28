// The list of sketches. The homepage, the legends and the arrows are all built from this.
// To add one: create its folder, copy a block below, change the details.
//
//   key: the colour legend. Either [colour, label] dots, or one gradient: { gradient: '...', from: '...', to: '...' }

const SKETCHES = [
  {
    num: '01',
    folder: '01-Octoskin',
    title: 'Drifting oscillators',
    text: 'Nine hundred points drift on a noise field, each running its own clock. When one fires, it nudges its neighbours forward.',
    key: {
      gradient: 'hsl(200 75% 50%), hsl(260 75% 55%), hsl(320 75% 50%), hsl(20 75% 50%), hsl(80 65% 45%), hsl(140 65% 45%)',
      from: 'just fired', to: 'about to fire'
    },
    hint: 'watch them drift'
  },
  {
    num: '08',
    folder: '08-Octoskin',
    title: 'Excitable medium',
    text: 'Each cell fires when a neighbour crosses a threshold, then goes quiet. Circular waves travel across the skin and cancel out where they meet.',
    key: [['#5a300a', 'chromatophores'], ['#c8b022', 'xanthophores'], ['#d21637', 'erythrophores']],
    hint: 'click or drag to start a wave'
  },
  {
    num: '09',
    folder: '09-Octoskin',
    title: 'Pointillist skin',
    text: 'Hex-packed pigment cells over an iridescent ground, itself driven by a second, slower reaction-diffusion field.',
    key: [['#5a300a', 'chromatophores'], ['#c8b022', 'xanthophores'], ['#d2163c', 'erythrophores']],
    hint: 'click or drag to start a wave'
  },
  {
    num: '10',
    folder: '10-octoskin',
    title: 'Squid skin particles',
    text: 'Pigment cells drift on a loose hex grid over shimmering blue. They scatter from the cursor, and a click sends a ripple through the skin.',
    key: [['#5a300a', 'chromatophores'], ['#dcb446', 'xanthophores'], ['#d6183e', 'erythrophores'], ['#78ecdc', 'sparkle']],
    hint: 'move to disturb, click to flash'
  },
  {
    num: '11',
    folder: '11-Octoskin',
    title: 'Particles',
    text: 'Fine grains of pigment circle slowly in the dark. They scatter from the cursor, and a click sends a ripple outwards.',
    key: [['#9e5828', 'chromatophores'], ['#f0ce4e', 'xanthophores'], ['#e8244a', 'erythrophores'], ['#78ecdc', 'sparkle']],
    hint: 'move to scatter, click to explode'
  }
];
