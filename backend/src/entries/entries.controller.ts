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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { CreateEntryDto, UpdateEntryDto } from './dto/create-entry.dto.js';
import type { DiaryEntry } from './entry.interface.js';
import { EntriesService } from './entries.service.js';

@Controller('entries')
@UseGuards(AuthGuard)
@ApiBearerAuth()
@ApiTags('Записи дневника')
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список записей дневника' })
  @ApiResponse({ status: 200, description: 'Список записей получен.' })
  findAll(@Req() request: AuthenticatedRequest): Promise<DiaryEntry[]> {
    return this.entriesService.findAll(request.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить запись дневника по ID' })
  @ApiResponse({ status: 200, description: 'Запись найдена.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID записи.' })
  @ApiResponse({ status: 404, description: 'Запись не найдена.' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<DiaryEntry> {
    return this.entriesService.findOne(id, request.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Создать запись дневника' })
  @ApiResponse({ status: 201, description: 'Запись создана.' })
  @ApiResponse({ status: 400, description: 'Данные записи не прошли проверку.' })
  @ApiResponse({ status: 404, description: 'Указанный трек не найден.' })
  create(
    @Body() dto: CreateEntryDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<DiaryEntry> {
    return this.entriesService.create(dto, request.userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить запись дневника' })
  @ApiResponse({ status: 200, description: 'Запись обновлена.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID или данные записи.' })
  @ApiResponse({ status: 404, description: 'Запись или указанный трек не найдены.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEntryDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<DiaryEntry> {
    return this.entriesService.update(id, dto, request.userId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Удалить запись дневника' })
  @ApiResponse({ status: 204, description: 'Запись удалена.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID записи.' })
  @ApiResponse({ status: 404, description: 'Запись не найдена.' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.entriesService.remove(id, request.userId);
  }
}