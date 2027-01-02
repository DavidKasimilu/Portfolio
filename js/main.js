// Hide missing images so the file-name placeholder show
document.querySelectorAll('figure img').forEach(img => {
  // A missing phone screenshot hides its whole frame
  const phone = img.closest('.phone');
  const hide = () => (phone || img).style.display = 'none';
  img.addEventListener('error', hide);
  if (img.complete && !img.naturalWidth) hide();
});
// Show Graphics only once at least one design image has loaded
const graphics = document.querySelector('#graphics');
const designs = [...graphics.querySelectorAll('img')];
const checkGraphics = () => graphics.hidden = designs.every(i => i.complete && !i.naturalWidth);
designs.forEach(i => { i.addEventListener('load', checkGraphics); i.addEventListener('error', checkGraphics); });
checkGraphics();
// Fade sections in as they are reached
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const show = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('seen'); show.unobserve(e.target); }
  }), { threshold: 0.15 });
  reveals.forEach(r => show.observe(r));
} else reveals.forEach(r => r.classList.add('seen'));
// Turn each sketch into its screenshot when it scrolls into view
const views = document.querySelectorAll('.view');
if ('IntersectionObserver' in window) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
  }), { threshold: 0.5 });
  views.forEach(v => seen.observe(v));
} else views.forEach(v => v.classList.add('seen'));

// Keep a tall project card fully readable before the next one covers it
const cards = document.querySelectorAll('#work .project');
const stick = () => cards.forEach(c => c.style.setProperty('--stick', Math.min(16, innerHeight - c.offsetHeight - 16) + 'px'));
addEventListener('resize', stick);
addEventListener('load', stick);
stick();
// Coloured circle that follows the mouse
const dot = document.body.appendChild(document.createElement('div'));
dot.className = 'dot';
dot.setAttribute('aria-hidden', 'true');
// First match wins, so the project cards come before the Work section
const colours = [['#nia', '#FFC145'], ['#doxa', '#5B3DF5'], ['.hero', '#FFC145'], ['#work', '#5B3DF5'], ['#services', '#FF6B4A'], ['#graphics', '#FFC145'], ['#process', '#FF6B4A'], ['#about', '#FFC145'], ['footer', '#FF6B4A']];
let x = 0, y = 0;
const paint = () => {
  const under = document.elementFromPoint(x, y);
  const match = under && colours.find(([s]) => under.closest(s));
  if (match) dot.style.setProperty('--dot', match[1]);
};
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  x = e.clientX; y = e.clientY;
  dot.style.translate = x + 'px ' + y + 'px';
  dot.classList.add('on');
  paint();
});
addEventListener('scroll', paint, { passive: true });
document.documentElement.addEventListener('mouseleave', () => dot.classList.remove('on'));
// Reveal text word by word when it comes into view
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const watcher = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('words-in');
    watcher.unobserve(e.target);
  }));
  ['.intro', '.about'].forEach(area => {
    let i = 0;
    document.querySelectorAll(area + ' p:not(:has(.btn))').forEach(p => {
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach(node => node.replaceWith(...node.textContent.split(/(\s+)/).map(part => {
        if (!part.trim()) return part;
        const span = document.createElement('span');
        span.className = 'wd';
        span.style.setProperty('--i', i++);
        span.textContent = part;
        return span;
      })));
      watcher.observe(p);
    });
  });
}

// Mobile menu
const burger = document.querySelector('.burger'), menu = document.querySelector('.menu');
const setMenu = open => { burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('.burger, .menu')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// TV name: letters rise one by one, then are bent through a fish-eye lens
(() => {
  const out = document.querySelector('.screen canvas'), ctx = out.getContext('2d');
  const src = document.createElement('canvas'), s = src.getContext('2d', { willReadFrequently: true });
  const wordsOut = document.querySelector('.screen .words');
  // The headline and paragraph go through the same lens as the name
  const tagOut = document.querySelector('.screen .tagc');
  let leadEdge = .6, shown, tagFrame;
  // Corner name: right edge lines up with the headline, letters rise one by one
  const tag = now => {
    cancelAnimationFrame(tagFrame);
    const t = still ? 9e9 : now - shown - 4800;
    const f = (u, v) => 1 - bend * (1 - (u * u + v * v) / 2);
    let edge = leadEdge;
    for (let i = 0; i < 8; i++) edge = leadEdge / f(edge, -.05);
    const v = -.6, k = f(edge, v), px = w * .036, name = 'DAVID NKEPE';
    const base = (v * k + 1) * h / 2 + px * .4;
    s.clearRect(0, 0, w, h);
    s.font = px + 'px Anton, Impact, sans-serif';
    s.fillStyle = '#FFC145';
    let x = (edge * k + 1) * w / 2 - s.measureText(name).width;
    s.save(); s.beginPath(); s.rect(0, base - px, w, px * 1.08); s.clip();
    [...name].forEach((c, i) => {
      const p = Math.min(1, Math.max(0, (t - i * 60) / 500));
      if (p) s.fillText(c, x, base + (1 - p) ** 3 * px * 1.1);
      x += s.measureText(c).width;
    });
    s.restore();
    const from = new Uint32Array(s.getImageData(0, 0, w, h).data.buffer), to = new Uint32Array(img.data.buffer);
    for (let n = 0; n < map.length; n++) to[n] = map[n] < 0 ? 0 : from[map[n]];
    tagOut.getContext('2d').putImageData(img, 0, 0);
    if (t < 1200) tagFrame = requestAnimationFrame(tag);
  };
  const words = () => {
    wordsOut.width = w; wordsOut.height = h;
    s.clearRect(0, 0, w, h);
    s.textAlign = 'center'; s.textBaseline = 'middle';
    const lines = [];
    [['.say .lead', "700 ", w * .045, "'Space Grotesk', sans-serif", '#fff', .66],
     ['.say p:last-child', "400 ", w * .027, 'Inter, sans-serif', '#FFC145', .62]].forEach(([sel, weight, px, family, colour, max], block) => {
      const font = weight + px + 'px ' + family;
      s.font = font;
      let line = '';
      for (const word of document.querySelector(sel).textContent.trim().split(/\s+/)) {
        const next = line ? line + ' ' + word : word;
        if (line && s.measureText(next).width > w * max) { lines.push({ line, font, px, colour, block }); line = word; }
        else line = next;
      }
      lines.push({ line, font, px, colour, block });
    });
    s.font = lines[0].font;
    leadEdge = Math.max(...lines.filter(l => !l.block).map(l => s.measureText(l.line).width)) / w;
    const gap = w * .025;
    let y = h * .53 - (lines.reduce((t, l) => t + l.px * 1.25, 0) + gap) / 2, last = 0;
    for (const l of lines) {
      if (l.block !== last) { y += gap; last = l.block; }
      s.font = l.font; s.fillStyle = l.colour;
      s.fillText(l.line, w / 2, y + l.px * .62);
      y += l.px * 1.25;
    }
    const from = new Uint32Array(s.getImageData(0, 0, w, h).data.buffer), to = new Uint32Array(img.data.buffer);
    for (let n = 0; n < map.length; n++) to[n] = map[n] < 0 ? 0 : from[map[n]];
    wordsOut.getContext('2d').putImageData(img, 0, 0);
    s.textAlign = 'start'; s.textBaseline = 'alphabetic';
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bend = .3; // higher = stronger fish eye
  let w, h, map, img, start, frame;
  const size = () => {
    w = src.width = out.width = out.clientWidth * 2;
    h = src.height = out.height = out.clientHeight * 2;
    img = ctx.createImageData(w, h);
    map = new Int32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = 2 * x / w - 1, v = 2 * y / h - 1, f = 1 - bend * (1 - (u * u + v * v) / 2);
      const sx = Math.round((u * f + 1) * w / 2), sy = Math.round((v * f + 1) * h / 2);
      map[y * w + x] = sx >= 0 && sx < w && sy >= 0 && sy < h ? sy * w + sx : -1;
    }
  };
  const draw = now => {
    start ??= now;
    const t = still ? 9e9 : now - start;
    s.clearRect(0, 0, w, h);
    s.font = '100px Anton, Impact, sans-serif';
    const px = Math.min(72 * w / s.measureText('DAVID').width, h * .4);
    s.font = px + 'px Anton, Impact, sans-serif';
    s.fillStyle = '#FFC145';
    let i = 0;
    ['DAVID', 'NKEPE'].forEach((word, row) => {
      const base = h / 2 + (row ? px * .94 : -px * .08);
      let x = (w - s.measureText(word).width) / 2;
      s.save(); s.beginPath(); s.rect(0, base - px * .92, w, px * .96); s.clip();
      for (const c of word) {
        const p = Math.min(1, Math.max(0, (t - i++ * 60) / 700));
        s.fillText(c, x, base + (1 - p) ** 3 * px);
        x += s.measureText(c).width;
      }
      s.restore();
    });
    const from = new Uint32Array(s.getImageData(0, 0, w, h).data.buffer), to = new Uint32Array(img.data.buffer);
    for (let n = 0; n < map.length; n++) to[n] = map[n] < 0 ? 0 : from[map[n]];
    ctx.putImageData(img, 0, 0);
    if (t < 1300) frame = requestAnimationFrame(draw);
  };
  const run = () => { cancelAnimationFrame(frame); if (!out.clientWidth) return; size(); words(); tagOut.width = w; tagOut.height = h; shown ??= performance.now(); tagFrame = requestAnimationFrame(tag); frame = requestAnimationFrame(draw); };
  Promise.all(['100px Anton', "700 40px 'Space Grotesk'", '400 20px Inter'].map(f => document.fonts.load(f))).finally(() => {
    new ResizeObserver(run).observe(out);
    out.closest('.screen').classList.add('play');
  });
})();

// One glitch on each channel label as it scrolls into view
const tuner = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('tune'); tuner.unobserve(e.target); }
}), { threshold: 1 });
document.querySelectorAll('main section h2, footer h2').forEach(h => tuner.observe(h));
