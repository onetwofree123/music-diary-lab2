#!/bin/sh
set -eu

escaped_password=$(printf '%s' "$DB_PASSWORD" | sed "s/'/''/g")

psql \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  --set ON_ERROR_STOP=1 <<SQL
CREATE ROLE music_diary_app LOGIN PASSWORD '$escaped_password';
SQL
