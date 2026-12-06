import { Test, TestingModule } from '@nestjs/testing';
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

    await expect(service.findAll()).resolves.toEqual([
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
  });
});