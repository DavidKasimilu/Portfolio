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
