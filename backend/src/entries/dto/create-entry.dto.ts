import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateDiaryMemoryDto {
  @ApiProperty({ example: 'Кофейня у дома' })
  @IsString()
  place!: string;

  @ApiProperty({ example: 'Слушала альбом по дороге домой' })
  @IsString()
  description!: string;

  @ApiPropertyOptional({ example: '/assets/memory.jpg' })
  @IsOptional()
  @IsString()
  photo?: string;
}

export class CreateEntryDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  trackId!: number;

  @ApiProperty({ example: '2026-12-02', format: 'date' })
  @IsDateString()
  dateHeard!: string;

  @ApiProperty({ example: 8.5 })
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(1)
  @Max(10)
  rating!: number;

  @ApiProperty({ example: 'inspiration' })
  @IsString()
  @IsNotEmpty()
  emotion!: string;

  @ApiProperty({ example: 'Этот трек поднял мне настроение' })
  @IsString()
  @IsNotEmpty()
  notes!: string;

  @ApiPropertyOptional({ type: () => CreateDiaryMemoryDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateDiaryMemoryDto)
  memory?: CreateDiaryMemoryDto;
}

export class UpdateEntryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  trackId?: number;

  @ApiPropertyOptional({ example: '2026-12-02', format: 'date' })
  @IsOptional()
  @IsDateString()
  dateHeard?: string;

  @ApiPropertyOptional({ example: 8.5 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(1)
  @Max(10)
  rating?: number;

  @ApiPropertyOptional({ example: 'inspiration' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  emotion?: string;

  @ApiPropertyOptional({ example: 'Этот трек поднял мне настроение' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  notes?: string;

  @ApiPropertyOptional({ type: () => CreateDiaryMemoryDto, nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreateDiaryMemoryDto)
  memory?: CreateDiaryMemoryDto | null;
}