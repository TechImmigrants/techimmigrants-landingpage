# Tech Immigrants Website

Website for the [Tech Immigrants](https://techimmigrants.com) community — a volunteer-driven community sharing real immigration and tech career experiences from Iranians working in the tech industry worldwide.

The English institutional homepage is served at `/`. The Persian community site, including its articles, interviews, resources, and workshops, is served at `/fa/`.

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Supabase (video data)

## Development

```sh
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Fill in your Supabase credentials in .env

# Start dev server
npm run dev
```

## Deployment

Deployed on Cloudflare Pages at `techimmigrants.com`. The Vite build emits separate English and Persian HTML entries, while the Pages middleware and `_redirects` keep extensionless `/fa/*` routes on the Persian application.

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in Cloudflare Pages dashboard.

## Feedback form

The form on the Persian homepage posts to `/api/feedback` (`functions/api/feedback.ts`), which saves the rating, message and referral in a Cloudflare D1 database bound as `FEEDBACK_DB`. Until that binding exists, the form shows an error and keeps the visitor's text.

First-time setup:

1. `npx wrangler d1 create ti-feedback --location weur`
2. `npx wrangler d1 execute ti-feedback --remote --file migrations/0002_site_feedback.sql`
3. In the Cloudflare Pages project, open Settings > Bindings, add a D1 database named `FEEDBACK_DB`, and redeploy.

Read the latest messages:

```sh
npx wrangler d1 execute ti-feedback --remote --command "select * from site_feedback order by id desc limit 20"
```

Run it locally, including the database (`npm run dev` serves the site without the API):

```sh
npm run build
npx wrangler d1 execute FEEDBACK_DB --local --config wrangler.feedback-local.toml --file migrations/0002_site_feedback.sql
npx wrangler pages dev dist --d1 FEEDBACK_DB
```
