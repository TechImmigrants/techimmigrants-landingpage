/** The limiters of workers/site-helper, with the limits from its wrangler.toml and no clock. */
import { readFileSync } from "node:fs";

const config = readFileSync(new URL("../../workers/site-helper/wrangler.toml", import.meta.url), "utf8");

export function limiters() {
  const counts: Record<string, number> = {};
  const limiter = (name: string) => {
    const max = Number(config.match(new RegExp(`name = "${name}"\\n.*\\n.*limit = (\\d+)`))![1]);
    return {
      limit: async ({ key }: { key: string }) => {
        const count = (counts[`${name} ${key}`] = (counts[`${name} ${key}`] ?? 0) + 1);
        return { success: count <= max };
      },
    };
  };
  return { counts, JOIN: limiter("JOIN"), REQUEST: limiter("REQUEST"), SYNC: limiter("SYNC") };
}
