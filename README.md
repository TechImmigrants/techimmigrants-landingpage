# Tech Immigrants Website

Website for the [Tech Immigrants](https://techimmigrants.com) community — a volunteer-driven community sharing real immigration and tech career experiences from Iranians working in the tech industry worldwide.

The English institutional homepage is served at `/`. The Persian community site, including its articles, interviews, resources, and workshops, is served at `/fa/`.

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui

## Development

```sh
# Install dependencies
npm install

# Start dev server
npm run dev
```

## Content

Blog posts and interviews are files in this repository, built into the site. Publishing a change means committing it and deploying.

- **Blog posts:** add a numbered Markdown file to `blog/`. See [blog/README.md](blog/README.md) for the format.
- **Interviews:** add an entry at the top of `src/data/interviews.json`, which is ordered newest first. `role` is one of the roles in `src/data/videos.ts`; use `null` for `role` or `country` when it is not known.

`npm test` checks the format of both.

## Deployment

Deployed on Cloudflare Pages at `techimmigrants.com`. The Vite build emits separate English and Persian HTML entries, while the Pages middleware and `_redirects` keep extensionless `/fa/*` routes on the Persian application.
