import { betterAuth } from 'better-auth';
import { createAuthMiddleware } from 'better-auth/api';
import { dash } from '@better-auth/infra';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import { Kysely, SqliteDialect } from 'kysely';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

// Create Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const sqlite = new Database('./better-auth.db');
const db = new Kysely({
  dialect: new SqliteDialect({ database: sqlite }),
});

const initializeBetterAuthDatabase = () => {
  const statements = [
    `CREATE TABLE IF NOT EXISTS "user" (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      emailVerified INTEGER NOT NULL DEFAULT 0,
      image TEXT,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS session (
      id TEXT PRIMARY KEY,
      expiresAt DATETIME NOT NULL,
      token TEXT NOT NULL UNIQUE,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      ipAddress TEXT,
      userAgent TEXT,
      userId TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES "user"(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS account (
      id TEXT PRIMARY KEY,
      accountId TEXT NOT NULL,
      providerId TEXT NOT NULL,
      userId TEXT NOT NULL,
      accessToken TEXT,
      refreshToken TEXT,
      idToken TEXT,
      accessTokenExpiresAt DATETIME,
      refreshTokenExpiresAt DATETIME,
      scope TEXT,
      password TEXT,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES "user"(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS verification (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      value TEXT NOT NULL,
      expiresAt DATETIME NOT NULL,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE INDEX IF NOT EXISTS idx_session_user_id ON session (userId)`,
    `CREATE INDEX IF NOT EXISTS idx_account_user_id ON account (userId)`,
    `CREATE INDEX IF NOT EXISTS idx_verification_identifier ON verification (identifier)`,
  ];

  for (const statement of statements) {
    sqlite.exec(statement);
  }
};

initializeBetterAuthDatabase();

const betterAuthSecret = process.env.BETTER_AUTH_SECRET || 'talk2school-super-secure-secret-32-chars-min';
const betterAuthBaseUrl = process.env.BETTER_AUTH_URL || process.env.CLIENT_URL || 'http://localhost:5000';

export const auth = betterAuth({
  basePath: '/api/auth',
  baseURL: betterAuthBaseUrl,
  secret: betterAuthSecret,
  trustedOrigins: [process.env.CLIENT_URL || 'http://localhost:3000', betterAuthBaseUrl],
  database: {
    db,
    type: 'sqlite',
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    minPasswordLength: 8,
  },
  plugins: [
    dash({
      apiKey: process.env.BETTER_AUTH_API_KEY || '',
    }),
  ],
});

export const authMiddleware = createAuthMiddleware(async (ctx) => {
  const session = await auth.api.getSession({ headers: ctx.request.headers });
  ctx.context.session = session;
});
