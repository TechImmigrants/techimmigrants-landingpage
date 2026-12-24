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

Merging to `main` doesn't publish the site. To publish, check out an up-to-date `main` and run:

```sh
npm ci
npm run build
npx wrangler pages deploy --branch main
```

`wrangler.toml` connects both databases on every production deploy, so change bindings there, not in the Cloudflare dashboard. Preview deploys (any other `--branch`) have no databases: both forms show an error there. Use the local steps below to test them.

## Persian homepage

`/fa/` has one goal: joining. Its text, topics and stories are in `src/persian-home/content.ts`, and member quotes in `src/data/testimonials.ts`. Its film, captions and pictures are in `public/home`, because YouTube's own pictures are blocked in Iran.

The next live comes from `src/data/youtube-events.json` and disappears once it starts. Until `YOUTUBE_API_KEY` is set for the "Fetch upcoming YouTube lives" workflow, add each live to that file by hand.

## Member survey

- `/fa/survey` and `/survey`: the survey, in Persian and English. It used to live at `/join`, so the sign-up page there links to it.
- `/audience`: totals for partners, shared by link and kept out of search results
- `/api/member-survey`: saves answers and returns rounded totals (`functions/api/member-survey.ts`)

Answers are stored in a Cloudflare D1 database bound as `SURVEY_DB`. Results stay hidden until 50 members have answered, and groups smaller than 10 are never shown.

First-time setup:

1. `npx wrangler d1 create ti-member-survey --location weur`
2. `npx wrangler d1 execute ti-member-survey --remote --file migrations/0001_member_survey.sql`
3. Put the new database's id under `SURVEY_DB` in `wrangler.toml`, and redeploy.

Run it locally, including the database:

```sh
npm run build
npx wrangler d1 execute SURVEY_DB --local --file migrations/0001_member_survey.sql
npx wrangler pages dev
```

## Sign-up page

- `/fa/join` and `/join`: sign up for the newsletter, events and opportunities, in Persian and English
- `/fa/resume-checklist`: the résumé checklist, in Persian. New Persian members get the link right after signing up; its text is in `src/resume-checklist/content.ts`.
- `/api/join`: saves the email address, optional country, language, and the date and wording of the consent (`functions/api/join.ts`)

Signups are stored in the `newsletter_signups` table of the survey database (`SURVEY_DB`), apart from the survey answers. Signing up twice changes nothing. The site only collects addresses: it sends no email, and addresses aren't confirmed.

First-time setup, before deploying the page:

```sh
npx wrangler d1 execute ti-member-survey --remote --file migrations/0003_newsletter_signups.sql
```

When the consent text in `src/join/content.ts` changes, update `CONSENT_VERSION` in `src/join/schema.ts` too.

Run it locally, including the database:

```sh
npm run build
npx wrangler d1 execute SURVEY_DB --local --file migrations/0003_newsletter_signups.sql
npx wrangler pages dev
```

## Feedback form

The form on `/fa/community` posts to `/api/feedback` (`functions/api/feedback.ts`), which saves the rating, message and referral in a Cloudflare D1 database bound as `FEEDBACK_DB`. Until that binding exists, the form shows an error and keeps the visitor's text.

First-time setup:

1. `npx wrangler d1 create ti-feedback --location weur`
2. `npx wrangler d1 execute ti-feedback --remote --file migrations/0002_site_feedback.sql`
3. Put the new database's id under `FEEDBACK_DB` in `wrangler.toml`, and redeploy.

Read the latest messages:

```sh
npx wrangler d1 execute ti-feedback --remote --command "select * from site_feedback order by id desc limit 20"
```

Run it locally, including the database (`npm run dev` serves the site without the API):

```sh
npm run build
npx wrangler d1 execute FEEDBACK_DB --local --file migrations/0002_site_feedback.sql
npx wrangler pages dev
```
