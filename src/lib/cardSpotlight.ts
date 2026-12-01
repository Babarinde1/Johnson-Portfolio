import type { PointerEvent as ReactPointerEvent } from "react";

/** Updates CSS custom properties --card-mx / --card-my for smooth cursor-tracking card sheen without React re-renders. */
export function handleCardPointerMove(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--card-mx", `${(e.clientX - rect.left).toFixed(1)}px`);
  el.style.setProperty("--card-my", `${(e.clientY - rect.top).toFixed(1)}px`);
}
