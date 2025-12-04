import { describe, expect, it } from "vitest";
import { sendForensicReport } from "./email";

describe("email service", () => {
  it("should validate email credentials and send test report", async () => {
    const testForensicData = {
      timestamp: new Date().toISOString(),
      userAgent: "Test User Agent",
      platform: "Test Platform",
      language: "pt-BR",
      screenResolution: "1920x1080",
      timezone: "America/Fortaleza",
      ipAddress: "127.0.0.1",
      consentGiven: true,
    };

    const result = await sendForensicReport(
      testForensicData,
      "marceloclaro@gmail.com"
    );

    // Should succeed with either Gmail or Resend
    expect(result.success).toBe(true);
    expect(result.method).toBeDefined();
    expect(result.error).toBeUndefined();

    console.log(`✓ Email sent successfully via: ${result.method}`);
  }, 30000); // 30 second timeout for email sending
});
