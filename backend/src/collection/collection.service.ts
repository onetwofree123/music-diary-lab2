import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import { TracksService } from '../tracks/tracks.service.js';
import type { CreateCollectionItemDto } from './dto/create-collection-item.dto.js';
import type { CollectionItem } from './collection.interface.js';

interface CollectionRow extends QueryResultRow {
  id: number;
  track_id: number;
  added_at: string;
}

const COLLECTION_SELECT = `
  SELECT
    id,
    track_id,
    to_char(
      added_at AT TIME ZONE 'UTC',
      'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
    ) AS added_at
  FROM collection_items
`;

function mapCollectionItem(row: CollectionRow): CollectionItem {
  return {
    id: row.id,
    trackId: row.track_id,
    addedAt: row.added_at,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === '23505'
  );
}

@Injectable()
export class CollectionService {
  constructor(
    private readonly database: DatabaseService,
    private readonly tracksService: TracksService,
  ) {}

  async findAll(): Promise<CollectionItem[]> {
    const { rows } = await this.database.query<CollectionRow>(
      `${COLLECTION_SELECT} ORDER BY id`,
    );
    return rows.map(mapCollectionItem);
  }

  async create(dto: CreateCollectionItemDto): Promise<CollectionItem> {
    await this.tracksService.findOne(dto.trackId);

    try {
      const { rows } = await this.database.query<CollectionRow>(
        `INSERT INTO collection_items (track_id)
         VALUES ($1)
         RETURNING
           id,
           track_id,
           to_char(
             added_at AT TIME ZONE 'UTC',
             'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
           ) AS added_at`,
        [dto.trackId],
      );

      return mapCollectionItem(rows[0]);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          `Трек с id ${dto.trackId} уже находится в коллекции`,
        );
      }
      throw error;
    }
  }

  async remove(trackId: number): Promise<void> {
    const result = await this.database.query(
      'DELETE FROM collection_items WHERE track_id = $1',
      [trackId],
    );

    if (result.rowCount === 0) {
      throw new NotFoundException(
        `Трек с id ${trackId} не найден в коллекции`,
      );
    }
  }
}