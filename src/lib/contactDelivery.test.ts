import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateContactInquiry } from "@/lib/contactValidation";

const contactFunction = readFileSync("supabase/functions/send-contact-email/index.ts", "utf8");

describe("contact inquiry delivery", () => {
  it("routes every inquiry to Parker's requested inbox", () => {
    expect(contactFunction).toContain("const TO_EMAIL = 'parker@veepo.ca'");
    expect(contactFunction).toContain("to: [TO_EMAIL]");
  });

  it.each(["name", "email", "message", "vertical", "date", "venue"])(
    "includes the %s field in the email handling path",
    (field) => expect(contactFunction).toContain(field),
  );
});

describe("contact form validation", () => {
  it("rejects a missing name", () => {
    const result = validateContactInquiry({
      service: "weddings",
      name: " ",
      email: "guest@example.com",
      message: "Looking for ceremony piano in July.",
    });
    expect(result.ok).toBe(false);
  });

  it("rejects an invalid email address", () => {
    const result = validateContactInquiry({
      service: "events",
      name: "Alex Morgan",
      email: "not-an-email",
      message: "Private dinner in Calgary next month.",
    });
    expect(result.ok).toBe(false);
  });

  it("accepts a complete inquiry", () => {
    const result = validateContactInquiry({
      service: "teaching",
      name: "Alex Morgan",
      email: "alex@example.com",
      message: "Returning to piano after ten years.",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.honeypot).toBe(false);
      expect(result.data.email).toBe("alex@example.com");
    }
  });
});