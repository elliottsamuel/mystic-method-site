/** Opening choices own the first viewport; the invitation owns the last. */
export function openingTabVisible(scroll: number, signup: number) {
  return scroll >= 1 && signup < .95;
}