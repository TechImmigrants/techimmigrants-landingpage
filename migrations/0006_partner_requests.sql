-- Companies and communities that asked to work with us. Runs on the member survey
-- database (SURVEY_DB) and shares no key with the other tables. No IP address, user
-- agent or other detail the person didn't type is stored.

create table if not exists partner_requests (
  id integer primary key,
  received_on text not null,
  -- Ids from src/partners/schema.ts, separated by commas.
  kinds text not null check (kinds <> ''),
  company text not null check (company <> ''),
  name text not null check (name <> ''),
  email text not null,
  link text,
  message text,
  locale text not null check (locale in ('en', 'fa'))
);
