-- 1. SELECT: список треков
SELECT id, title, artist, rating
FROM tracks
ORDER BY id
LIMIT 10;

-- 2. WHERE: треки с рейтингом не ниже 8
SELECT id, title, artist, rating
FROM tracks
WHERE rating >= 8
ORDER BY rating DESC;

-- 3. ORDER BY: последние записи дневника
SELECT id, track_id, date_heard, rating, emotion
FROM diary_entries
ORDER BY date_heard DESC, id DESC
LIMIT 10;

-- 4. INSERT: создать временную запись для демонстрации UPDATE и DELETE
INSERT INTO diary_entries
  (user_id, track_id, date_heard, rating, emotion, notes)
SELECT account.id, track.id, CURRENT_DATE, 8.5, 'lab-test',
       'LAB4_SQL_DEMO_TEMP'
FROM (SELECT id FROM users ORDER BY id LIMIT 1) AS account
CROSS JOIN (SELECT id FROM tracks ORDER BY id LIMIT 1) AS track
RETURNING id, user_id, track_id, date_heard, rating, emotion, notes;

-- 5. UPDATE: обновить только временную демонстрационную запись
UPDATE diary_entries
SET rating = 9.0,
    notes = 'LAB4_SQL_DEMO_UPDATED'
WHERE id = (
  SELECT id
  FROM diary_entries
  WHERE notes = 'LAB4_SQL_DEMO_TEMP'
  ORDER BY id DESC
  LIMIT 1
)
RETURNING id, rating, notes;

-- 6. DELETE: удалить временную демонстрационную запись
DELETE FROM diary_entries
WHERE id = (
  SELECT id
  FROM diary_entries
  WHERE notes = 'LAB4_SQL_DEMO_UPDATED'
  ORDER BY id DESC
  LIMIT 1
)
RETURNING id, notes;

-- 7. JOIN: показать запись дневника вместе с треком
SELECT
  entry.id AS entry_id,
  entry.date_heard,
  entry.rating AS entry_rating,
  track.title AS track_title,
  track.artist
FROM diary_entries AS entry
JOIN tracks AS track ON track.id = entry.track_id
ORDER BY entry.date_heard DESC, entry.id DESC
LIMIT 10;

-- 8. GROUP BY: количество записей и средняя оценка по эмоциям
SELECT
  emotion,
  COUNT(*) AS entry_count,
  ROUND(AVG(rating), 1) AS average_rating
FROM diary_entries
GROUP BY emotion
ORDER BY entry_count DESC, emotion;

