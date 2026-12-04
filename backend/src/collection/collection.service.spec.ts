import { NotFoundException } from '@nestjs/common';
import { TracksService } from '../tracks/tracks.service.js';
import { CollectionService } from './collection.service.js';

describe('CollectionService', () => {
  let service: CollectionService;

  beforeEach(() => {
    service = new CollectionService(new TracksService());
  });

  it('adds and removes a track without changing the catalog', () => {
    const item = service.create({ trackId: 5 });

    expect(item.trackId).toBe(5);
    expect(service.findAll()).toContain(item);

    service.remove(5);

    expect(service.findAll()).not.toContain(item);
  });

  it('rejects adding a track that is already in the collection', () => {
    expect(() => service.create({ trackId: 1 })).toThrow();
  });

  it('rejects adding a track that does not exist', () => {
    expect(() => service.create({ trackId: 999 })).toThrow(NotFoundException);
  });
});
