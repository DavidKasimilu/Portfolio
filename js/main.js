// Hide missing images so the file-name placeholder shows
document.querySelectorAll('figure img').forEach(img => {
  const hide = () => img.style.display = 'none';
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
