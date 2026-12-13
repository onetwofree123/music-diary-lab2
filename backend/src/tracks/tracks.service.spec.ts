import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../database/database.service.js';
import { TracksService } from './tracks.service.js';

const databaseMock = {
  query: vi.fn(),
};

describe('TracksService', () => {
  let service: TracksService;

  beforeEach(async () => {
    databaseMock.query.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TracksService,
        { provide: DatabaseService, useValue: databaseMock },
      ],
    }).compile();

    service = module.get<TracksService>(TracksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('maps database track fields to the API model', async () => {
    databaseMock.query.mockResolvedValue({
      rows: [
        {
          id: 1,
          title: 'The Night We Met',
          artist: 'Lord Huron',
          genre: ['Indie Folk', 'Indie Rock'],
          cover: '/assets/images/night-we-met.jpg',
          rating: 9.4,
          duration: '3:28',
          album: 'Strange Trails',
          release_date: '2015-05-07',
          description: 'Track description',
          source: 'yandex',
          source_url: 'https://example.test/track',
          yandex_track_id: '34454727',
          yandex_album_id: '6217577',
          is_featured: true,
          featured_order: 1,
          is_favorite: false,
          added_at: '2025-01-01T00:00:00.000Z',
        },
      ],
    });

    await expect(service.findAll()).resolves.toEqual([
      {
        id: 1,
        title: 'The Night We Met',
        artist: 'Lord Huron',
        genre: ['Indie Folk', 'Indie Rock'],
        cover: '/assets/images/night-we-met.jpg',
        rating: 9.4,
        duration: '3:28',
        album: 'Strange Trails',
        releaseDate: '2015-05-07',
        description: 'Track description',
        source: 'yandex',
        sourceUrl: 'https://example.test/track',
        yandexTrackId: '34454727',
        yandexAlbumId: '6217577',
        isFeatured: true,
        featuredOrder: 1,
        isFavorite: false,
        addedAt: '2025-01-01T00:00:00.000Z',
      },
    ]);
  });
});