import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { verifyAccessToken } from './token.js';

export interface AuthenticatedRequest extends Request {
  userId: number;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Требуется войти в аккаунт');
    }

    const secret = this.config.get<string>('JWT_SECRET');
    if (!secret || Buffer.byteLength(secret) < 32) {
      throw new Error('JWT_SECRET must contain at least 32 bytes');
    }

    const userId = verifyAccessToken(authorization.slice(7), secret);
    if (userId === null) {
      throw new UnauthorizedException('Сессия истекла или недействительна');
    }

    request.userId = userId;
    return true;
  }
}
