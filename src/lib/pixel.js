/** How many screen pixels one drawn pixel takes, from --px in the styles. */
export const pixel = (el = document.documentElement) => parseFloat(getComputedStyle(el).getPropertyValue('--px')) || 3;
