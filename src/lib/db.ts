import { randomUUID } from "node:crypto";

import { d1Execute, d1Query, isD1Configured } from "@/lib/d1";
import { hashSecret, verifySecret } from "@/lib/security";

export type AuthProvider = "credentials" | "google";

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string | null;
  provider: AuthProvider;
  createdAt: string;
};

type StudentCode = {
  id: string;
  userEmail: string;
  codeHash: string;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
};

type AccessGrant = {
  userId: string;
  codeId: string;
  grantedAt: string;
  grantExpiresAt: string;
};

type CodeAttempt = {
  userId: string;
  failedCount: number;
  lockUntil: string | null;
  updatedAt: string;
};

type MemoryState = {
  users: AppUser[];
  codes: StudentCode[];
  grants: AccessGrant[];
  attempts: CodeAttempt[];
};

type UserRow = {
  id: string;
  email: string;
  name: string | null;
  password_hash: string | null;
  provider: AuthProvider;
  created_at: string;
};

type StudentCodeRow = {
  id: string;
  user_email: string;
  code_hash: string;
  expires_at: string;
  is_active: number;
  created_at: string;
};

type AccessGrantRow = {
  user_id: string;
  code_id: string;
  granted_at: string;
  grant_expires_at: string;
};

type CodeAttemptRow = {
  user_id: string;
  failed_count: number;
  lock_until: string | null;
  updated_at: string;
};

type RegisterFailedAttemptResult = {
  remainingAttempts: number;
  lockedUntil: string | null;
};

type VerifyCodeSuccess = {
  ok: true;
  expiresAt: string;
};

type VerifyCodeFailureReason = "locked" | "no-code" | "expired" | "invalid";

type VerifyCodeFailure = {
  ok: false;
  reason: VerifyCodeFailureReason;
  remainingAttempts?: number;
  lockedUntil?: string;
};

export type VerifyCodeResult = VerifyCodeSuccess | VerifyCodeFailure;

const MAX_CODE_ATTEMPTS = Number(process.env.MAX_CODE_ATTEMPTS ?? 5);
const CODE_LOCK_MINUTES = Number(process.env.CODE_LOCK_MINUTES ?? 15);
const ENABLE_DEMO_SEED = process.env.ENABLE_DEMO_SEED !== "false";

const DEMO_STUDENT = {
  userId: "demo-student-user",
  codeId: "demo-student-code",
  email: "student.demo@moghni-math.com",
  name: "طالب تجريبي",
  passwordHash: "$2b$12$f6UU16TP4LeWSEMD0rjCh.29gHWPikhNdivKsVhszpzMKXNm6nYvW",
  codeHash: "$2b$12$N/oCmaiEekKW8WK3.F97y.lKZ0NnBwE6dvkCOmAzK/ETnaqVZlMja",
  expiresAt: "2030-12-31T23:59:59.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
} as const;

const SCHEMA_STATEMENTS = [
  `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT,
    password_hash TEXT,
    provider TEXT NOT NULL DEFAULT 'credentials',
    created_at TEXT NOT NULL
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS student_codes (
    id TEXT PRIMARY KEY,
    user_email TEXT NOT NULL UNIQUE,
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS access_grants (
    user_id TEXT PRIMARY KEY,
    code_id TEXT NOT NULL,
    granted_at TEXT NOT NULL,
    grant_expires_at TEXT NOT NULL
  );
  `,
  `
  CREATE TABLE IF NOT EXISTS code_attempts (
    user_id TEXT PRIMARY KEY,
    failed_count INTEGER NOT NULL DEFAULT 0,
    lock_until TEXT,
    updated_at TEXT NOT NULL
  );
  `,
];

const globalForMemory = globalThis as typeof globalThis & {
  __mathPlatformMemory?: MemoryState;
  __mathPlatformSchemaReady?: boolean;
};

function createInitialMemoryState(): MemoryState {
  if (!ENABLE_DEMO_SEED) {
    return {
      users: [],
      codes: [],
      grants: [],
      attempts: [],
    };
  }

  return {
    users: [
      {
        id: DEMO_STUDENT.userId,
        email: DEMO_STUDENT.email,
        name: DEMO_STUDENT.name,
        passwordHash: DEMO_STUDENT.passwordHash,
        provider: "credentials",
        createdAt: DEMO_STUDENT.createdAt,
      },
    ],
    codes: [
      {
        id: DEMO_STUDENT.codeId,
        userEmail: DEMO_STUDENT.email,
        codeHash: DEMO_STUDENT.codeHash,
        expiresAt: DEMO_STUDENT.expiresAt,
        isActive: true,
        createdAt: DEMO_STUDENT.createdAt,
      },
    ],
    grants: [],
    attempts: [],
  };
}

const memoryState: MemoryState =
  globalForMemory.__mathPlatformMemory ?? {
    ...createInitialMemoryState(),
  };

globalForMemory.__mathPlatformMemory = memoryState;

function ensureDemoSeedInMemory() {
  if (!ENABLE_DEMO_SEED) {
    return;
  }

  const existingUserIndex = memoryState.users.findIndex(
    (user) => user.email === DEMO_STUDENT.email,
  );
  const demoUser: AppUser = {
    id: DEMO_STUDENT.userId,
    email: DEMO_STUDENT.email,
    name: DEMO_STUDENT.name,
    passwordHash: DEMO_STUDENT.passwordHash,
    provider: "credentials",
    createdAt: DEMO_STUDENT.createdAt,
  };

  if (existingUserIndex === -1) {
    memoryState.users.push(demoUser);
  } else {
    memoryState.users[existingUserIndex] = demoUser;
  }

  const existingCodeIndex = memoryState.codes.findIndex(
    (code) => code.userEmail === DEMO_STUDENT.email,
  );
  const demoCode: StudentCode = {
    id: DEMO_STUDENT.codeId,
    userEmail: DEMO_STUDENT.email,
    codeHash: DEMO_STUDENT.codeHash,
    expiresAt: DEMO_STUDENT.expiresAt,
    isActive: true,
    createdAt: DEMO_STUDENT.createdAt,
  };

  if (existingCodeIndex === -1) {
    memoryState.codes.push(demoCode);
  } else {
    memoryState.codes[existingCodeIndex] = demoCode;
  }
}

ensureDemoSeedInMemory();

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function nowIso() {
  return new Date().toISOString();
}

function isInFuture(isoDate: string) {
  return new Date(isoDate).getTime() > Date.now();
}

async function ensureSchema() {
  if (!isD1Configured || globalForMemory.__mathPlatformSchemaReady) {
    return;
  }

  for (const statement of SCHEMA_STATEMENTS) {
    await d1Execute(statement);
  }

  globalForMemory.__mathPlatformSchemaReady = true;
}

function mapUserRow(row: UserRow): AppUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.password_hash,
    provider: row.provider,
    createdAt: row.created_at,
  };
}

function mapStudentCodeRow(row: StudentCodeRow): StudentCode {
  return {
    id: row.id,
    userEmail: row.user_email,
    codeHash: row.code_hash,
    expiresAt: row.expires_at,
    isActive: row.is_active === 1,
    createdAt: row.created_at,
  };
}

function mapAccessGrantRow(row: AccessGrantRow): AccessGrant {
  return {
    userId: row.user_id,
    codeId: row.code_id,
    grantedAt: row.granted_at,
    grantExpiresAt: row.grant_expires_at,
  };
}

function mapAttemptRow(row: CodeAttemptRow): CodeAttempt {
  return {
    userId: row.user_id,
    failedCount: row.failed_count,
    lockUntil: row.lock_until,
    updatedAt: row.updated_at,
  };
}

export async function findUserByEmail(email: string) {
  const normalized = normalizeEmail(email);

  if (isD1Configured) {
    await ensureSchema();

    const rows = await d1Query<UserRow>(
      "SELECT id, email, name, password_hash, provider, created_at FROM users WHERE email = ? LIMIT 1",
      [normalized],
    );

    const user = rows[0];
    if (user) {
      return mapUserRow(user);
    }

    if (ENABLE_DEMO_SEED && normalized === DEMO_STUDENT.email) {
      return {
        id: DEMO_STUDENT.userId,
        email: DEMO_STUDENT.email,
        name: DEMO_STUDENT.name,
        passwordHash: DEMO_STUDENT.passwordHash,
        provider: "credentials",
        createdAt: DEMO_STUDENT.createdAt,
      };
    }

    return null;
  }

  return memoryState.users.find((user) => user.email === normalized) ?? null;
}

export async function findUserById(userId: string) {
  if (isD1Configured) {
    await ensureSchema();

    const rows = await d1Query<UserRow>(
      "SELECT id, email, name, password_hash, provider, created_at FROM users WHERE id = ? LIMIT 1",
      [userId],
    );

    const user = rows[0];
    return user ? mapUserRow(user) : null;
  }

  return memoryState.users.find((user) => user.id === userId) ?? null;
}

export async function createCredentialUser(input: {
  email: string;
  name: string;
  password: string;
}) {
  const email = normalizeEmail(input.email);
  const existing = await findUserByEmail(email);

  if (existing) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  const user: AppUser = {
    id: randomUUID(),
    email,
    name: input.name.trim() || null,
    passwordHash: await hashSecret(input.password),
    provider: "credentials",
    createdAt: nowIso(),
  };

  if (isD1Configured) {
    await ensureSchema();

    await d1Execute(
      `
      INSERT INTO users (id, email, name, password_hash, provider, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        user.id,
        user.email,
        user.name,
        user.passwordHash,
        user.provider,
        user.createdAt,
      ],
    );

    return user;
  }

  memoryState.users.push(user);
  return user;
}

export async function upsertGoogleUser(input: {
  email: string;
  name: string | null;
}) {
  const email = normalizeEmail(input.email);
  const existing = await findUserByEmail(email);

  if (existing) {
    return existing;
  }

  const user: AppUser = {
    id: randomUUID(),
    email,
    name: input.name,
    passwordHash: null,
    provider: "google",
    createdAt: nowIso(),
  };

  if (isD1Configured) {
    await ensureSchema();

    await d1Execute(
      `
      INSERT INTO users (id, email, name, password_hash, provider, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        user.id,
        user.email,
        user.name,
        user.passwordHash,
        user.provider,
        user.createdAt,
      ],
    );

    return user;
  }

  memoryState.users.push(user);
  return user;
}

export async function validateCredentialUser(email: string, password: string) {
  const user = await findUserByEmail(email);

  if (!user?.passwordHash) {
    return null;
  }

  const valid = await verifySecret(password, user.passwordHash);
  return valid ? user : null;
}

export async function setStudentAccessCode(input: {
  email: string;
  code: string;
  expiresAt: string;
}) {
  const userEmail = normalizeEmail(input.email);
  const codeHash = await hashSecret(input.code.trim());
  const codeId = randomUUID();
  const createdAt = nowIso();

  if (isD1Configured) {
    await ensureSchema();

    await d1Execute(
      `
      INSERT INTO student_codes (id, user_email, code_hash, expires_at, is_active, created_at)
      VALUES (?, ?, ?, ?, 1, ?)
      ON CONFLICT(user_email)
      DO UPDATE SET
        id = excluded.id,
        code_hash = excluded.code_hash,
        expires_at = excluded.expires_at,
        is_active = 1,
        created_at = excluded.created_at
      `,
      [codeId, userEmail, codeHash, input.expiresAt, createdAt],
    );

    return;
  }

  const existingIndex = memoryState.codes.findIndex((code) => code.userEmail === userEmail);
  const codeRecord: StudentCode = {
    id: codeId,
    userEmail,
    codeHash,
    expiresAt: input.expiresAt,
    isActive: true,
    createdAt,
  };

  if (existingIndex === -1) {
    memoryState.codes.push(codeRecord);
  } else {
    memoryState.codes[existingIndex] = codeRecord;
  }
}

async function getStudentCodeByEmail(email: string) {
  const normalized = normalizeEmail(email);

  if (isD1Configured) {
    await ensureSchema();

    const rows = await d1Query<StudentCodeRow>(
      `
      SELECT id, user_email, code_hash, expires_at, is_active, created_at
      FROM student_codes
      WHERE user_email = ?
      LIMIT 1
      `,
      [normalized],
    );

    const record = rows[0];
    if (record) {
      return mapStudentCodeRow(record);
    }

    if (ENABLE_DEMO_SEED && normalized === DEMO_STUDENT.email) {
      return {
        id: DEMO_STUDENT.codeId,
        userEmail: DEMO_STUDENT.email,
        codeHash: DEMO_STUDENT.codeHash,
        expiresAt: DEMO_STUDENT.expiresAt,
        isActive: true,
        createdAt: DEMO_STUDENT.createdAt,
      };
    }

    return null;
  }

  return memoryState.codes.find((code) => code.userEmail === normalized) ?? null;
}

async function getCodeAttempt(userId: string) {
  if (isD1Configured) {
    await ensureSchema();

    const rows = await d1Query<CodeAttemptRow>(
      "SELECT user_id, failed_count, lock_until, updated_at FROM code_attempts WHERE user_id = ? LIMIT 1",
      [userId],
    );

    const row = rows[0];
    return row ? mapAttemptRow(row) : null;
  }

  return memoryState.attempts.find((attempt) => attempt.userId === userId) ?? null;
}

async function clearCodeAttempt(userId: string) {
  if (isD1Configured) {
    await ensureSchema();
    await d1Execute("DELETE FROM code_attempts WHERE user_id = ?", [userId]);
    return;
  }

  memoryState.attempts = memoryState.attempts.filter((attempt) => attempt.userId !== userId);
}

async function registerFailedAttempt(userId: string): Promise<RegisterFailedAttemptResult> {
  const existing = await getCodeAttempt(userId);
  const nextCount = (existing?.failedCount ?? 0) + 1;
  const updatedAt = nowIso();

  let failedCount = nextCount;
  let lockUntil: string | null = null;

  if (nextCount >= MAX_CODE_ATTEMPTS) {
    failedCount = 0;
    lockUntil = new Date(
      Date.now() + CODE_LOCK_MINUTES * 60 * 1000,
    ).toISOString();
  }

  if (isD1Configured) {
    await ensureSchema();

    await d1Execute(
      `
      INSERT INTO code_attempts (user_id, failed_count, lock_until, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id)
      DO UPDATE SET
        failed_count = excluded.failed_count,
        lock_until = excluded.lock_until,
        updated_at = excluded.updated_at
      `,
      [userId, failedCount, lockUntil, updatedAt],
    );
  } else {
    const record: CodeAttempt = {
      userId,
      failedCount,
      lockUntil,
      updatedAt,
    };

    const existingIndex = memoryState.attempts.findIndex((attempt) => attempt.userId === userId);

    if (existingIndex === -1) {
      memoryState.attempts.push(record);
    } else {
      memoryState.attempts[existingIndex] = record;
    }
  }

  return {
    remainingAttempts: lockUntil ? 0 : Math.max(MAX_CODE_ATTEMPTS - nextCount, 0),
    lockedUntil: lockUntil,
  };
}

async function saveAccessGrant(input: {
  userId: string;
  codeId: string;
  expiresAt: string;
}) {
  const grantedAt = nowIso();

  if (isD1Configured) {
    await ensureSchema();

    await d1Execute(
      `
      INSERT INTO access_grants (user_id, code_id, granted_at, grant_expires_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id)
      DO UPDATE SET
        code_id = excluded.code_id,
        granted_at = excluded.granted_at,
        grant_expires_at = excluded.grant_expires_at
      `,
      [input.userId, input.codeId, grantedAt, input.expiresAt],
    );

    return;
  }

  const record: AccessGrant = {
    userId: input.userId,
    codeId: input.codeId,
    grantedAt,
    grantExpiresAt: input.expiresAt,
  };

  const existingIndex = memoryState.grants.findIndex((grant) => grant.userId === input.userId);

  if (existingIndex === -1) {
    memoryState.grants.push(record);
  } else {
    memoryState.grants[existingIndex] = record;
  }
}

async function getActiveGrant(userId: string) {
  if (isD1Configured) {
    await ensureSchema();

    const rows = await d1Query<AccessGrantRow>(
      `
      SELECT user_id, code_id, granted_at, grant_expires_at
      FROM access_grants
      WHERE user_id = ?
      LIMIT 1
      `,
      [userId],
    );

    const row = rows[0];
    if (!row) {
      return null;
    }

    const grant = mapAccessGrantRow(row);
    return isInFuture(grant.grantExpiresAt) ? grant : null;
  }

  const grant = memoryState.grants.find((entry) => entry.userId === userId) ?? null;
  if (!grant) {
    return null;
  }

  return isInFuture(grant.grantExpiresAt) ? grant : null;
}

export async function hasActiveGrant(userId: string) {
  const grant = await getActiveGrant(userId);
  return Boolean(grant);
}

export async function verifyStudentCode(input: {
  userId: string;
  userEmail: string;
  code: string;
}): Promise<VerifyCodeResult> {
  const currentAttempt = await getCodeAttempt(input.userId);

  if (currentAttempt?.lockUntil && isInFuture(currentAttempt.lockUntil)) {
    return {
      ok: false,
      reason: "locked",
      lockedUntil: currentAttempt.lockUntil,
    };
  }

  const studentCode = await getStudentCodeByEmail(input.userEmail);

  if (!studentCode || !studentCode.isActive) {
    return {
      ok: false,
      reason: "no-code",
    };
  }

  if (!isInFuture(studentCode.expiresAt)) {
    return {
      ok: false,
      reason: "expired",
    };
  }

  const isCodeValid = await verifySecret(input.code.trim(), studentCode.codeHash);

  if (!isCodeValid) {
    const failedResult = await registerFailedAttempt(input.userId);

    if (failedResult.lockedUntil) {
      return {
        ok: false,
        reason: "locked",
        lockedUntil: failedResult.lockedUntil,
      };
    }

    return {
      ok: false,
      reason: "invalid",
      remainingAttempts: failedResult.remainingAttempts,
    };
  }

  await clearCodeAttempt(input.userId);
  await saveAccessGrant({
    userId: input.userId,
    codeId: studentCode.id,
    expiresAt: studentCode.expiresAt,
  });

  return {
    ok: true,
    expiresAt: studentCode.expiresAt,
  };
}
