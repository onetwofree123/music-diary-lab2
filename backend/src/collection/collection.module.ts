import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TracksModule } from '../tracks/tracks.module.js';
import { CollectionController } from './collection.controller.js';
import { CollectionService } from './collection.service.js';

@Module({
  imports: [AuthModule, TracksModule],
  controllers: [CollectionController],
  providers: [CollectionService],
})
export class CollectionModule {}
