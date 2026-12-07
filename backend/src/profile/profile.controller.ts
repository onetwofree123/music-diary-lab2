import {
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard, type AuthenticatedRequest } from '../auth/auth.guard.js';
import { ProfileService } from './profile.service.js';

class UpdateProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MaxLength(2000)
  bio!: string;
}

@Controller('profile')
@UseGuards(AuthGuard)
@ApiBearerAuth()
@ApiTags('Профиль')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Получить свой профиль' })
  findOne(@Req() request: AuthenticatedRequest) {
    return this.profileService.findOne(request.userId);
  }

  @Patch()
  @ApiOperation({ summary: 'Обновить свой профиль' })
  update(
    @Req() request: AuthenticatedRequest,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profileService.update(request.userId, dto);
  }
}
