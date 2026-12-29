// Hide missing images so the file-name placeholder shows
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
