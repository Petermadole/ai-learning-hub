import { SignJWT, jwtVerify } from "jose";
import { hashSync, compareSync } from "bcryptjs";
import { cookies } from "next/headers";
import { getDb } from "./db";
import crypto from "crypto";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "local-dev-secret-change-in-production"
);
const COOKIE_NAME = "auth-token";

interface User {
  id: string;
  email: string;
  display_name: string | null;
}

export async function signUp(
  email: string,
  password: string
): Promise<{ user: User | null; error: string | null }> {
  const db = getDb();

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email);
  if (existing) {
    return { user: null, error: "User with this email already exists" };
  }

  const id = crypto.randomUUID();
  const passwordHash = hashSync(password, 10);

  db.prepare(
    "INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)"
  ).run(id, email, passwordHash);

  const user: User = { id, email, display_name: null };

  const token = await createToken(user);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return { user, error: null };
}

export async function signIn(
  email: string,
  password: string
): Promise<{ user: User | null; error: string | null }> {
  const db = getDb();

  const row = db
    .prepare("SELECT id, email, display_name, password_hash FROM users WHERE email = ?")
    .get(email) as { id: string; email: string; display_name: string | null; password_hash: string } | undefined;

  if (!row) {
    return { user: null, error: "Invalid email or password" };
  }

  if (!compareSync(password, row.password_hash)) {
    return { user: null, error: "Invalid email or password" };
  }

  const user: User = { id: row.id, email: row.email, display_name: row.display_name };

  const token = await createToken(user);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return { user, error: null };
}

export async function signOut(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      id: payload.sub as string,
      email: payload.email as string,
      display_name: (payload.display_name as string) || null,
    };
  } catch {
    return null;
  }
}

export function getUserFromToken(token: string): Promise<User | null> {
  return jwtVerify(token, JWT_SECRET)
    .then(({ payload }) => ({
      id: payload.sub as string,
      email: payload.email as string,
      display_name: (payload.display_name as string) || null,
    }))
    .catch(() => null);
}

async function createToken(user: User): Promise<string> {
  return new SignJWT({ email: user.email, display_name: user.display_name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}
