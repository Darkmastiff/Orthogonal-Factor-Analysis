// Gaussian KDE of the original observations. Affine changes of variable
// preserve total probability: if Y = a + bX (b > 0), fY(y) = fX((y-a)/b)/b.
const gaussian = value => Math.exp(-value * value / 2) / Math.sqrt(2 * Math.PI);

export function gaussianKde(values) {
  if (values.length < 2) throw new Error("KDE needs at least two observations");
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const sd = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1));
  const bandwidth = 1.06 * sd * values.length ** (-1 / 5); // Silverman's rule, in original units.
  if (!(bandwidth > 0)) throw new Error("KDE requires positive bandwidth");
  const density = x => values.reduce((sum, value) => sum + gaussian((x - value) / bandwidth), 0) / (values.length * bandwidth);
  const transform = (x, shift = 0, scale = 1) => ({ x: shift + scale * x, density: density(x) / scale });
  return { bandwidth, mean, sd, density, transform };
}
