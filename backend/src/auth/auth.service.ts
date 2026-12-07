import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import type { AuthUser } from './auth-user.interface.js';
import { hashPassword, verifyPassword } from './password.js';
import { createAccessToken } from './token.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

interface UserRow extends QueryResultRow {
  id: string;
  name: string;
  email: string;
  bio: string;
  password_hash: string;
}

interface PublicUserRow extends QueryResultRow {
  id: string;
  name: string;
  email: string;
  bio: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

function mapUser(row: PublicUserRow): AuthUser {
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    bio: row.bio,
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === '23505'
  );
}

@Injectable()
export class AuthService {
  constructor(
    private readonly database: DatabaseService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const secret = this.getJwtSecret();
    const name = dto.name.trim();
    const email = dto.email.trim().toLowerCase();
    if (!name) {
      throw new BadRequestException('Имя не может быть пустым');
    }

    const passwordHash = await hashPassword(dto.password);

    try {
      const user = await this.database.transaction(async (client) => {
        await client.query('SELECT pg_advisory_xact_lock($1)', [728194103]);

        const existingUsers = await client.query<{ exists: boolean }>(
          'SELECT EXISTS (SELECT 1 FROM users) AS exists',
        );
        const isFirstUser = !existingUsers.rows[0].exists;

        const inserted = await client.query<PublicUserRow>(
          `INSERT INTO users (name, email, password_hash)
           VALUES ($1, $2, $3)
           RETURNING id, name, email, bio`,
          [name, email, passwordHash],
        );
        const createdUser = mapUser(inserted.rows[0]);

        if (isFirstUser) {
          await client.query(
            'UPDATE diary_entries SET user_id = $1 WHERE user_id IS NULL',
            [createdUser.id],
          );
          await client.query(
            'UPDATE collection_items SET user_id = $1 WHERE user_id IS NULL',
            [createdUser.id],
          );
        }

        return createdUser;
      });

      return this.createAuthResponse(user, secret);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Аккаунт с таким email уже существует');
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const secret = this.getJwtSecret();
    const { rows } = await this.database.query<UserRow>(
      `SELECT id, name, email, bio, password_hash
       FROM users
       WHERE email = $1`,
      [dto.email.trim().toLowerCase()],
    );
    const row = rows[0];
    if (!row || !(await verifyPassword(dto.password, row.password_hash))) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    return this.createAuthResponse(mapUser(row), secret);
  }

  async findUser(userId: number): Promise<AuthUser> {
    const { rows } = await this.database.query<PublicUserRow>(
      'SELECT id, name, email, bio FROM users WHERE id = $1',
      [userId],
    );
    if (!rows[0]) {
      throw new UnauthorizedException('Аккаунт не найден');
    }
    return mapUser(rows[0]);
  }

  private getJwtSecret(): string {
    const secret = this.config.get<string>('JWT_SECRET');
    if (!secret || Buffer.byteLength(secret) < 32) {
      throw new Error('JWT_SECRET must contain at least 32 bytes');
    }
    return secret;
  }

  private createAuthResponse(user: AuthUser, secret: string): AuthResponse {
    return {
      accessToken: createAccessToken(user.id, secret),
      user,
    };
  }
}
