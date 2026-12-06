import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateEntryDto, UpdateEntryDto } from './dto/create-entry.dto.js';
import type { DiaryEntry } from './entry.interface.js';
import { EntriesService } from './entries.service.js';

@Controller('entries')
@ApiTags('Записи дневника')
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список записей дневника' })
  @ApiResponse({ status: 200, description: 'Список записей получен.' })
  findAll(): Promise<DiaryEntry[]> {
    return this.entriesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить запись дневника по ID' })
  @ApiResponse({ status: 200, description: 'Запись найдена.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID записи.' })
  @ApiResponse({ status: 404, description: 'Запись не найдена.' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<DiaryEntry> {
    return this.entriesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Создать запись дневника' })
  @ApiResponse({ status: 201, description: 'Запись создана.' })
  @ApiResponse({ status: 400, description: 'Данные записи не прошли проверку.' })
  @ApiResponse({ status: 404, description: 'Указанный трек не найден.' })
  create(@Body() dto: CreateEntryDto): Promise<DiaryEntry> {
    return this.entriesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить запись дневника' })
  @ApiResponse({ status: 200, description: 'Запись обновлена.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID или данные записи.' })
  @ApiResponse({ status: 404, description: 'Запись или указанный трек не найдены.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEntryDto,
  ): Promise<DiaryEntry> {
    return this.entriesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Удалить запись дневника' })
  @ApiResponse({ status: 204, description: 'Запись удалена.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID записи.' })
  @ApiResponse({ status: 404, description: 'Запись не найдена.' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.entriesService.remove(id);
  }
}