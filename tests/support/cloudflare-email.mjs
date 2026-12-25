// Node has no "cloudflare:email", which the site-helper worker imports.
// `npm test` loads this first.
import { registerHooks } from "node:module";

const source = `export class EmailMessage {
  constructor(from, to, raw) { Object.assign(this, { from, to, raw }); }
}`;

registerHooks({
  resolve: (name, context, next) =>
    name === "cloudflare:email"
      ? { url: `data:text/javascript,${encodeURIComponent(source)}`, shortCircuit: true }
      : next(name, context),
});
