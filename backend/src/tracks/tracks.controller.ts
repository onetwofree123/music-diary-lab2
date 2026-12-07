import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import type { Track } from './track.interface.js';
import { TracksService } from './tracks.service.js';

@Controller('tracks')
@ApiTags('Треки')
export class TracksController {
  constructor(private readonly tracksService: TracksService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список треков' })
  @ApiResponse({ status: 200, description: 'Список треков получен.' })
  findAll(): Promise<Track[]>  {
    return this.tracksService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить трек по ID' })
  @ApiResponse({ status: 200, description: 'Трек найден.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID трека.' })
  @ApiResponse({ status: 404, description: 'Трек не найден.' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Track> {
    return this.tracksService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Добавить трек в каталог' })
  @ApiResponse({ status: 201, description: 'Трек создан.' })
  @ApiResponse({ status: 400, description: 'Данные трека не прошли проверку.' })
  create(@Body() dto: CreateTrackDto): Promise<Track> {
    return this.tracksService.create(dto);
  }
}