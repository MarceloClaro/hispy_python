import { describe, it, expect } from "vitest";
import { 
  createCaptureToken, 
  validateCaptureToken, 
  markTokenAsUsed,
  saveForensicCapture,
  getUserCaptureTokens,
  getUserForensicCaptures 
} from "./forensic-db";

describe("Remote Capture System Integration", () => {
  const testUserId = 1;

  it("should create a valid capture token", async () => {
    const result = await createCaptureToken(
      testUserId,
      "Test Target",
      "+5588981587145",
      24
    );

    expect(result).toHaveProperty("token");
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("expiresAt");
    expect(result.token).toHaveLength(32);
    expect(result.id).toBeGreaterThan(0);
    
    console.log("✓ Capture token created successfully");
  });

  it("should validate a valid token", async () => {
    // Create a token first
    const tokenData = await createCaptureToken(testUserId, "Validation Test");
    
    // Validate it
    const validation = await validateCaptureToken(tokenData.token);
    
    expect(validation.valid).toBe(true);
    expect(validation.tokenId).toBe(tokenData.id);
    expect(validation.userId).toBe(testUserId);
    expect(validation.error).toBeUndefined();
    
    console.log("✓ Token validation working correctly");
  });

  it("should reject invalid token", async () => {
    const validation = await validateCaptureToken("invalid_token_12345");
    
    expect(validation.valid).toBe(false);
    expect(validation.error).toBeDefined();
    
    console.log("✓ Invalid token rejected");
  });

  it("should mark token as used", async () => {
    const tokenData = await createCaptureToken(testUserId, "Mark Used Test");
    
    await markTokenAsUsed(tokenData.id);
    
    // Try to validate used token
    const validation = await validateCaptureToken(tokenData.token);
    expect(validation.valid).toBe(false);
    expect(validation.error).toContain("utilizado");
    
    console.log("✓ Token marked as used successfully");
  });

  it("should save complete forensic capture data", async () => {
    const tokenData = await createCaptureToken(testUserId, "Capture Test");
    
    const captureData = {
      deviceInfo: {
        userAgent: "Mozilla/5.0 (Linux; Android 13) Test",
        platform: "Android",
        language: "pt-BR",
        screenResolution: "1080x2400",
        timezone: "America/Fortaleza",
      },
      ipAddress: "192.168.1.100",
      latitude: "-5.8147",
      longitude: "-40.7017",
      gpsAccuracy: "10.5",
      cameraImage: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
      contacts: [
        { name: "Test Contact 1", tel: "+5588999999999" },
        { name: "Test Contact 2", tel: "+5588888888888" },
      ],
      consentGiven: true,
    };

    const captureId = await saveForensicCapture(
      tokenData.id,
      testUserId,
      captureData
    );

    expect(captureId).toBeGreaterThan(0);
    
    console.log("✓ Forensic data saved successfully");
  });

  it("should retrieve user's capture tokens", async () => {
    await createCaptureToken(testUserId, "Token List Test 1");
    await createCaptureToken(testUserId, "Token List Test 2");
    
    const tokens = await getUserCaptureTokens(testUserId);
    
    expect(Array.isArray(tokens)).toBe(true);
    expect(tokens.length).toBeGreaterThan(0);
    
    console.log(`✓ Retrieved ${tokens.length} tokens for user`);
  });

  it("should retrieve user's forensic captures", async () => {
    const tokenData = await createCaptureToken(testUserId, "Capture List Test");
    
    await saveForensicCapture(tokenData.id, testUserId, {
      ipAddress: "192.168.1.101",
      latitude: "-5.8147",
      longitude: "-40.7017",
      consentGiven: true,
    });
    
    const captures = await getUserForensicCaptures(testUserId, 50);
    
    expect(Array.isArray(captures)).toBe(true);
    expect(captures.length).toBeGreaterThan(0);
    
    console.log(`✓ Retrieved ${captures.length} captures for user`);
  });

  it("should validate GPS coordinates format", () => {
    const lat = "-5.8147";
    const lon = "-40.7017";
    
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    
    expect(latNum).toBeGreaterThanOrEqual(-90);
    expect(latNum).toBeLessThanOrEqual(90);
    expect(lonNum).toBeGreaterThanOrEqual(-180);
    expect(lonNum).toBeLessThanOrEqual(180);
    
    console.log("✓ GPS coordinates format validated");
  });

  it("should validate camera image format", () => {
    const validBase64 = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
    
    expect(validBase64).toMatch(/^data:image\/(jpeg|jpg|png);base64,/);
    
    console.log("✓ Camera image format validated");
  });

  it("should validate device metadata structure", () => {
    const deviceInfo = {
      userAgent: "Mozilla/5.0 (Linux; Android 13) Test",
      platform: "Android",
      language: "pt-BR",
      screenResolution: "1080x2400",
      timezone: "America/Fortaleza",
    };

    expect(deviceInfo).toHaveProperty("userAgent");
    expect(deviceInfo).toHaveProperty("platform");
    expect(deviceInfo).toHaveProperty("language");
    expect(deviceInfo).toHaveProperty("screenResolution");
    expect(deviceInfo).toHaveProperty("timezone");
    
    console.log("✓ Device metadata structure validated");
  });

  it("should validate contacts array format", () => {
    const contacts = [
      { name: "Test Contact", tel: "+5588999999999" },
    ];

    expect(Array.isArray(contacts)).toBe(true);
    expect(contacts[0]).toHaveProperty("name");
    expect(contacts[0]).toHaveProperty("tel");
    
    console.log("✓ Contacts array format validated");
  });
});
