import { getDb } from "./db";
import { captureTokens, forensicCaptures } from "../drizzle/schema";
import type { InsertCaptureToken, InsertForensicCapture } from "../drizzle/schema";
import { eq, and, lt, sql as drizzleSql } from "drizzle-orm";
import { nanoid } from "nanoid";

/**
 * Generate a unique capture token for remote forensic data collection
 */
export async function createCaptureToken(
  userId: number,
  targetName?: string,
  targetPhone?: string,
  expiresInHours: number = 24
): Promise<{ token: string; id: number; expiresAt: Date }> {
  const token = nanoid(32); // Generate secure random token
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + expiresInHours);

  const newToken: InsertCaptureToken = {
    token,
    userId,
    targetName,
    targetPhone,
    expiresAt,
    isUsed: false,
  };

  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(captureTokens).values(newToken);
  const insertId = (result as any)[0]?.insertId || 0;
  
  return {
    token,
    id: Number(insertId),
    expiresAt,
  };
}

/**
 * Validate a capture token (check if exists, not used, and not expired)
 */
export async function validateCaptureToken(token: string): Promise<{
  valid: boolean;
  tokenId?: number;
  userId?: number;
  error?: string;
}> {
  const db = await getDb();
  if (!db) return { valid: false, error: "Database not available" };
  
  const tokenRecord = await db
    .select()
    .from(captureTokens)
    .where(eq(captureTokens.token, token))
    .limit(1);

  if (tokenRecord.length === 0) {
    return { valid: false, error: "Token não encontrado" };
  }

  const record = tokenRecord[0];

  if (record.isUsed) {
    return { valid: false, error: "Token já foi utilizado" };
  }

  if (new Date() > new Date(record.expiresAt)) {
    return { valid: false, error: "Token expirado" };
  }

  return {
    valid: true,
    tokenId: record.id,
    userId: record.userId,
  };
}

/**
 * Mark a token as used
 */
export async function markTokenAsUsed(tokenId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(captureTokens)
    .set({
      isUsed: true,
      usedAt: new Date(),
    })
    .where(eq(captureTokens.id, tokenId));
}

/**
 * Save forensic capture data to database
 */
export async function saveForensicCapture(
  tokenId: number,
  userId: number,
  data: {
    deviceInfo?: any;
    ipAddress?: string;
    latitude?: string;
    longitude?: string;
    gpsAccuracy?: string;
    cameraImage?: string;
    videoData?: string;
    contacts?: any[];
    phoneNumber?: string;
    emails?: string[];
    browserPasswords?: any[];
    browserHistory?: any[];
    consentGiven: boolean;
  }
): Promise<number> {
  const capture: InsertForensicCapture = {
    tokenId,
    userId,
    deviceInfo: data.deviceInfo,
    ipAddress: data.ipAddress,
    latitude: data.latitude,
    longitude: data.longitude,
    gpsAccuracy: data.gpsAccuracy,
    cameraImage: data.cameraImage,
    videoData: data.videoData,
    contacts: data.contacts,
    phoneNumber: data.phoneNumber,
    emails: data.emails,
    browserPasswords: data.browserPasswords,
    browserHistory: data.browserHistory,
    consentGiven: data.consentGiven,
  };

  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(forensicCaptures).values(capture);
  const insertId = (result as any)[0]?.insertId || 0;
  return Number(insertId);
}

/**
 * Get all capture tokens for a user
 */
export async function getUserCaptureTokens(userId: number): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(captureTokens)
    .where(eq(captureTokens.userId, userId))
    .orderBy(captureTokens.createdAt);
}

/**
 * Get all forensic captures for a user
 */
export async function getUserForensicCaptures(userId: number, limit: number = 50): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(forensicCaptures)
    .where(eq(forensicCaptures.userId, userId))
    .orderBy(forensicCaptures.capturedAt)
    .limit(limit);
}

/**
 * Get forensic capture by token ID
 */
export async function getForensicCaptureByToken(tokenId: number): Promise<any | null> {
  const db = await getDb();
  if (!db) return null;
  
  const captures = await db
    .select()
    .from(forensicCaptures)
    .where(eq(forensicCaptures.tokenId, tokenId))
    .limit(1);

  return captures.length > 0 ? captures[0] : null;
}

/**
 * Delete expired tokens (cleanup function)
 */
export async function deleteExpiredTokens(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const now = new Date();
  const result = await db
    .delete(captureTokens)
    .where(
      and(
        eq(captureTokens.isUsed, false),
        lt(captureTokens.expiresAt, now)
      )
    );

  const rowsAffected = (result as any)[0]?.affectedRows || 0;
  return rowsAffected;
}
