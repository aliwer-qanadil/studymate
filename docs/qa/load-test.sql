-- LOAD TEST DATA, FOR A LOCAL TEST DATABASE ONLY. Never run this on staging or production.
-- Adds 1,000 upcoming OPEN groups (1-3 preferences each) next to whatever is already there.
-- Needs at least one user. Every group belongs to the lowest user id.
-- Run:    docker exec -i studymate-qa-db-1 psql -U studymate -d studymate < docs/qa/load-test.sql
-- Remove: see the two DELETE lines at the bottom.

INSERT INTO study_groups
  (course_code, subject_name, title, description, place, exact_spot, meeting_date,
   start_time, end_time, level, group_size, member_count, status, version, created_at, organizer_id)
SELECT
  c.code, c.name,
  (ARRAY['Midterm practice set', 'Homework help', 'Exam revision', 'Lab report review', 'Past papers together'])[1 + n % 5],
  'Work through the exercises together and explain the answers out loud. (load-test data)',
  (ARRAY['LIBRARY', 'CANTEEN', 'TOP_FLOOR'])[1 + n % 3],
  'Table ' || (1 + n % 20),
  CURRENT_DATE + (1 + n % 14),                         -- tomorrow to 14 days ahead
  s.start_t, s.start_t + interval '2 hours',
  (ARRAY['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])[1 + n % 3],
  4, 0, 'OPEN', 0, now(),
  (SELECT min(id) FROM users)
FROM generate_series(1, 1000) AS n
CROSS JOIN LATERAL (VALUES
  (CASE n % 5 WHEN 0 THEN 'CSS 105' WHEN 1 THEN 'MCM 103' WHEN 2 THEN 'MAT 123' WHEN 3 THEN 'INF 202' ELSE 'MDE 103' END,
   CASE n % 5 WHEN 0 THEN 'Fundamentals of Programming' WHEN 1 THEN 'Calculus 1' WHEN 2 THEN 'Linear Algebra'
              WHEN 3 THEN 'Database Management Systems 1' ELSE 'Academic English' END)
) AS c(code, name)
CROSS JOIN LATERAL (VALUES
  ((ARRAY['09:00', '11:00', '14:00', '16:00', '18:00'])[1 + n % 5]::time)
) AS s(start_t);

-- 1 to 3 different preferences per load-test group
INSERT INTO study_group_preferences (group_id, preference)
SELECT g.id,
       (ARRAY['QUIET_WORK', 'TALKATIVE', 'MIXED_GROUP', 'WOMEN_ONLY', 'MEN_ONLY', 'SAME_YEAR', 'ANY_LEVEL'])[1 + (g.id + p) % 7]
FROM study_groups g
CROSS JOIN generate_series(0, 2) AS p
WHERE g.description LIKE '%(load-test data)' AND p < 1 + g.id % 3;

-- DELETE FROM study_group_preferences WHERE group_id IN (SELECT id FROM study_groups WHERE description LIKE '%(load-test data)');
-- DELETE FROM study_groups WHERE description LIKE '%(load-test data)';
