(() => {
  const home = document.getElementById('zg-elementor-home');

  // New homepage HTML handles this internally. This covers the currently-published HTML
  // until its Elementor block is replaced with the updated source.
  if (!home || home.dataset.zgWideLayout === '1') return;

  const maxLayoutWidth = 1680;
  let queued = false;

  const alignLogo = () => {
    queued = false;

    const gutter = Math.max(0, (window.innerWidth - maxLayoutWidth) / 2);
    if (!gutter) return;

    home.querySelectorAll('.brand-mark').forEach((mark) => {
      const matrix = window.getComputedStyle(mark).transform.match(/^matrix\(([^)]+)\)$/);
      if (!matrix) return;

      const values = matrix[1].split(',').map(Number);
      if (values.length !== 6 || values.some(Number.isNaN)) return;

      const [scaleX, , , scaleY, translateX, translateY] = values;
      mark.style.transform = `translate(${translateX + gutter}px, ${translateY}px) scale(${scaleX}, ${scaleY})`;
    });
  };

  const scheduleAlignment = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(alignLogo);
  };

  window.addEventListener('scroll', scheduleAlignment, { passive: true });
  window.addEventListener('resize', scheduleAlignment);
  scheduleAlignment();
})();

