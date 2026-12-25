-- What someone wrote after choosing "Something else" as their role. Null for every
-- other role, and for answers from before the box was added. Never shown publicly.

alter table survey_responses add column role_other text;
