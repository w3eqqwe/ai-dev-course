/** @typedef {import("./store").EventRegistry} EventRegistry */

/**
 * Повертає кількість вільних місць на події.
 * @param {EventRegistry} registry
 * @returns {number}
 */
function availableSeats(registry) {
  return Math.max(0, registry.event.capacity - registry.registered.length);
}

module.exports = { availableSeats };
