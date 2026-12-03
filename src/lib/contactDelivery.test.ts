import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateContactInquiry } from "@/lib/contactValidation";

const contactFunction = readFileSync("supabase/functions/send-contact-email/index.ts", "utf8");
const emailTemplate = readFileSync("supabase/functions/_shared/email-template.ts", "utf8");

describe("contact inquiry delivery", () => {
  it("routes every inquiry to Parker's requested inbox", () => {
    expect(contactFunction).toContain("const TO_EMAIL = 'parker@veepo.ca'");
    expect(contactFunction).toContain("to: [TO_EMAIL]");
  });

  it.each(["name", "email", "message", "vertical"])(
    "includes the %s field in the email handling path",
    (field) => expect(contactFunction).toContain(field),
  );

  it("uses the bold monochrome Fantasy-style email template", () => {
    expect(emailTemplate).toContain("New inquiry");
    expect(emailTemplate).toContain("Gawryletz Music Services");
    expect(emailTemplate).toContain("Reply to ");
  });
});

describe("contact form validation", () => {
  it("rejects a missing name with a field-level error", () => {
    const result = validateContactInquiry({
      service: "weddings",
      name: " ",
      email: "guest@example.com",
      message: "Looking for ceremony piano in July.",
    });
    expect(result.ok).toBe(false);
    if ("fieldErrors" in result) {
      expect(result.fieldErrors.name).toBeTruthy();
    }
  });

  it("rejects an invalid email address with a field-level error", () => {
    const result = validateContactInquiry({
      service: "events",
      name: "Alex Morgan",
      email: "not-an-email",
      message: "Private dinner in Calgary next month.",
    });
    expect(result.ok).toBe(false);
    if ("fieldErrors" in result) {
      expect(result.fieldErrors.email).toBeTruthy();
    }
  });

  it("rejects an empty message with a field-level error", () => {
    const result = validateContactInquiry({
      name: "Alex Morgan",
      email: "alex@example.com",
      message: "Hi",
    });
    expect(result.ok).toBe(false);
    if ("fieldErrors" in result) {
      expect(result.fieldErrors.message).toBeTruthy();
    }
  });

  it("accepts a simple inquiry with no service selected", () => {
    const result = validateContactInquiry({
      name: "Alex Morgan",
      email: "alex@example.com",
      message: "Looking for live piano this autumn.",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.honeypot).toBe(false);
      expect(result.data.service).toBeUndefined();
      expect(result.data.email).toBe("alex@example.com");
    }
  });

  it("accepts a complete inquiry with a preset service", () => {
    const result = validateContactInquiry({
      service: "teaching",
      name: "Alex Morgan",
      email: "alex@example.com",
      message: "Returning to piano after ten years.",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.honeypot).toBe(false);
      expect(result.data.service).toBe("teaching");
      expect(result.data.email).toBe("alex@example.com");
    }
  });
});