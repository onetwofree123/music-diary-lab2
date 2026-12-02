import { Injectable, NotFoundException } from '@nestjs/common';
import { TracksService } from '../tracks/tracks.service.js';
import type { CreateEntryDto, UpdateEntryDto } from './dto/create-entry.dto.js';
import type { DiaryEntry } from './entry.interface.js';

@Injectable()
export class EntriesService {
  private readonly entries: DiaryEntry[] = [
  {
    id: 1793719110499,
    trackId: 2,
    dateHeard: '2026-02-13',
    rating: 10,
    emotion: 'вдохновение',
    notes: `Прекрасная песня, ее автор идеально описал отношение к ней: "Нравится ли мне эта песня до сих пор? Очень нравится. Она прекрасна. Прогрессия в начале, то, как аккорд переходит из одного состояния в другое, а меняется только средняя нота, — это так похоже на меня. Я всегда возвращаюсь к этой атмосфере. Так что да, мне по-прежнему нравится эта песня, текст, все в ней. Энергия, которую привносит рэп после бриджа, действительно особенная."`,
    memory: {
      place: 'Иркутск',
      description: 'Впервые обратила на нее внимание после попавшегося в интернете кавера в исполнении Veda J. Безумно понравилось эта версия.',
      photo: '/assets/images/diary-memory.jpg',
    },
  },
];

  constructor(private readonly tracksService: TracksService) {}

  findAll(): DiaryEntry[] {
    return this.entries;
  }

  findOne(id: number): DiaryEntry {
    const entry = this.entries.find((item) => item.id === id);

    if (!entry) {
      throw new NotFoundException(`Запись с id ${id} не найдена`);
    }

    return entry;
  }

  create(dto: CreateEntryDto): DiaryEntry {
    this.tracksService.findOne(dto.trackId);

    const id =
      this.entries.reduce(
        (maxId, entry) => Math.max(maxId, entry.id),
        0,
      ) + 1;

    const entry: DiaryEntry = { id, ...dto };
    this.entries.push(entry);
    return entry;
  }

    update(id: number, dto: UpdateEntryDto): DiaryEntry {
    const existingEntry = this.findOne(id);

    if (dto.trackId !== undefined) {
      this.tracksService.findOne(dto.trackId);
    }

    const updatedEntry: DiaryEntry = {
      ...existingEntry,
      ...(dto.trackId !== undefined ? { trackId: dto.trackId } : {}),
      ...(dto.dateHeard !== undefined ? { dateHeard: dto.dateHeard } : {}),
      ...(dto.rating !== undefined ? { rating: dto.rating } : {}),
      ...(dto.emotion !== undefined ? { emotion: dto.emotion } : {}),
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
      ...(dto.memory !== undefined ? { memory: dto.memory } : {}),
      id,
    };

    const index = this.entries.findIndex((entry) => entry.id === id);
    this.entries[index] = updatedEntry;

    return updatedEntry;
  }

  remove(id: number): void {
    this.findOne(id);
    const index = this.entries.findIndex((entry) => entry.id === id);
    this.entries.splice(index, 1);
  }
}
