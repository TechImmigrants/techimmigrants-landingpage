import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Opens a followed link at the top of its page. Back and forward keep the browser's own position. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();

  useLayoutEffect(() => {
    if (type !== "POP" && !hash) window.scrollTo({ top: 0, behavior: "instant" });
    // Only when the page changes: the filters on the lives page change the address too.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
