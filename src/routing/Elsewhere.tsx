import { useEffect, type ReactNode } from "react";
import { useHref, useLocation } from "react-router-dom";
import { redirectFor } from "./redirects";

/**
 * For addresses without a page: goes where they lead, or shows `children`. The live site redirects
 * before the app starts, so this is for links inside the app and `npm run dev`.
 */
export function Elsewhere({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const address = redirectFor(useHref(pathname), search);

  useEffect(() => {
    if (address) window.location.replace(address);
  }, [address]);

  return address ? null : <>{children}</>;
}
