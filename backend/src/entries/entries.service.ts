import { Injectable, NotFoundException } from '@nestjs/common';
import type { PoolClient, QueryResultRow } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import { TracksService } from '../tracks/tracks.service.js';
import type { CreateEntryDto, UpdateEntryDto } from './dto/create-entry.dto.js';
import type { DiaryEntry } from './entry.interface.js';

interface EntryRow extends QueryResultRow {
  id: string;
  track_id: number;
  date_heard: string;
  rating: number;
  emotion: string;
  notes: string;
  memory_place: string | null;
  memory_description: string | null;
  memory_photo: string | null;
}

interface InsertedIdRow extends QueryResultRow {
  id: string;
}

const ENTRY_SELECT = `
  SELECT
    e.id,
    e.track_id,
    e.date_heard::text AS date_heard,
    e.rating::float8 AS rating,
    e.emotion,
    e.notes,
    m.place AS memory_place,
    m.description AS memory_description,
    m.photo AS memory_photo
  FROM diary_entries AS e
  LEFT JOIN diary_memories AS m ON m.entry_id = e.id
`;

function mapEntry(row: EntryRow): DiaryEntry {
  let memory: DiaryEntry['memory'];

  if (row.memory_place !== null) {
    if (row.memory_description === null) {
      throw new Error(`У воспоминания записи ${row.id} отсутствует описание`);
    }

    memory = {
      place: row.memory_place,
      description: row.memory_description,
      ...(row.memory_photo !== null ? { photo: row.memory_photo } : {}),
    };
  }

  return {
    id: Number(row.id),
    trackId: row.track_id,
    dateHeard: row.date_heard,
    rating: row.rating,
    emotion: row.emotion,
    notes: row.notes,
    ...(memory !== undefined ? { memory } : {}),
  };
}

function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === '23503'
  );
}

@Injectable()
export class EntriesService {
  constructor(
    private readonly database: DatabaseService,
    private readonly tracksService: TracksService,
  ) {}

  async findAll(userId: number): Promise<DiaryEntry[]> {
    const { rows } = await this.database.query<EntryRow>(
      `${ENTRY_SELECT} WHERE e.user_id = $1 ORDER BY e.id`,
      [userId],
    );
    return rows.map(mapEntry);
  }

  async findOne(id: number, userId: number): Promise<DiaryEntry> {
    const { rows } = await this.database.query<EntryRow>(
      `${ENTRY_SELECT} WHERE e.id = $1 AND e.user_id = $2`,
      [id, userId],
    );

    if (rows.length === 0) {
      throw new NotFoundException(`Запись с id ${id} не найдена`);
    }

    return mapEntry(rows[0]);
  }

  async create(dto: CreateEntryDto, userId: number): Promise<DiaryEntry> {
    await this.tracksService.findOne(dto.trackId);

    try {
      return await this.database.transaction(async (client: PoolClient) => {
        const inserted = await client.query<InsertedIdRow>(
          `INSERT INTO diary_entries
            (user_id, track_id, date_heard, rating, emotion, notes)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id`,
          [
            userId,
            dto.trackId,
            dto.dateHeard,
            dto.rating,
            dto.emotion,
            dto.notes,
          ],
        );

        const entryId = inserted.rows[0].id;

        if (dto.memory) {
          await client.query(
            `INSERT INTO diary_memories
              (entry_id, place, description, photo)
             VALUES ($1, $2, $3, $4)`,
            [
              entryId,
              dto.memory.place,
              dto.memory.description,
              dto.memory.photo ?? null,
            ],
          );
        }

        const { rows } = await client.query<EntryRow>(
          `${ENTRY_SELECT} WHERE e.id = $1`,
          [entryId],
        );

        if (rows.length === 0) {
          throw new Error(`Созданная запись ${entryId} не найдена`);
        }

        return mapEntry(rows[0]);
      });
    } catch (error) {
      if (isForeignKeyViolation(error)) {
        throw new NotFoundException(`Трек с id ${dto.trackId} не найден`);
      }
      throw error;
    }
  }

  async update(
    id: number,
    dto: UpdateEntryDto,
    userId: number,
  ): Promise<DiaryEntry> {
    if (dto.trackId !== undefined) {
      await this.tracksService.findOne(dto.trackId);
    }

    try {
      return await this.database.transaction(async (client: PoolClient) => {
        const updated = await client.query(
          `UPDATE diary_entries
           SET track_id = COALESCE($2::integer, track_id),
               date_heard = COALESCE($3::date, date_heard),
               rating = COALESCE($4::numeric, rating),
               emotion = COALESCE($5::text, emotion),
               notes = COALESCE($6::text, notes)
           WHERE id = $1 AND user_id = $7
           RETURNING id`,
          [
            id,
            dto.trackId ?? null,
            dto.dateHeard ?? null,
            dto.rating ?? null,
            dto.emotion ?? null,
            dto.notes ?? null,
            userId,
          ],
        );

        if (updated.rowCount === 0) {
          throw new NotFoundException(`Запись с id ${id} не найдена`);
        }

        if (dto.memory === null) {
          await client.query(
            'DELETE FROM diary_memories WHERE entry_id = $1',
            [id],
          );
        } else if (dto.memory !== undefined) {
          await client.query(
            `INSERT INTO diary_memories
              (entry_id, place, description, photo)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (entry_id) DO UPDATE
             SET place = EXCLUDED.place,
                 description = EXCLUDED.description,
                 photo = EXCLUDED.photo`,
            [
              id,
              dto.memory.place,
              dto.memory.description,
              dto.memory.photo ?? null,
            ],
          );
        }

        const { rows } = await client.query<EntryRow>(
          `${ENTRY_SELECT} WHERE e.id = $1 AND e.user_id = $2`,
          [id, userId],
        );

        if (rows.length === 0) {
          throw new NotFoundException(`Запись с id ${id} не найдена`);
        }

        return mapEntry(rows[0]);
      });
    } catch (error) {
      if (isForeignKeyViolation(error) && dto.trackId !== undefined) {
        throw new NotFoundException(`Трек с id ${dto.trackId} не найден`);
      }
      throw error;
    }
  }

  async remove(id: number, userId: number): Promise<void> {
    const result = await this.database.query(
      'DELETE FROM diary_entries WHERE id = $1 AND user_id = $2',
      [id, userId],
    );

    if (result.rowCount === 0) {
      throw new NotFoundException(`Запись с id ${id} не найдена`);
    }
  }
}
