import { Module } from '@nestjs/common';
import { TracksModule } from '../tracks/tracks.module.js';
import { EntriesController } from './entries.controller.js';
import { EntriesService } from './entries.service.js';

@Module({
  imports: [TracksModule],
  controllers: [EntriesController],
  providers: [EntriesService],
})
export class EntriesModule {}