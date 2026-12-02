import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TracksModule } from './tracks/tracks.module.js';
import { EntriesModule } from './entries/entries.module.js';


@Module({
  controllers: [AppController],
  providers: [AppService],
  imports: [TracksModule, EntriesModule],
})
export class AppModule {}
