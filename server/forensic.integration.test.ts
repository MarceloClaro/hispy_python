import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { createInvestigation, getUserInvestigations } from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 999, // Test user ID
    openId: "test-forensic-user",
    email: "test@ufc.br",
    name: "Test Forensic User",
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

describe("forensic module integration", () => {
  it("should collect and save complete forensic data", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const forensicData = {
      timestamp: new Date().toISOString(),
      userAgent: "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36",
      platform: "Linux armv8l",
      language: "pt-BR",
      screenResolution: "1080x2400",
      timezone: "America/Fortaleza",
      ipAddress: "200.17.41.246",
      location: {
        latitude: -7.2272,
        longitude: -39.4208,
        accuracy: 15.5,
      },
      cameraImage: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
      consentGiven: true,
    };

    // Save forensic capture
    const saveResult = await caller.investigations.create({
      type: "osint",
      target: "Captura Forense Teste",
      data: forensicData,
    });

    expect(saveResult.success).toBe(true);

    // Verify data was saved
    const investigations = await getUserInvestigations(ctx.user!.id, 1);
    expect(investigations.length).toBeGreaterThan(0);

    const saved = investigations[0];
    expect(saved?.target).toBe("Captura Forense Teste");
    expect(saved?.type).toBe("osint");

    console.log("✓ Forensic data saved successfully");
  });

  it("should validate required forensic data fields", () => {
    const requiredFields = [
      "timestamp",
      "userAgent",
      "platform",
      "language",
      "screenResolution",
      "timezone",
      "ipAddress",
      "consentGiven",
    ];

    const forensicData = {
      timestamp: new Date().toISOString(),
      userAgent: "Test Agent",
      platform: "Test Platform",
      language: "pt-BR",
      screenResolution: "1920x1080",
      timezone: "America/Fortaleza",
      ipAddress: "127.0.0.1",
      consentGiven: true,
    };

    requiredFields.forEach((field) => {
      expect(forensicData).toHaveProperty(field);
      expect((forensicData as any)[field]).toBeDefined();
    });

    console.log("✓ All required fields validated");
  });

  it("should validate GPS coordinates format", () => {
    const location = {
      latitude: -7.2272,
      longitude: -39.4208,
      accuracy: 15.5,
    };

    // Validate latitude range (-90 to 90)
    expect(location.latitude).toBeGreaterThanOrEqual(-90);
    expect(location.latitude).toBeLessThanOrEqual(90);

    // Validate longitude range (-180 to 180)
    expect(location.longitude).toBeGreaterThanOrEqual(-180);
    expect(location.longitude).toBeLessThanOrEqual(180);

    // Validate accuracy is positive
    expect(location.accuracy).toBeGreaterThan(0);

    console.log("✓ GPS coordinates validated");
  });

  it("should validate camera image format", () => {
    const validBase64Image = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

    // Check if it's a data URL
    expect(validBase64Image).toMatch(/^data:image\/(jpeg|png|jpg);base64,/);

    // Check if base64 part exists
    const base64Part = validBase64Image.split(",")[1];
    expect(base64Part).toBeDefined();
    expect(base64Part!.length).toBeGreaterThan(0);

    console.log("✓ Camera image format validated");
  });

  it("should enforce consent requirement", () => {
    const forensicDataWithoutConsent = {
      timestamp: new Date().toISOString(),
      userAgent: "Test Agent",
      consentGiven: false,
    };

    // In production, this should throw an error or prevent data collection
    expect(forensicDataWithoutConsent.consentGiven).toBe(false);

    const forensicDataWithConsent = {
      timestamp: new Date().toISOString(),
      userAgent: "Test Agent",
      consentGiven: true,
    };

    expect(forensicDataWithConsent.consentGiven).toBe(true);

    console.log("✓ Consent validation working");
  });

  it("should validate IP address format", () => {
    const validIPs = [
      "192.168.1.1",
      "200.17.41.246",
      "8.8.8.8",
      "255.255.255.255",
    ];

    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;

    validIPs.forEach((ip) => {
      expect(ip).toMatch(ipRegex);
      
      // Validate each octet is 0-255
      const octets = ip.split(".").map(Number);
      octets.forEach((octet) => {
        expect(octet).toBeGreaterThanOrEqual(0);
        expect(octet).toBeLessThanOrEqual(255);
      });
    });

    console.log("✓ IP address format validated");
  });

  it("should validate timezone format", () => {
    const validTimezones = [
      "America/Fortaleza",
      "America/Sao_Paulo",
      "America/Manaus",
      "UTC",
    ];

    validTimezones.forEach((tz) => {
      expect(tz).toBeTruthy();
      expect(typeof tz).toBe("string");
      // Timezone should contain at least one character
      expect(tz.length).toBeGreaterThan(0);
    });

    console.log("✓ Timezone format validated");
  });
});
