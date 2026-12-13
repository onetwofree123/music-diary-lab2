import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TracksModule } from '../tracks/tracks.module.js';
import { EntriesController } from './entries.controller.js';
import { EntriesService } from './entries.service.js';

@Module({
  imports: [AuthModule, TracksModule],
  controllers: [EntriesController],
  providers: [EntriesService],
})
export class EntriesModule {}