import { Module } from '@nestjs/common';
import { TracksModule } from '../tracks/tracks.module.js';
import { CollectionController } from './collection.controller.js';
import { CollectionService } from './collection.service.js';

@Module({
  imports: [TracksModule],
  controllers: [CollectionController],
  providers: [CollectionService],
})
export class CollectionModule {}
