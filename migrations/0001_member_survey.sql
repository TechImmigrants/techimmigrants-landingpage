-- Survey answers and email addresses live in separate tables with no shared key.
-- Random primary keys and WITHOUT ROWID keep insertion order from linking them.

create table if not exists survey_responses (
  id text primary key,
  answered_on text not null,
  locale text not null check (locale in ('en', 'fa')),
  country text not null,
  stage text not null,
  role text not null,
  experience text not null,
  workplace text,
  equipment text,
  gear text not null default '[]' check (json_valid(gear)),
  help text not null default '[]' check (json_valid(help)),
  channels text not null default '[]' check (json_valid(channels))
) without rowid;

-- Country, role and topics are repeated here so invitations can be relevant.
-- The form tells members this.
create table if not exists survey_contacts (
  email text primary key,
  city text,
  country text not null,
  role text not null,
  help text not null default '[]' check (json_valid(help)),
  locale text not null check (locale in ('en', 'fa')),
  consented_on text not null
) without rowid;
