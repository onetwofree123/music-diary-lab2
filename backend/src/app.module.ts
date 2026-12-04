import { Module } from '@nestjs/common';
import { CollectionModule } from './collection/collection.module.js';
import { EntriesModule } from './entries/entries.module.js';
import { TracksModule } from './tracks/tracks.module.js';

@Module({
  imports: [TracksModule, EntriesModule, CollectionModule],
})
export class AppModule {}
