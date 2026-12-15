// The dialogs on screen, in the order they opened. Only the top one answers
// Escape and keeps Tab inside it: Escape in the command palette, opened over
// Settings from the menu bar, closes the palette, not Settings underneath.

const stack: object[] = [];

/** Note an overlay as opened; returns the function that notes it closed. */
export function pushOverlay(token: object): () => void {
  stack.push(token);
  return () => {
    const i = stack.lastIndexOf(token);
    if (i >= 0) stack.splice(i, 1);
  };
}

/** Whether `token` is the most recently opened overlay still open. */
export const isTopOverlay = (token: object) => stack[stack.length - 1] === token;

/** Whether any overlay is open. */
export const anyOverlay = () => stack.length > 0;
