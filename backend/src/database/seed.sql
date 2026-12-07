INSERT INTO tracks
  (title, artist, genre, cover, rating, duration, album, release_date,
   description, source, is_featured, featured_order, is_favorite, added_at)
SELECT
   'Demo Track', 'Demo Artist', ARRAY['Demo'], '/assets/images/whispers-in-the-dark.jpg',
   8.0, '3:30', 'Demo Album', DATE '2024-01-01',
   'A sample track for local Docker and API checks.',
   'local', FALSE, NULL, FALSE, NOW()
WHERE NOT EXISTS (
  SELECT 1 FROM tracks WHERE title = 'Demo Track' AND artist = 'Demo Artist'
);
