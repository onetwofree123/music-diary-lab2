import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../database/database.service.js';
import { TracksService } from '../tracks/tracks.service.js';
import { CollectionService } from './collection.service.js';

const databaseMock = {
  query: vi.fn(),
};

const tracksServiceMock = {
  findOne: vi.fn(),
};

describe('CollectionService', () => {
  let service: CollectionService;

  beforeEach(async () => {
    databaseMock.query.mockReset();
    tracksServiceMock.findOne.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CollectionService,
        { provide: DatabaseService, useValue: databaseMock },
        { provide: TracksService, useValue: tracksServiceMock },
      ],
    }).compile();

    service = module.get<CollectionService>(CollectionService);
  });

  it('maps database rows to collection items', async () => {
    databaseMock.query.mockResolvedValue({
      rows: [
        {
          id: 1,
          track_id: 1,
          added_at: '2026-12-01T15:39:52.927Z',
        },
      ],
    });

    await expect(service.findAll(7)).resolves.toEqual([
      {
        id: 1,
        trackId: 1,
        addedAt: '2026-12-01T15:39:52.927Z',
      },
    ]);
    expect(databaseMock.query.mock.calls[0][0]).toContain('user_id = $1');
    expect(databaseMock.query.mock.calls[0][1]).toEqual([7]);
  });

  it('reports a conflict when the track is already in the collection', async () => {
    tracksServiceMock.findOne.mockResolvedValue({ id: 1 });

    const duplicateError = Object.assign(new Error('duplicate'), {
      code: '23505',
    });
    databaseMock.query.mockRejectedValue(duplicateError);

    await expect(service.create({ trackId: 1 }, 7)).rejects.toThrow(
      ConflictException,
    );
  });
});
