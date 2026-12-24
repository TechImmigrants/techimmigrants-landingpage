const KEY_PREFIX = "reloaded-for:";

/**
 * Reloads the page at most once per `build` in this tab. Without storage there
 * is no way to know about an earlier reload, so it does nothing.
 */
export function reloadOnce(
  build: string,
  // A function, because reading `sessionStorage` throws when it is blocked.
  storage: () => Pick<Storage, "getItem" | "setItem">,
  reload: () => void,
) {
  try {
    const key = KEY_PREFIX + build;
    if (storage().getItem(key)) return;
    storage().setItem(key, "1");
  } catch {
    return;
  }
  reload();
}
