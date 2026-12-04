import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TracksService } from '../tracks/tracks.service.js';
import type { CreateCollectionItemDto } from './dto/create-collection-item.dto.js';
import type { CollectionItem } from './collection.interface.js';

@Injectable()
export class CollectionService {
  private readonly items: CollectionItem[] = [
    { id: 1, trackId: 1, addedAt: '2026-12-01T15:39:52.927Z' },
    { id: 2, trackId: 2, addedAt: '2026-12-01T15:39:57.380Z' },
    { id: 3, trackId: 3, addedAt: '2026-12-01T15:40:04.732Z' },
    { id: 4, trackId: 4, addedAt: '2026-12-01T15:40:05.906Z' },
  ];

  constructor(private readonly tracksService: TracksService) {}

  findAll(): CollectionItem[] {
    return this.items;
  }

  create(dto: CreateCollectionItemDto): CollectionItem {
    this.tracksService.findOne(dto.trackId);

    if (this.items.some((item) => item.trackId === dto.trackId)) {
      throw new ConflictException(
        `Трек с id ${dto.trackId} уже находится в коллекции`,
      );
    }

    const id =
      this.items.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
    const item: CollectionItem = {
      id,
      trackId: dto.trackId,
      addedAt: new Date().toISOString(),
    };

    this.items.push(item);
    return item;
  }

  remove(trackId: number): void {
    const index = this.items.findIndex((item) => item.trackId === trackId);

    if (index === -1) {
      throw new NotFoundException(
        `Трек с id ${trackId} не найден в коллекции`,
      );
    }

    this.items.splice(index, 1);
  }
}
