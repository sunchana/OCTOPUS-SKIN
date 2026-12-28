// Builds everything around a sketch: legend, arrows, control panel, cursor, keyboard shortcuts.
(() => {
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids); return n;
  };
  const here = SKETCHES.findIndex(s => location.pathname.toLowerCase().includes('/' + s.folder.toLowerCase()));
  const s = SKETCHES[here];
  const at = i => SKETCHES[(i + SKETCHES.length) % SKETCHES.length];
  const url = k => '../' + k.folder + '/index.html';
  const stage = document.getElementById('stage');

  document.body.prepend(el('a', { className: 'home', href: '../index.html', textContent: 'Octopus skin' }));

  if (s) {
    document.title = s.title + ' | Octopus skin ' + s.num;
    stage.append(el('div', { id: 'hint', textContent: s.hint || '' }));
    const key = el('ul', { className: 'key' });
    if (Array.isArray(s.key)) for (const [colour, label] of s.key) {
      const dot = el('i'); dot.style.background = colour; key.append(el('li', {}, dot, label));
    } else if (s.key) {
      const bar = el('b'); bar.style.background = `linear-gradient(90deg, ${s.key.gradient})`;
      key.append(el('li', {}, s.key.from, bar, s.key.to));
    }
    const step = (k, arrow, word) => {
      const a = el('a', { className: 'step', href: url(k), textContent: arrow, title: k.num + ' ' + k.title });
      a.setAttribute('aria-label', `${word} sketch: ${k.title}`); return a;
    };
    stage.after(el('section', { className: 'legend' },
      step(at(here - 1), '←', 'Previous'),
      el('div', {}, el('h1', {}, el('span', { className: 'num', textContent: s.num }), s.title), el('p', { textContent: s.text }), key),
      step(at(here + 1), '→', 'Next')));
  }

  // For sketches with a fixed drawing size. stageShape gives [width, height] in the shape of the
  // window with the area of a side x side square, so big screens cost no more to compute.
  // coverStage then makes the canvas fill the window, whatever happens to its size.
  window.stageShape = side => {
    const r = Math.sqrt(stage.clientWidth / stage.clientHeight) || 1;
    return [Math.round(side * r), Math.round(side / r)];
  };
  window.stageScale = (h, max) => Math.min(max, Math.max(1, stage.clientHeight * (devicePixelRatio || 1) / h));
  window.coverStage = (canvas, w, h) => {
    const fit = () => {
      const k = Math.max(stage.clientWidth / w, stage.clientHeight / h);
      canvas.style.cssText = `inset:auto; width:${w * k}px; height:${h * k}px; left:${(stage.clientWidth - w * k) / 2}px; top:${(stage.clientHeight - h * k) / 2}px`;
    };
    fit(); addEventListener('resize', fit);
  };
  new ResizeObserver(() => dispatchEvent(new Event('resize'))).observe(stage);

  // Sketches call this to get a panel. See any sketch.js for an example.
  window.makePanel = ({ modes, sliders = [], button }) => {
    const form = el('form', { onsubmit: e => e.preventDefault() });
    if (modes) {
      const box = el('div', { className: 'modes' });
      const pick = name => { modes.set(name); for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.m === name); };
      for (const [name, label] of modes.list) {
        const b = el('button', { type: 'button', textContent: label, onclick: () => pick(name) });
        b.dataset.m = name; box.append(b);
      }
      form.append(box); pick(modes.start);
    }
    for (const [label, min, max, step, value, set, onRelease] of sliders) {
      const digits = (String(step).split('.')[1] || '').length;
      const out = el('output', { textContent: value.toFixed(digits) });
      const input = el('input', { type: 'range', min, max, step });
      input.value = value;
      input.oninput = () => { set(+input.value); out.textContent = (+input.value).toFixed(digits); };
      if (onRelease) input.onchange = onRelease;
      form.append(el('label', {}, label, input, out));
    }
    if (button) form.append(el('button', { type: 'button', className: 'wide', textContent: button[0], onclick: button[1] }));
    form.append(el('small', {}, 'H hides everything', el('br'), 'S saves a PNG'));
    document.querySelector('.sketch').append(el('details', { id: 'panel' }, el('summary', { textContent: 'Controls' }), form));
  };

  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'h') document.body.classList.toggle('hide-ui');
    if (k === 's') {
      const a = el('a', { download: `octopus-skin-${s ? s.num : ''}-${Date.now()}.png`, href: stage.querySelector('canvas').toDataURL('image/png') });
      a.click();
    }
    if (s && e.target.type !== 'range') {
      if (k === 'arrowleft') location.href = url(at(here - 1));
      if (k === 'arrowright') location.href = url(at(here + 1));
    }
  });

  const dot = el('div', { className: 'cur dot' }), ring = el('div', { className: 'cur ring' });
  document.body.append(dot, ring);
  let x = 0, y = 0, rx = 0, ry = 0;
  addEventListener('mousemove', e => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate(${x}px,${y}px)`;
    const over = stage.contains(e.target);
    if (over && !document.body.classList.contains('over')) { rx = x; ry = y; }
    document.body.classList.toggle('over', over);
  });
  (function follow() {
    rx += (x - rx) * .12; ry += (y - ry) * .12;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  })();
})();
