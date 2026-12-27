// Cloudflare Turnstile in the browser. Nothing here loads until the server asks for a token.

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TIMEOUT_MS = 15_000;

interface Turnstile {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined;
  remove(id: string): void;
}

const loaded = () => (window as { turnstile?: Turnstile }).turnstile;

function load() {
  return new Promise<Turnstile>((resolve, reject) => {
    const ready = loaded();
    if (ready) return resolve(ready);

    const script = document.createElement("script");
    const fail = () => {
      script.remove();
      reject(new Error("Turnstile did not load"));
    };
    const timer = setTimeout(fail, TIMEOUT_MS);
    script.src = SCRIPT;
    script.onerror = fail;
    script.onload = () => {
      clearTimeout(timer);
      const turnstile = loaded();
      if (turnstile) resolve(turnstile);
      else fail();
    };
    document.head.append(script);
  });
}

/** Shows something in `container` only when Turnstile needs the person to click. */
export async function turnstileToken(container: HTMLElement, siteKey: string, language: string) {
  const turnstile = await load();
  let widget: string | undefined;
  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = (code?: string) => reject(new Error(`Turnstile failed (${code})`));
      widget = turnstile.render(container, {
        sitekey: siteKey,
        language,
        appearance: "interaction-only",
        retry: "never",
        callback: resolve,
        "error-callback": fail,
        "unsupported-callback": fail,
      });
    });
  } finally {
    if (widget) turnstile.remove(widget);
  }
}
