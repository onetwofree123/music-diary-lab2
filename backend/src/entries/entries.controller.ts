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
import { CreateEntryDto, UpdateEntryDto } from './dto/create-entry.dto.js';
import type { DiaryEntry } from './entry.interface.js';
import { EntriesService } from './entries.service.js';

@Controller('entries')
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  findAll(): DiaryEntry[] {
    return this.entriesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): DiaryEntry {
    return this.entriesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEntryDto): DiaryEntry {
    return this.entriesService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEntryDto,
  ): DiaryEntry {
    return this.entriesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.entriesService.remove(id);
  }
}