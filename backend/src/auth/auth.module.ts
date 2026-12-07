import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { ProfileController } from '../profile/profile.controller.js';
import { ProfileService } from '../profile/profile.service.js';

@Module({
  controllers: [AuthController, ProfileController],
  providers: [AuthService, AuthGuard, ProfileService],
  exports: [AuthGuard],
})
export class AuthModule {}
