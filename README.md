# Tech Immigrants Website

Website for the [Tech Immigrants](https://techimmigrants.com) community — a volunteer-driven community sharing real immigration and tech career experiences from Iranians working in the tech industry worldwide.

The Persian community site, including its lives, articles and resources, is served at `/fa/`. The English homepage is served at `/en/`. `techimmigrants.com` itself redirects to `/fa/`, because most members read Persian.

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

- **Blog posts:** add a numbered Markdown file to `blog/`, and its address to `src/routing/pages.ts`. Posts are listed on `/fa/resources`. See [blog/README.md](blog/README.md) for the format.
- **Videos of lives:** add an entry at the top of `src/data/interviews.json`, which is ordered newest first. `role` is `Student` or one of the names in `jobFields` in `src/routing/redirects.ts`; use `null` for `role` or `country` when it is not known. The lives page takes the titles people search for from this file.

`npm test` checks the format of both.

## Deployment

Deployed on Cloudflare Pages at `techimmigrants.com`. The Vite build emits an English and a Persian HTML entry. `functions/_middleware.ts` runs for every request: it redirects short and moved addresses, gives each page its own title and share card, writes `/sitemap.xml`, and answers unknown addresses with a "not found" page and status 404. `npm run dev` doesn't run it, so use `npx wrangler pages dev` after a build to see all of that.

The same file adds the security headers in `functions/_shared/security.ts` to every answer. Its content policy lists every other site that a page may load something from. Before you add an embed, a font, a picture or a script from another site, add that site there, or browsers will block it.

A missing file gets a 404 that is never stored, so a visitor who arrives mid-deploy isn't stuck with a wrong copy. A tab still open from an earlier build reloads once when a script it needs is gone.

Merging to `main` doesn't publish the site. To publish, check out an up-to-date `main` and run:

```sh
npm ci
npm run build
npx wrangler pages deploy --branch main
```

`wrangler.toml` connects both databases on every production deploy, so change bindings there, not in the Cloudflare dashboard. Preview deploys (any other `--branch`) have no databases: both forms show an error there. Use the local steps below to test them.

## Addresses

Persian is the main language: `/` opens `/fa/`, and an address without a language opens the Persian page, for example `/join`, `/lives`, `/guest` or `/resources`. English pages are under `/en/`, except `/survey`. `/partners` opens the English page, because we share it with companies.

`src/routing/pages.ts` lists every page with its title, description and share text. A page that isn't in it answers 404, so add new pages there; `npm test` compares it with the routes and the blog. `src/routing/redirects.ts` has the addresses that moved, for example `/interviews` to `/lives`, and `/blog` and `/projects` to `/resources`.

`/fa/workshops` says that no workshop is open. When one is, write its page and remove `unlisted` from its entry in `pages.ts`.

## Persian homepage

`/fa/` has one goal: joining. Its text, topics and stories are in `src/persian-home/content.ts`, and member quotes in `src/data/testimonials.ts`. Each member's own video, picture and captions are in `public/members`, cut from the live named next to their quote. Its film, captions and pictures are in `public/home`, because YouTube's own pictures are blocked in Iran. The Persian font is in `public/fonts` for the same reason: the page must not wait for Google.

Below the film, a band introduces [CV Roast](https://t.me/CV_RoastBot), the Telegram bot that gives feedback on a résumé, and the "بات رزومه" item of the menu leads to it. Its text and the bot's address are in `content.ts` too. The chat in it is an example we wrote, so update it when the bot's answers change.

The next live comes from `src/data/youtube-events.json` and stays until two hours after its start. Until `YOUTUBE_API_KEY` is set for the "Fetch upcoming YouTube lives" workflow, add each live to that file by hand.

## Lives and guests

`/fa/lives` shows everyone who joined a live on a map and in a list, with a link to their video. `/lives` is the short address to share, and `?country=NL` opens one country. People can also search the titles of the videos. `src/lives/guests.json` holds the people.

The film between the map and the list is in `public/lives-film`: a wide file for computers, a tall one for phones, a picture for each and the captions. The film says the guest and country counts out loud, so make a new one when the totals have moved on.

After a live, add its title to `src/data/interviews.json`, each guest to `src/lives/guests.json`, and their photo to `public/lives` as a 128×128 WebP named after the `id`. Then update the totals in `src/lives/content.ts`; `npm test` says when they are off. A country that has no guests yet also needs a name in `src/lives/guests.ts` and a shape in `src/lives/world.json`.

## Partners

`/en/partners` and `/fa/partners` tell companies and communities what we can do together, with a form at the end. The text is in `src/partners/content.ts`, and the kinds of partnership, which are also the form's choices, are in `src/partners/schema.ts`. The survey totals appear there once enough members have answered.

`/api/partner` (`functions/api/partner.ts`) stores each request in the `partner_requests` table of the survey database (`SURVEY_DB`), and adds nobody to the newsletter. The worker in `workers/site-helper` then emails Sahar, and replying to that email answers the person who sent the request. It is addressed to sahar@techimmigrants.com, so Gmail sends the reply from there. After 20 requests in a day, one more email says that others are waiting, and the rest are saved without one. One network can send three requests a minute.

First-time setup, before deploying the page. `NOTIFY_TO` is the address that gets the emails, and it must be a verified destination address in Cloudflare Email Routing:

```sh
npx wrangler d1 execute ti-member-survey --remote --file migrations/0007_partner_requests.sql
npx wrangler deploy --config workers/site-helper/wrangler.toml
npx wrangler secret put NOTIFY_TO --config workers/site-helper/wrangler.toml
```

Read the latest requests:

```sh
npx wrangler d1 execute ti-member-survey --remote --command "select * from partner_requests order by id desc limit 20"
```

To delete someone's request, use its `id`:

```sh
npx wrangler d1 execute ti-member-survey --remote --command "delete from partner_requests where id = 1"
```

## Member survey

- `/fa/survey` and `/survey`: the survey, in Persian and English. It used to live at `/join`, so the sign-up page links to it.
- `/api/member-survey`: saves answers and returns rounded totals (`functions/api/member-survey.ts`)

Answers are stored in a Cloudflare D1 database bound as `SURVEY_DB`. Results stay hidden until 50 members have answered, and groups smaller than 10 are never shown. What people write after choosing "Something else" as their role is saved with their answers (`role_other`) and never shown on the site.

First-time setup:

1. `npx wrangler d1 create ti-member-survey --location weur`
2. `npx wrangler d1 execute ti-member-survey --remote --file migrations/0001_member_survey.sql`
   and the same with `migrations/0006_survey_role_other.sql`, which adds the box for a role that isn't in the list. Run it before deploying a version that has the box, or answers can't be saved.
3. Put the new database's id under `SURVEY_DB` in `wrangler.toml`, and redeploy.

Run it locally, including the database:

```sh
npm run build
npx wrangler d1 execute SURVEY_DB --local --file migrations/0001_member_survey.sql
npx wrangler d1 execute SURVEY_DB --local --file migrations/0006_survey_role_other.sql
npx wrangler pages dev
```

## Sign-up page

- `/fa/join` and `/en/join`: sign up for the newsletter, events and opportunities, in Persian and English
- `/join`: the short address to share. It redirects to `/fa/join`.
- `/fa/resume-checklist`: the résumé checklist, in Persian. New Persian members get the link right after signing up; its text is in `src/resume-checklist/content.ts`.
- `/api/join`: saves the email address, country, language, and the date and wording of the consent (`functions/api/join.ts`)

Signups are stored in the `newsletter_signups` table of the survey database (`SURVEY_DB`), apart from the survey answers. Signing up twice changes nothing. The site itself sends no email. Until Kit is connected (see [Newsletter](#newsletter)), addresses are only collected.

First-time setup, before deploying the page:

```sh
npx wrangler d1 execute ti-member-survey --remote --file migrations/0003_newsletter_signups.sql
```

Signing up can also ask Cloudflare Turnstile whether a person is doing it. This is off until both keys exist. To turn it on, create a widget for `techimmigrants.com` in Cloudflare, put its site key under `[vars]` in `wrangler.toml` as `TURNSTILE_SITE_KEY`, save the secret key, and redeploy:

```sh
npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name techimmigrants-landingpage
```

People who can't reach `challenges.cloudflare.com` can't sign up while it is on. If Turnstile doesn't know the secret key or is down, sign-ups are saved without the check and the function logs an error.

When the consent text in `src/join/content.ts` changes, update `CONSENT_VERSION` in `src/join/schema.ts` too.

Run it locally, including the database:

```sh
npm run build
npx wrangler d1 execute SURVEY_DB --local --file migrations/0003_newsletter_signups.sql
npx wrangler pages dev
```

## Guest requests

- `/fa/guest` and `/en/guest`: ask to be a guest on a live, in Persian and English
- `/guest`: the short address to share. It redirects to `/fa/guest`.
- `/api/guest`: saves the request (`functions/api/guest.ts`)

Requests are stored in the `guest_requests` table of the survey database (`SURVEY_DB`), apart from the survey answers and the newsletter. Sahar gets an email about each one, the same way as for [partners](#partners). Nobody is added to the newsletter.

First-time setup, before deploying the page:

```sh
npx wrangler d1 execute ti-member-survey --remote --file migrations/0005_guest_requests.sql
```

Read the latest requests:

```sh
npx wrangler d1 execute ti-member-survey --remote --command "select * from guest_requests order by id desc limit 20"
```

To delete someone's request, use its `id`:

```sh
npx wrangler d1 execute ti-member-survey --remote --command "delete from guest_requests where id = 1"
```

## Newsletter

[Kit](https://kit.com) sends the emails. New signups are on the list right away; only someone who had unsubscribed gets an email from Kit asking them to confirm. `/api/join` passes each signup to it (`functions/_shared/kit.ts`) once the two settings in step 5 exist. Signups collected before that, or refused by Kit, wait in the database and are sent later. Each one also gets the tag «عضویت از سایت», which tells it apart from imported lists, and a tag with the Persian name of its country. Kit creates the tags when needed.

Kit takes 120 calls a minute, so when many people sign up at once, some wait. The small worker in `workers/site-helper` asks `/api/newsletter-sync` every five minutes to send up to 15 of them. It also limits sign-ups to 20 a minute from one network, which leaves room for people who share a VPN. If the worker is down, signing up still works.

Deploy the worker before the site, and again whenever it changes:

```sh
npx wrangler deploy --config workers/site-helper/wrangler.toml
```

Kit is the record of who is subscribed. Never send to the addresses in the database without checking them against Kit.

First-time setup:

1. In Kit, verify the sending domain and set the postal address that appears in every email.
2. Under Send > Email Templates, create an HTML template, paste in `email/newsletter-fa.html`, and make it the default.
3. Create a form. In its confirmation email settings, keep the email on and **Auto-confirm new subscribers off**. Kit only sends it to people who had unsubscribed. Write it in Persian and English, because one form serves both pages. The number in the form's address is `KIT_FORM_ID`.
4. Create a v4 API key in Kit's developer settings and add the fields that signups fill in:

   ```sh
   read -rs KIT_API_KEY
   for label in language country; do
     curl -sS https://api.kit.com/v4/custom_fields -H "X-Kit-Api-Key: $KIT_API_KEY" -H "Content-Type: application/json" -d "{\"label\":\"$label\"}"
   done
   ```

5. Add the new column, save both settings, and redeploy:

   ```sh
   npx wrangler d1 execute ti-member-survey --remote --file migrations/0004_newsletter_sync.sql
   npx wrangler pages secret put KIT_API_KEY --project-name techimmigrants-landingpage
   npx wrangler pages secret put KIT_FORM_ID --project-name techimmigrants-landingpage
   ```

6. Sign up with your own address. Check that Kit shows you as confirmed, and that no confirmation email arrives.

Signups still waiting for Kit:

```sh
npx wrangler d1 execute ti-member-survey --remote --command "select count(*) from newsletter_signups where synced_on is null"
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
