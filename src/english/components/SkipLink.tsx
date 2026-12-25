import type { MouseEvent } from "react";

function skip(event: MouseEvent<HTMLAnchorElement>) {
  const main = document.querySelector("main");
  if (!main) return;
  event.preventDefault();
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  main.scrollIntoView();
}

/** Lets keyboard users jump past the menu. Hidden until it has the focus. */
export function SkipLink({ label = "Skip to the main content" }: { label?: string }) {
  return (
    <a className="ti-theme ti-skip" href="#main-content" onClick={skip}>
      {label}
    </a>
  );
}
