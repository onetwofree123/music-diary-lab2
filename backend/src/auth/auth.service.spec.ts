import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../database/database.service.js';
import { AuthService } from './auth.service.js';
import { verifyAccessToken } from './token.js';

const secret = 'a-test-secret-that-is-long-enough-to-sign-tokens';
const databaseMock = {
  query: vi.fn(),
  transaction: vi.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    databaseMock.query.mockReset();
    databaseMock.transaction.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DatabaseService, useValue: databaseMock },
        { provide: ConfigService, useValue: { get: () => secret } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('creates an account, hashes its password, and assigns legacy personal data', async () => {
    const clientQuery = vi.fn()
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ exists: false }] })
      .mockResolvedValueOnce({
        rows: [{
          id: '12',
          name: 'Алина',
          email: 'alina@example.com',
          bio: '',
        }],
      })
      .mockResolvedValueOnce({ rowCount: 2 })
      .mockResolvedValueOnce({ rowCount: 4 });

    databaseMock.transaction.mockImplementation((work) => work({
      query: clientQuery,
    }));

    const result = await service.register({
      name: ' Алина ',
      email: 'ALINA@example.com',
      password: 'a-secure-password',
    });

    expect(result.user).toEqual({
      id: 12,
      name: 'Алина',
      email: 'alina@example.com',
      bio: '',
    });
    expect(verifyAccessToken(result.accessToken, secret)).toBe(12);
    expect(clientQuery.mock.calls[2][1][2]).not.toBe('a-secure-password');
    expect(clientQuery.mock.calls[3][0]).toContain(
      'UPDATE diary_entries SET user_id = $1 WHERE user_id IS NULL',
    );
    expect(clientQuery.mock.calls[4][0]).toContain(
      'UPDATE collection_items SET user_id = $1 WHERE user_id IS NULL',
    );
  });
});
