// A small seeded random number generator (mulberry32): the same seed gives the same
// start word and the same demo chain, which is what makes the screenshot scenes
// repeatable. Nothing here reads the clock or the network.
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from an array with the seeded generator. */
export function pick(random, array) {
  return array[Math.floor(random() * array.length)];
}
