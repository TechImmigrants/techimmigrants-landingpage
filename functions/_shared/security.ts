// Headers that tell browsers what a page may do. A _headers file would miss the pages and
// answers that come from functions, so the middleware adds these to every response.

/** Google serves the English font, and Turnstile checks sign-ups once it is on. */
const policy = [
  "default-src 'self'",
  // The hash is of the onload that index.html uses to load the font without waiting for it.
  "script-src 'self' https://challenges.cloudflare.com 'unsafe-hashes' 'sha256-MhtPZXr7+LpJUY5qtMutB+qWfQtMaPccfe7QXtCcEYc='",
  // Some components write their styles into the page.
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "frame-src https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const headers = {
  "Content-Security-Policy": policy,
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  // For browsers that don't know frame-ancestors.
  "X-Frame-Options": "SAMEORIGIN",
};

export function secured(response: Response) {
  const copy = new Response(response.body, response);
  for (const [name, value] of Object.entries(headers)) copy.headers.set(name, value);
  return copy;
}
