import {
  BadGatewayException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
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

export interface YandexTrackDraft {
  title: string;
  artist: string;
  album: string;
  genre: string[];
  cover: string;
  duration: string;
  releaseDate: string;
  description: string;
  rating: number;
  source: 'yandex';
  sourceUrl: string;
  yandexTrackId: string;
  yandexAlbumId: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null
    ? value as Record<string, unknown>
    : null;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function coverUrl(value: unknown): string {
  const uri = stringValue(value);
  return uri
    ? `https://${uri.replace(/^https?:\/\//, '').replace('%%', '400x400')}`
    : '/assets/images/whispers-in-the-dark.jpg';
}

function formatDuration(value: unknown): string {
  if (typeof value !== 'number' || value <= 0) return '0:00';
  const seconds = Math.floor(value / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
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

  async resolveYandexLink(input: string): Promise<YandexTrackDraft> {
    const url = new URL(input);
    const host = url.hostname.toLowerCase();
    if (!['music.yandex.ru', 'music.yandex.com', 'music.yandex.kz'].includes(host)) {
      throw new UnprocessableEntityException('Вставьте ссылку на music.yandex.ru.');
    }

    const albumTrackMatch = url.pathname.match(/\/album\/(\d+)\/track\/(\d+)/);
    const simpleTrackMatch = url.pathname.match(/\/track\/(\d+)/);
    const trackId = albumTrackMatch?.[2] ?? simpleTrackMatch?.[1];
    const albumId = albumTrackMatch?.[1];
    if (!trackId) {
      throw new UnprocessableEntityException('В ссылке не найден ID трека Яндекс Музыки.');
    }

    const form = new FormData();
    form.set('trackIds', albumId ? `${trackId}:${albumId}` : trackId);
    const headers: Record<string, string> = {
      Accept: 'application/json',
      Origin: 'https://music.yandex.ru',
      Referer: 'https://music.yandex.ru/',
      'X-Requested-With': 'XMLHttpRequest',
      'X-Retpath-Y': 'https://music.yandex.ru/',
      'x-request-id': randomUUID(),
      'x-yandex-music-client': 'YandexMusicWebNext/1.0.0',
      'x-yandex-music-without-invocation-info': '1',
      'accept-language': 'ru',
    };
    const token = process.env.YANDEX_MUSIC_TOKEN;
    if (token) headers.Authorization = `OAuth ${token}`;

    let response: Response;
    try {
      response = await fetch('https://api.music.yandex.ru/tracks', {
        method: 'POST',
        headers,
        body: form,
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      throw new BadGatewayException('Не удалось связаться с Яндекс Музыкой. Можно заполнить данные вручную.');
    }
    if (!response.ok) {
      throw new BadGatewayException(
        response.status === 401 || response.status === 403
          ? 'Яндекс Музыка не разрешила получить данные по ссылке. Попробуйте заполнить форму вручную.'
          : `Яндекс Музыка временно недоступна (HTTP ${response.status}).`,
      );
    }

    const body: unknown = await response.json();
    const root = asRecord(body);
    const result = Array.isArray(body) ? body : root?.result;
    const item = Array.isArray(result) ? asRecord(result[0]) : null;
    if (!item || !stringValue(item.title)) {
      throw new BadGatewayException('Яндекс Музыка не вернула данные этого трека. Заполните форму вручную.');
    }

    const album = asRecord(Array.isArray(item.albums) ? item.albums[0] : item.album);
    const artists = Array.isArray(item.artists)
      ? item.artists.map((artist) => stringValue(asRecord(artist)?.name)).filter(Boolean)
      : [];
    const genres = Array.isArray(album?.genre) ? album.genre.filter((genre): genre is string => typeof genre === 'string') : [];
    const resolvedAlbumId = album?.id !== undefined ? String(album.id) : albumId;
    const year = typeof album?.year === 'number' ? album.year : undefined;
    const id = item.id !== undefined ? String(item.id) : trackId;

    return {
      title: stringValue(item.title)!,
      artist: artists.join(', ') || 'Неизвестный исполнитель',
      album: stringValue(album?.title) || 'Сингл',
      genre: genres.length ? genres : ['Музыка'],
      cover: coverUrl(album?.coverUri ?? item.coverUri),
      duration: formatDuration(item.durationMs),
      releaseDate: stringValue(album?.releaseDate)?.slice(0, 10)
        ?? (year ? `${year}-01-01` : ''),
      rating: 0,
      description: `${stringValue(item.title)} — ${artists.join(', ') || 'Неизвестный исполнитель'}`,
      source: 'yandex',
      sourceUrl: `https://music.yandex.ru/iframe/#track/${id}/album/${resolvedAlbumId ?? ''}`,
      yandexTrackId: id,
      yandexAlbumId: resolvedAlbumId ?? '',
    };
  }

  async create(dto: CreateTrackDto): Promise<Track> {
    if (dto.yandexTrackId) {
      const existing = await this.database.query<TrackIdRow>(
        'SELECT id FROM tracks WHERE yandex_track_id = $1 LIMIT 1',
        [dto.yandexTrackId],
      );
      if (existing.rows.length) {
        throw new ConflictException('Этот трек уже есть в каталоге.');
      }
    }
    const result = await this.database.query<TrackIdRow>(
      `INSERT INTO tracks
        (title, artist, genre, cover, rating, duration, album, release_date,
         description, source, source_url, yandex_track_id, yandex_album_id, added_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW())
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
        dto.source ?? null,
        dto.sourceUrl ?? null,
        dto.yandexTrackId ?? null,
        dto.yandexAlbumId ?? null,
      ],
    );

    return this.findOne(result.rows[0].id);
  }
}

