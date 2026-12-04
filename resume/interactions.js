const motionPreference = window.matchMedia('(prefers-reduced-motion: no-preference)');
const hoverPreference = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
const motionTargets = '[data-motion], a[href]:not(.skip-link)';
let pressedSurface;
let hoveredSurface;
let hoverFrame;

function motionSurface(target) {
  return target.matches('.certificate-link, .network-activity, .skill-slot') ? target.firstElementChild : target;
}

function clearHover() {
  cancelAnimationFrame(hoverFrame);
  hoveredSurface?.element.classList.remove('is-hovered');
  hoveredSurface = undefined;
}

function targetUnderPointer(event) {
  const candidate = event.target.closest(motionTargets);
  if (!hoveredSurface || (candidate && !candidate.contains(hoveredSurface.target))) return candidate;

  // The original bounds keep the hover active along an edge after the card lifts.
  const { left, right, top, bottom } = hoveredSurface.bounds;
  const { clientX, clientY } = event;
  return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom
    ? hoveredSurface.target
    : candidate;
}

document.addEventListener('pointermove', event => {
  if (!hoverPreference.matches || event.pointerType === 'touch' || !(event.target instanceof Element)) return;

  cancelAnimationFrame(hoverFrame);
  hoverFrame = requestAnimationFrame(() => {
    const target = targetUnderPointer(event);
    if (target !== hoveredSurface?.target) {
      clearHover();
      if (target) {
        const element = motionSurface(target);
        hoveredSurface = { target, element, bounds: target.getBoundingClientRect() };
        element.classList.add('is-hovered');
      }
    }

    if (!hoveredSurface) return;
    const { element, bounds } = hoveredSurface;
    if (!bounds.width || !bounds.height) return;

    const x = Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100));
    const y = Math.max(0, Math.min(100, (event.clientY - bounds.top) / bounds.height * 100));
    const horizontal = (x - 50) / 50;
    const vertical = (y - 50) / 50;
    element.style.setProperty('--hover-x', `${x}%`);
    element.style.setProperty('--hover-y', `${y}%`);
    element.style.setProperty('--hover-tilt-x', `${(-vertical * 2.6).toFixed(2)}deg`);
    element.style.setProperty('--hover-tilt-y', `${(horizontal * 3.5).toFixed(2)}deg`);
    element.style.setProperty('--hover-shadow-x', `${(-horizontal * 8).toFixed(1)}px`);
    element.style.setProperty('--hover-shadow-y', `${(15 - vertical * 4).toFixed(1)}px`);
  });
}, { passive: true });

document.documentElement.addEventListener('pointerleave', clearHover);
window.addEventListener('scroll', clearHover, { passive: true });
window.addEventListener('resize', clearHover, { passive: true });
hoverPreference.addEventListener('change', clearHover);

document.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.pointerType === 'mouse' || !motionPreference.matches) return;
  if (!(event.target instanceof Element)) return;

  const target = event.target.closest(motionTargets);
  if (!target) return;

  const surface = motionSurface(target);
  for (const animation of surface.getAnimations()) {
    if (animation.id === 'touch-response') animation.cancel();
  }

  pressedSurface?.element.classList.remove('is-pressed');
  pressedSurface = { pointerId: event.pointerId, element: surface };
  surface.classList.add('is-pressed');
}, { passive: true });

function releaseSurface(event) {
  if (pressedSurface?.pointerId !== event.pointerId) return;

  const { element } = pressedSurface;
  pressedSurface = undefined;
  element.classList.remove('is-pressed');

  if (event.type === 'pointerup' && motionPreference.matches) {
    const animation = element.animate([
      { scale: .98 },
      { scale: 1.018, offset: .54 },
      { scale: 1 }
    ], { duration: 280, easing: 'ease-out' });
    animation.id = 'touch-response';
  }
}

document.addEventListener('pointerup', releaseSurface, { passive: true });
document.addEventListener('pointercancel', releaseSurface, { passive: true });

const backToTop = document.querySelector('.back-to-top');
const hero = document.querySelector('.hero');
const homeLink = document.querySelector('.brand');

const heroObserver = new IntersectionObserver(([entry]) => {
  backToTop.hidden = entry.boundingClientRect.bottom > 0;
});

heroObserver.observe(hero);

backToTop.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

  event.preventDefault();
  window.location.hash = 'top';
  window.scrollTo({ top: 0, behavior: 'instant' });
  homeLink.focus({ preventScroll: true });
});
