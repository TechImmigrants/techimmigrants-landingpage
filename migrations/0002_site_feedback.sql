-- Messages from the feedback form on the Persian homepage.
-- No IP address, user agent or other identifying detail is stored.

create table if not exists site_feedback (
  id integer primary key,
  received_at text not null,
  rating integer check (rating between 1 and 5),
  message text not null check (message <> ''),
  referral text
);
