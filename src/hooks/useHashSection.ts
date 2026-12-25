import { useEffect } from "react";

/** Goes to the #section in the address. The browser looks for it before the page exists. */
export function useHashSection() {
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);
}
