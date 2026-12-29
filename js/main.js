// Hide missing images so the file-name placeholder shows
document.querySelectorAll('figure img').forEach(img => {
  // A missing phone screenshot hides its whole frame
  const phone = img.closest('.phone');
  const hide = () => (phone || img).style.display = 'none';
  img.addEventListener('error', hide);
  if (img.complete && !img.naturalWidth) hide();
});
// Draw the process line when it scrolls into view
const steps = document.querySelector('.steps');
if ('IntersectionObserver' in window) {
  new IntersectionObserver((entries, o) => {
    if (entries[0].isIntersecting) { steps.classList.add('drawn'); o.disconnect(); }
  }, { threshold: 0.15 }).observe(steps);
} else steps.classList.add('drawn');
// Turn each sketch into its screenshot when it scrolls into view
const views = document.querySelectorAll('.view');
if ('IntersectionObserver' in window) {
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
  }), { threshold: 0.5 });
  views.forEach(v => seen.observe(v));
} else views.forEach(v => v.classList.add('seen'));
