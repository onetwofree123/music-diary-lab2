CREATE UNIQUE INDEX IF NOT EXISTS tracks_yandex_track_id_uidx
  ON tracks(yandex_track_id)
  WHERE yandex_track_id IS NOT NULL;
