import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EntriesController } from './entries.controller.js';
import { EntriesService } from './entries.service.js';

describe('EntriesController', () => {
  let controller: EntriesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EntriesController],
      providers: [
        { provide: ConfigService, useValue: { get: vi.fn() } },
        {
          provide: EntriesService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<EntriesController>(EntriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});