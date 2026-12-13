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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { CreateCollectionItemDto } from './dto/create-collection-item.dto.js';
import type { CollectionItem } from './collection.interface.js';
import { CollectionService } from './collection.service.js';

@Controller('collection')
@UseGuards(AuthGuard)
@ApiBearerAuth()
@ApiTags('Коллекция')
export class CollectionController {
  constructor(private readonly collectionService: CollectionService) {}

  @Get()
  @ApiOperation({ summary: 'Получить личную коллекцию' })
  @ApiResponse({ status: 200, description: 'Коллекция получена.' })
  findAll(@Req() request: AuthenticatedRequest): Promise<CollectionItem[]> {
    return this.collectionService.findAll(request.userId);
  }

  @Post()
  @ApiOperation({ summary: 'Добавить трек в личную коллекцию' })
  @ApiResponse({ status: 201, description: 'Трек добавлен в коллекцию.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID трека.' })
  @ApiResponse({ status: 404, description: 'Трек не найден.' })
  @ApiResponse({ status: 409, description: 'Трек уже находится в коллекции.' })
  create(
    @Body() dto: CreateCollectionItemDto,
    @Req() request: AuthenticatedRequest,
  ): Promise<CollectionItem> {
    return this.collectionService.create(dto, request.userId);
  }

  @Delete(':trackId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Удалить трек из личной коллекции' })
  @ApiResponse({ status: 204, description: 'Трек удалён из коллекции.' })
  @ApiResponse({ status: 400, description: 'Некорректный ID трека.' })
  @ApiResponse({ status: 404, description: 'Трек не найден в коллекции.' })
  remove(
    @Param('trackId', ParseIntPipe) trackId: number,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    return this.collectionService.remove(trackId, request.userId);
  }
}
