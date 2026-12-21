import { createHash, randomBytes } from 'node:crypto';
import type { Database } from 'bun:sqlite';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface UserRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  password_hash: string;
  created_at: string;
}

interface SessionUserRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

export type AuthErrorCode = 'EMAIL_TAKEN' | 'INVALID_CREDENTIALS';

export class AuthError extends Error {
  constructor(
    public readonly code: AuthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function toPublicUser(row: SessionUserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    createdAt: row.created_at,
  };
}

export interface AuthService {
  register(input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): Promise<PublicUser>;
  login(input: { email: string; password: string }): Promise<PublicUser>;
  createSession(userId: number): { token: string; maxAge: number };
  findUserBySessionToken(token: string): PublicUser | null;
  deleteSession(token: string): void;
}

export function createAuth(db: Database): AuthService {
  const insertUser = db.query<UserRow, [string, string, string, string]>(
    `INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?) RETURNING *`,
  );
  const selectUserByEmail = db.query<UserRow, [string]>('SELECT * FROM users WHERE email = ?');
  const insertSession = db.query<null, [string, number, number]>(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
  );
  const selectSessionUser = db.query<SessionUserRow, [string, number]>(
    `SELECT u.id, u.name, u.email, u.phone, u.created_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
  );
  const deleteSessionRow = db.query<null, [string]>('DELETE FROM sessions WHERE token_hash = ?');

  return {
    async register({ name, email, phone, password }) {
      if (selectUserByEmail.get(email)) {
        throw new AuthError('EMAIL_TAKEN', 'Пользователь с таким e-mail уже зарегистрирован.');
      }
      const passwordHash = await Bun.password.hash(password);
      let row: UserRow | null;
      try {
        row = insertUser.get(name, email, phone, passwordHash);
      } catch (error) {
        if (error instanceof Error && error.message.includes('UNIQUE')) {
          throw new AuthError('EMAIL_TAKEN', 'Пользователь с таким e-mail уже зарегистрирован.');
        }
        throw error;
      }
      if (!row) {
        throw new Error('Failed to create user');
      }
      return toPublicUser(row);
    },

    async login({ email, password }) {
      const row = selectUserByEmail.get(email);
      if (!row) {
        throw new AuthError('INVALID_CREDENTIALS', 'Неверный e-mail или пароль.');
      }
      const valid = await Bun.password.verify(password, row.password_hash);
      if (!valid) {
        throw new AuthError('INVALID_CREDENTIALS', 'Неверный e-mail или пароль.');
      }
      return toPublicUser(row);
    },

    createSession(userId) {
      const token = randomBytes(32).toString('base64url');
      const expiresAt = Date.now() + SESSION_TTL_MS;
      insertSession.run(hashToken(token), userId, expiresAt);
      return { token, maxAge: Math.floor(SESSION_TTL_MS / 1000) };
    },

    findUserBySessionToken(token) {
      if (token.length < 20 || token.length > 128) return null;
      const row = selectSessionUser.get(hashToken(token), Date.now());
      return row ? toPublicUser(row) : null;
    },

    deleteSession(token) {
      if (token.length === 0) return;
      deleteSessionRow.run(hashToken(token));
    },
  };
}
