import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTrackDto {
  @ApiProperty({ example: 'Тестовый трек' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Тестовый исполнитель' })
  @IsString()
  @IsNotEmpty()
  artist!: string;

  @ApiProperty({ type: [String], example: ['Rock'] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  genre!: string[];

  @ApiProperty({ example: '/assets/test.jpg' })
  @IsString()
  @IsNotEmpty()
  cover!: string;

  @ApiProperty({ example: 8.5 })
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0)
  @Max(10)
  rating!: number;

  @ApiProperty({ example: '3:30' })
  @IsString()
  @IsNotEmpty()
  duration!: string;

  @ApiProperty({ example: 'Тестовый альбом' })
  @IsString()
  @IsNotEmpty()
  album!: string;

  @ApiProperty({ example: '2024-01-15', format: 'date' })
  @IsDateString()
  releaseDate!: string;

  @ApiProperty({ example: 'Описание трека' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ required: false, enum: ['local', 'yandex', 'youtube'] })
  @IsOptional()
  @IsString()
  source?: 'local' | 'yandex' | 'youtube';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  sourceUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  yandexTrackId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  yandexAlbumId?: string;
}
