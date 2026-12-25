-- People who asked to be a guest on a live. Runs on the member survey database
-- (SURVEY_DB) and shares no key with the survey answers or the newsletter signups.
-- No IP address, user agent or other detail the person didn't type is stored.

create table if not exists guest_requests (
  id integer primary key,
  received_on text not null,
  name text not null check (name <> ''),
  email text not null,
  role text not null check (role <> ''),
  topic text not null check (topic <> ''),
  country text,
  link text,
  locale text not null check (locale in ('en', 'fa'))
);
