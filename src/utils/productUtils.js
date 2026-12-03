/**
 * Randomly selects up to `count` unique items using Fisher-Yates shuffle.
 * @param {Array} items
 * @param {number} count
 * @returns {Array}
 */
export function selectRandomProducts(items, count = 5) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * Format whole-number LKR price with thousands separators.
 * @param {number} amount
 * @returns {string}
 */
export function formatLkrPrice(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return 'Rs. 0';
  return `Rs. ${Math.round(numeric).toLocaleString('en-US')}`;
}
