import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUrl, MaxLength } from 'class-validator';

export class ResolveYandexLinkDto {
  @ApiProperty({ example: 'https://music.yandex.ru/album/6217577/track/34454727' })
  @IsString()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  @MaxLength(500)
  url!: string;
}
