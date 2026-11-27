// Reusable SVG attribute binding for derived mathematical geometry.
// Drag events use immediate updates; staged transitions may interpolate.
const tweens = new Set();
export function updateSvgAttributes(host, bindings, { animate = false } = {}) {
  for (const [role, attributes] of Object.entries(bindings)) {
    const element = host.querySelector(`[data-role="${role}"]`);
    if (!element) throw new Error(`Missing SVG role: ${role}`);
    gsap.killTweensOf(element);
    if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const tween = gsap.to(element, {
        duration: 0.35, overwrite: true, attr: attributes,
        onComplete: () => tweens.delete(tween)
      });
      tweens.add(tween);
    } else {
      for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
    }
  }
}
export function disposeSvgBindings() {
  for (const tween of tweens) tween.kill();
  tweens.clear();
}
