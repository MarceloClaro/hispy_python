import { int, mysqlEnum, mysqlTable, text, longtext, timestamp, varchar, json, boolean, datetime } from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Investigation history table - stores all OSINT, IP tracking, and EXIF analysis records
 */
export const investigations = mysqlTable("investigations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Foreign key to users table
  type: mysqlEnum("type", ["osint", "ip_tracking", "exif_analysis", "cpf"]).notNull(),
  target: varchar("target", { length: 512 }).notNull(), // Username, IP address, or filename
  data: json("data"), // Stores the full result data as JSON
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Investigation = typeof investigations.$inferSelect;
export type InsertInvestigation = typeof investigations.$inferInsert;

/**
 * Capture tokens table - stores unique authorization tokens for remote forensic capture
 */
export const captureTokens = mysqlTable("capture_tokens", {
  id: int("id").autoincrement().primaryKey(),
  token: varchar("token", { length: 64 }).notNull().unique(),
  userId: int("userId").notNull(), // Foreign key to users table
  targetName: varchar("targetName", { length: 255 }),
  targetPhone: varchar("targetPhone", { length: 20 }),
  isUsed: boolean("isUsed").default(false),
  usedAt: timestamp("usedAt"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CaptureToken = typeof captureTokens.$inferSelect;
export type InsertCaptureToken = typeof captureTokens.$inferInsert;

/**
 * Forensic captures table - stores complete forensic data collected from remote devices
 */
export const forensicCaptures = mysqlTable("forensic_captures", {
  id: int("id").autoincrement().primaryKey(),
  tokenId: int("tokenId").notNull(), // Foreign key to capture_tokens table
  userId: int("userId").notNull(), // Foreign key to users table (investigator)
  // Device metadata
  deviceInfo: json("deviceInfo"), // userAgent, platform, language, screen resolution
  // Network data
  ipAddress: varchar("ipAddress", { length: 45 }),
  // Location data
  latitude: varchar("latitude", { length: 20 }),
  longitude: varchar("longitude", { length: 20 }),
  gpsAccuracy: varchar("gpsAccuracy", { length: 20 }),
  // Media
  cameraImage: longtext("cameraImage"), // Base64 encoded photos (JSON array of 5 images)
  videoData: longtext("videoData"), // Base64 encoded video (10 seconds WebM)
  // Contacts
  contacts: json("contacts"), // Array of contact objects
  // Phone and Email
  phoneNumber: varchar("phoneNumber", { length: 20 }),
  emails: json("emails"), // Array of email addresses configured on device
  // Browser data
  browserPasswords: json("browserPasswords"), // Saved passwords from browser
  browserHistory: json("browserHistory"), // Browser history entries
  // Metadata
  capturedAt: timestamp("capturedAt").defaultNow().notNull(),
  consentGiven: boolean("consentGiven").default(false),
  // Sherlock Analysis Cache
  sherlockCache: json("sherlockCache"), // Cache da análise dos 15 agentes
  sherlockAnalyzedAt: timestamp("sherlockAnalyzedAt"), // Timestamp da última análise
});

export type ForensicCapture = typeof forensicCaptures.$inferSelect;
export type InsertForensicCapture = typeof forensicCaptures.$inferInsert;