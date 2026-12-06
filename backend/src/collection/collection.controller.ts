import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateCollectionItemDto } from './dto/create-collection-item.dto.js';
import type { CollectionItem } from './collection.interface.js';
import { CollectionService } from './collection.service.js';

@Controller('collection')
@ApiTags('Коллекция')
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Get()
  @ApiOperation({ summary: 'Получить личную коллекцию' })
  @ApiResponse({ status: 200, description: 'Коллекция получена.' })
  findAll(): Promise<CollectionItem[]> {
    return this.collectionService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Добавить трек в личную коллекцию' })
  @ApiResponse({ status: 201, description: 'Трек добавлен в коллекцию.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID трека.' })
  @ApiResponse({ status: 404, description: 'Трек не найден.' })
  @ApiResponse({ status: 409, description: 'Трек уже находится в коллекции.' })
  create(@Body() dto: CreateCollectionItemDto): Promise<CollectionItem> {
    return this.collectionService.create(dto);
  }

  @Delete(':trackId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Удалить трек из личной коллекции' })
  @ApiResponse({ status: 204, description: 'Трек удалён из коллекции.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID трека.' })
  @ApiResponse({ status: 404, description: 'Трек не найден в коллекции.' })
  remove(@Param('trackId', ParseIntPipe) trackId: number): Promise<void> {
    return this.collectionService.remove(trackId);
  }
}
