/* Phones and tablets: a finger, no hover. Read once — a device doesn't change
   kind mid-visit — so components can pick their lighter path without a hook. */
export const TOUCH =
  typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
