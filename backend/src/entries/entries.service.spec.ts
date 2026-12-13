import { Test, TestingModule } from '@nestjs/testing';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import { TracksService } from '../tracks/tracks.service.js';
import { EntriesService } from './entries.service.js';

const databaseMock = {
  query: vi.fn(),
  transaction: vi.fn(),
};

describe('EntriesService', () => {
  let service: EntriesService;

  beforeEach(async () => {
    databaseMock.query.mockReset();
    databaseMock.transaction.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntriesService,
        TracksService,
        { provide: DatabaseService, useValue: databaseMock },
      ],
    }).compile();

    service = module.get<EntriesService>(EntriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('maps database rows to diary entries', async () => {
    databaseMock.query.mockResolvedValue({
      rows: [
        {
          id: '1',
          track_id: 2,
          date_heard: '2026-02-13',
          rating: 10,
          emotion: 'вдохновение',
          notes: 'Тестовая запись',
          memory_place: 'Иркутск',
          memory_description: 'Тестовое воспоминание',
          memory_photo: null,
        },
      ],
    });

    await expect(service.findAll(7)).resolves.toEqual([
      {
        id: 1,
        trackId: 2,
        dateHeard: '2026-02-13',
        rating: 10,
        emotion: 'вдохновение',
        notes: 'Тестовая запись',
        memory: {
          place: 'Иркутск',
          description: 'Тестовое воспоминание',
        },
      },
    ]);
    expect(databaseMock.query.mock.calls[0][0]).toContain('e.user_id = $1');
    expect(databaseMock.query.mock.calls[0][1]).toEqual([7]);
  });

  it('deletes a memory when an update explicitly clears it', async () => {
    const queryMock = vi.fn()
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({ rowCount: 1 })
      .mockResolvedValueOnce({
        rows: [
          {
            id: '1',
            track_id: 2,
            date_heard: '2026-02-13',
            rating: 10,
            emotion: 'вдохновение',
            notes: 'Тестовая запись',
            memory_place: null,
            memory_description: null,
            memory_photo: null,
          },
        ],
      });
    const client = {
      query: queryMock,
    } as unknown as PoolClient;

    databaseMock.transaction.mockImplementation((work) => work(client));

    await expect(service.update(1, { memory: null }, 7)).resolves.toEqual({
      id: 1,
      trackId: 2,
      dateHeard: '2026-02-13',
      rating: 10,
      emotion: 'вдохновение',
      notes: 'Тестовая запись',
    });

    expect(queryMock.mock.calls[1]).toEqual([
      'DELETE FROM diary_memories WHERE entry_id = $1',
      [1],
    ]);
    expect(queryMock.mock.calls[0][0]).toContain('user_id = $7');
    expect(queryMock.mock.calls[0][1]).toEqual([1, null, null, null, null, null, 7]);
  });
});