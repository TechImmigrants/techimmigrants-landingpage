-- When each signup was passed to Kit, which sends the newsletter. Null means it
-- still has to be sent there. See README, "Newsletter".

alter table newsletter_signups add column synced_on text;
