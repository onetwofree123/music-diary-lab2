import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../database/database.service.js';
import type { AuthUser } from '../auth/auth-user.interface.js';

interface ProfileRow extends QueryResultRow {
  id: string;
  name: string;
  email: string;
  bio: string;
}

function mapProfile(row: ProfileRow): AuthUser {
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
export class ProfileService {
  constructor(private readonly database: DatabaseService) {}

  async findOne(userId: number): Promise<AuthUser> {
    const { rows } = await this.database.query<ProfileRow>(
      'SELECT id, name, email, bio FROM users WHERE id = $1',
      [userId],
    );
    if (!rows[0]) {
      throw new NotFoundException('Аккаунт не найден');
    }
    return mapProfile(rows[0]);
  }

  async update(
    userId: number,
    profile: Pick<AuthUser, 'name' | 'email' | 'bio'>,
  ): Promise<AuthUser> {
    try {
      const { rows } = await this.database.query<ProfileRow>(
        `UPDATE users
         SET name = $2, email = $3, bio = $4
         WHERE id = $1
         RETURNING id, name, email, bio`,
        [
          userId,
          profile.name.trim(),
          profile.email.trim().toLowerCase(),
          profile.bio,
        ],
      );
      if (!rows[0]) {
        throw new NotFoundException('Аккаунт не найден');
      }

      return mapProfile(rows[0]);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException('Аккаунт с таким email уже существует');
      }
      throw error;
    }
  }
}
