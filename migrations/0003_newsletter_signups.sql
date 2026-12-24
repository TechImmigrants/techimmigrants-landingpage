-- People who asked for the newsletter, events and opportunities by email.
-- Runs on the member survey database (SURVEY_DB) and changes nothing in it:
-- signups have their own table, with no key shared with the survey answers.
-- No IP address, user agent or other identifying detail is stored.

create table if not exists newsletter_signups (
  email text primary key,
  country text,
  locale text not null check (locale in ('en', 'fa')),
  consented_on text not null,
  -- Which wording the person agreed to, see CONSENT_VERSION in src/join/schema.ts.
  consent_version text not null
) without rowid;
