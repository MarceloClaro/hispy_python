import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { createInvestigation } from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("investigations router", () => {
  it("should create an investigation", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.investigations.create({
      type: "osint",
      target: "test_user_123",
      data: { platform: "twitter", found: true },
    });

    expect(result).toEqual({ success: true });
  });

  it("should list user investigations", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a test investigation first
    await createInvestigation({
      userId: ctx.user!.id,
      type: "ip_tracking",
      target: "8.8.8.8",
      data: { city: "Mountain View", country: "US" },
    });

    const result = await caller.investigations.list({ limit: 10 });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("should filter investigations by type", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create different types of investigations
    await createInvestigation({
      userId: ctx.user!.id,
      type: "exif_analysis",
      target: "photo.jpg",
      data: { latitude: 40.7128, longitude: -74.0060 },
    });

    const result = await caller.investigations.listByType({ type: "exif_analysis" });

    expect(Array.isArray(result)).toBe(true);
    if (result.length > 0) {
      expect(result[0]?.type).toBe("exif_analysis");
    }
  });
});
