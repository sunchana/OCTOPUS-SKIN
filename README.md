# Octopus skin

A series of generative sketches of living cephalopod skin: squid, octopus, cuttlefish. They run in the browser, with nothing to install, and they are all still in progress.

**[Open the sketches](https://sunchana.github.io/OCTOPUS-SKIN/)**

Newest first.

## 11. Squid skin particles

<a href="https://sunchana.github.io/OCTOPUS-SKIN/11-Octoskin/index.html"><img src="https://sunchana.github.io/OCTOPUS-SKIN/thumbs/11.jpg" width="400" alt="Brown, gold and olive pigment cells over shimmering blue"></a>

**[Open 11](https://sunchana.github.io/OCTOPUS-SKIN/11-Octoskin/index.html)** (`11-Octoskin/`): pigment cells drift on a loose hex grid over shimmering blue. They scatter from the cursor, and a click sends a ripple through the skin.

## 10. Particles

<a href="https://sunchana.github.io/OCTOPUS-SKIN/10-Particles/index.html"><img src="https://sunchana.github.io/OCTOPUS-SKIN/thumbs/10.png" width="400" alt="A ring of brown, yellow and red pigment cells with nothing behind them"></a>

**[Open 10](https://sunchana.github.io/OCTOPUS-SKIN/10-Particles/index.html)** (`10-Particles/`): pigment cells circle slowly in the dark, with nothing behind them. They scatter from the cursor, and a click sends a ripple outwards.

## 09. Pointillist skin

<a href="https://sunchana.github.io/OCTOPUS-SKIN/09-Octoskin/index.html"><img src="https://sunchana.github.io/OCTOPUS-SKIN/thumbs/09.jpg" width="400" alt="Small pigment cells over a pale blue, iridescent ground"></a>

**[Open 09](https://sunchana.github.io/OCTOPUS-SKIN/09-Octoskin/index.html)** (`09-Octoskin/`): hex-packed pigment cells over an iridescent ground, itself driven by a second, slower reaction-diffusion field. Click or drag to start a wave.

https://github.com/user-attachments/assets/736ba7ea-7ed3-4156-a690-455ab538c800

## 08. Excitable medium

<a href="https://sunchana.github.io/OCTOPUS-SKIN/08-Octoskin/index.html"><img src="https://sunchana.github.io/OCTOPUS-SKIN/thumbs/08.jpg" width="400" alt="Scattered dark and yellow pigment cells over cloudy blue"></a>

**[Open 08](https://sunchana.github.io/OCTOPUS-SKIN/08-Octoskin/index.html)** (`08-Octoskin/`): each cell fires when a neighbour crosses a threshold, then goes quiet. Circular waves travel across the skin and cancel out where they meet. Click or drag to start a wave.

## 01. Drifting oscillators

<a href="https://sunchana.github.io/OCTOPUS-SKIN/01-Octoskin/index.html"><img src="https://sunchana.github.io/OCTOPUS-SKIN/thumbs/01.jpg" width="400" alt="Tiny coloured points scattered on black"></a>

**[Open 01](https://sunchana.github.io/OCTOPUS-SKIN/01-Octoskin/index.html)** (`01-Octoskin/`): nine hundred points drift on a noise field, each running its own clock. When one fires, it nudges its neighbours forward.

## How the skin works

Sketches 08 and 09 run two systems at once.

**The background** is a Gray-Scott reaction-diffusion system. Two virtual chemicals, an activator and an inhibitor, spread and react across a grid, and spots and labyrinths form by themselves. The same mathematics is used to explain a leopard's spots and a zebrafish's stripes.

**The waves** come from an excitable medium, modelled on nerve tissue. Each point on the grid can fire, then has to rest before it can fire again. That makes circular waves that vanish when they collide, much like the signals that spread across a squid's mantle.

The pigment cells come in three kinds:

- **Chromatophores:** large and dark, sacs of pigment that expand under muscular control.
- **Xanthophores:** smaller, yellow to green.
- **Erythrophores:** tiny and scattered, the magenta-red dots seen in close-up photographs of squid skin.

Sketches 10 and 11 keep the same three kinds of cell, but move them as particles instead.

## Run it yourself

Download the files and open `index.html`. Every sketch has sliders to change how it moves.

## Source

Reference: close-up photography of *Loligo vulgaris*, the European squid.

By Suncana Gaillot, [suncana.co](https://suncana.co). Made with Claude Sonnet 4.6.
