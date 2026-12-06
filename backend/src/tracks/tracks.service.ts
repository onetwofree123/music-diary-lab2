import { Injectable, NotFoundException } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import type { CreateTrackDto } from './dto/create-track.dto.js';
import type { Track } from './track.interface.js';

interface TrackRow extends QueryResultRow {
  id: number;
  title: string;
  artist: string;
  genre: string[];
  cover: string;
  rating: number;
  duration: string;
  album: string;
  release_date: string;
  description: string;
  source: Track['source'] | null;
  source_url: string | null;
  yandex_track_id: string | null;
  yandex_album_id: string | null;
  is_featured: boolean;
  featured_order: number | null;
  is_favorite: boolean;
  added_at: string | null;
}

interface TrackIdRow extends QueryResultRow {
  id: number;
}

const TRACK_SELECT = `
  SELECT
    id,
    title,
    artist,
    genre,
    cover,
    rating::float8 AS rating,
    duration,
    album,
    release_date::text AS release_date,
    description,
    source,
    source_url,
    yandex_track_id,
    yandex_album_id,
    is_featured,
    featured_order,
    is_favorite,
    CASE
      WHEN added_at IS NULL THEN NULL
      ELSE to_char(
        added_at AT TIME ZONE 'UTC',
        'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
      )
    END AS added_at
  FROM tracks
`;

function mapTrack(row: TrackRow): Track {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    genre: row.genre,
    cover: row.cover,
    rating: row.rating,
    duration: row.duration,
    album: row.album,
    releaseDate: row.release_date,
    description: row.description,
    ...(row.source !== null ? { source: row.source } : {}),
    ...(row.source_url !== null ? { sourceUrl: row.source_url } : {}),
    ...(row.yandex_track_id !== null
      ? { yandexTrackId: row.yandex_track_id }
      : {}),
    ...(row.yandex_album_id !== null
      ? { yandexAlbumId: row.yandex_album_id }
      : {}),
    isFeatured: row.is_featured,
    ...(row.featured_order !== null
      ? { featuredOrder: row.featured_order }
      : {}),
    isFavorite: row.is_favorite,
    ...(row.added_at !== null ? { addedAt: row.added_at } : {}),
  };
}

@Injectable()
export class TracksService {
  constructor(private readonly database: DatabaseService) {}

  async findAll(): Promise<Track[]> {
    const { rows } = await this.database.query<TrackRow>(
      `${TRACK_SELECT} ORDER BY id`,
    );
    return rows.map(mapTrack);
  }

  async findOne(id: number): Promise<Track> {
    const { rows } = await this.database.query<TrackRow>(
      `${TRACK_SELECT} WHERE id = $1`,
      [id],
    );

    if (rows.length === 0) {
      throw new NotFoundException(`Трек с id ${id} не найден`);
    }

    return mapTrack(rows[0]);
  }

  async create(dto: CreateTrackDto): Promise<Track> {
    const result = await this.database.query<TrackIdRow>(
      `INSERT INTO tracks
        (title, artist, genre, cover, rating, duration, album, release_date, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [
        dto.title,
        dto.artist,
        dto.genre,
        dto.cover,
        dto.rating,
        dto.duration,
        dto.album,
        dto.releaseDate,
        dto.description,
      ],
    );

    return this.findOne(result.rows[0].id);
  }
}

