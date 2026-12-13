SET client_encoding TO 'UTF8';

UPDATE tracks
SET
  title = 'Whispers in the Dark',
  artist = 'Skillet',
  genre = ARRAY['Rock'],
  cover = '/assets/images/whispers-in-the-dark.jpg',
  rating = 8.5,
  duration = '3:24',
  album = 'Comatose',
  release_date = DATE '2006-10-03',
  description = 'Энергичная рок-композиция о поддержке и близости.',
  source = 'yandex',
  source_url = 'https://music.yandex.ru/iframe/#track/135143/album/2259369',
  yandex_track_id = '135143',
  yandex_album_id = '2259369',
  is_featured = FALSE,
  featured_order = NULL,
  is_favorite = FALSE,
  added_at = COALESCE(added_at, NOW())
WHERE title = 'Demo Track'
  AND artist = 'Demo Artist'
  AND NOT EXISTS (
    SELECT 1
    FROM tracks
    WHERE title = 'Whispers in the Dark'
      AND artist = 'Skillet'
  );

WITH catalog (
  title,
  artist,
  genre,
  cover,
  rating,
  duration,
  album,
  release_date,
  description,
  source,
  source_url,
  yandex_track_id,
  yandex_album_id,
  is_featured,
  featured_order,
  is_favorite
) AS (
  VALUES
    (
      'Bring Me to Life',
      'Evanescence',
      ARRAY['Rock', 'Alternative rock'],
      '/assets/images/bring-me-to-life.jpg',
      9.0,
      '3:56',
      'Fallen',
      DATE '2003-03-04',
      'Драматичная рок-композиция с контрастным вокалом и мощным припевом.',
      'yandex',
      'https://music.yandex.ru/iframe/#track/328683/album/33097',
      '328683',
      '33097',
      FALSE,
      NULL::integer,
      FALSE
    ),
    (
      'Courtesy Call',
      'Thousand Foot Krutch',
      ARRAY['Rock', 'Alternative metal'],
      '/assets/images/courtesy-call.jpg',
      8.5,
      '3:56',
      'The End Is Where We Begin',
      DATE '2012-04-17',
      'Динамичная композиция о решимости встретиться с трудностями.',
      'yandex',
      'https://music.yandex.ru/iframe/#track/24134843/album/13443698',
      '24134843',
      '13443698',
      FALSE,
      NULL::integer,
      FALSE
    ),
    (
      'My Disaster',
      'Seether',
      ARRAY['Rock', 'Alternative rock'],
      '/assets/images/my-disaster.jpg',
      8.0,
      '3:17',
      'Isolate and Medicate',
      DATE '2014-07-01',
      'Мрачная альтернативная рок-композиция с плотным гитарным звучанием.',
      'yandex',
      'https://music.yandex.ru/iframe/#track/18249425/album/2026863',
      '18249425',
      '2026863',
      FALSE,
      NULL::integer,
      FALSE
    ),
    (
      'The Night We Met',
      'Lord Huron',
      ARRAY['Indie Folk', 'Indie Rock'],
      '/assets/images/night-we-met.jpg',
      9.4,
      '3:28',
      'Strange Trails',
      DATE '2015-05-07',
      'Меланхоличная инди-композиция о памяти и сожалении.',
      'yandex',
      'https://music.yandex.ru/iframe/#track/34454727/album/6217577',
      '34454727',
      '6217577',
      TRUE,
      1,
      FALSE
    ),
    (
      'Whispers in the Dark',
      'Skillet',
      ARRAY['Rock'],
      '/assets/images/whispers-in-the-dark.jpg',
      8.5,
      '3:24',
      'Comatose',
      DATE '2006-10-03',
      'Энергичная рок-композиция о поддержке и близости.',
      'yandex',
      'https://music.yandex.ru/iframe/#track/135143/album/2259369',
      '135143',
      '2259369',
      FALSE,
      NULL::integer,
      FALSE
    )
),
updated AS (
  UPDATE tracks
  SET
    genre = catalog.genre,
    cover = catalog.cover,
    rating = catalog.rating,
    duration = catalog.duration,
    album = catalog.album,
    release_date = catalog.release_date,
    description = catalog.description,
    source = catalog.source,
    source_url = catalog.source_url,
    yandex_track_id = catalog.yandex_track_id,
    yandex_album_id = catalog.yandex_album_id,
    is_featured = catalog.is_featured,
    featured_order = catalog.featured_order,
    is_favorite = catalog.is_favorite
  FROM catalog
  WHERE tracks.title = catalog.title
    AND tracks.artist = catalog.artist
  RETURNING tracks.id
),
inserted AS (
  INSERT INTO tracks
    (title, artist, genre, cover, rating, duration, album, release_date,
     description, source, source_url, yandex_track_id, yandex_album_id,
     is_featured, featured_order, is_favorite, added_at)
  SELECT
    catalog.title,
    catalog.artist,
    catalog.genre,
    catalog.cover,
    catalog.rating,
    catalog.duration,
    catalog.album,
    catalog.release_date,
    catalog.description,
    catalog.source,
    catalog.source_url,
    catalog.yandex_track_id,
    catalog.yandex_album_id,
    catalog.is_featured,
    catalog.featured_order,
    catalog.is_favorite,
    NOW()
  FROM catalog
  WHERE NOT EXISTS (
    SELECT 1
    FROM tracks
    WHERE tracks.title = catalog.title
      AND tracks.artist = catalog.artist
  )
  RETURNING id
)
SELECT
  (SELECT COUNT(*) FROM updated) AS updated_count,
  (SELECT COUNT(*) FROM inserted) AS inserted_count;
