export const presets = {
  light: {base: 64, target: 118, duration: 4, rate: 0.65},
  steady: {base: 68, target: 148, duration: 5, rate: 0.45},
  hard: {base: 72, target: 176, duration: 8, rate: 0.25}
};

export function pulseAt(t, p) {
  const timeInActivity = Math.min(t, p.duration);
  const activity = p.target + (p.base - p.target) * Math.exp(-0.55 * timeInActivity);
  if (t <= p.duration) return activity;
  return p.base + (activity - p.base) * Math.exp(-p.rate * (t - p.duration));
}

export function classScores(values, model) {
  const scaled = values.map((v, i) => (v - model.mean[i]) / model.scale[i]);
  const logits = model.coef.map((weights, i) =>
    weights.reduce((sum, weight, j) => sum + weight * scaled[j], model.intercept[i]));
  const largest = Math.max(...logits);
  const exponentials = logits.map(value => Math.exp(value - largest));
  const total = exponentials.reduce((sum, value) => sum + value, 0);
  return exponentials.map(value => value / total);
}
