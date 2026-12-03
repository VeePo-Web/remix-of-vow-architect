export type PublicService = "weddings" | "events" | "teaching";

export interface ContactInquiryInput {
  service?: PublicService | null;
  name: string;
  email: string;
  message: string;
  website?: string;
}

export interface ContactFieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export type ContactValidationResult =
  | {
      ok: true;
      honeypot: boolean;
      data: {
        service?: PublicService;
        name: string;
        email: string;
        message: string;
      };
    }
  | { ok: false; error: string; fieldErrors: ContactFieldErrors };

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function validateContactInquiry(input: ContactInquiryInput): ContactValidationResult {
  const service = input.service ?? undefined;

  if (String(input.website || "").trim()) {
    return {
      ok: true,
      honeypot: true,
      data: {
        ...(service ? { service } : {}),
        name: "",
        email: "",
        message: "",
      },
    };
  }

  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  const fieldErrors: ContactFieldErrors = {};

  if (name.length < 2) {
    fieldErrors.name = "Please enter your name.";
  } else if (name.length > 200) {
    fieldErrors.name = "Name is too long. Please shorten it.";
  }

  if (!EMAIL_RE.test(email)) {
    fieldErrors.email = "Please enter a valid email address.";
  } else if (email.length > 320) {
    fieldErrors.email = "Email address is too long.";
  }

  if (message.length < 8) {
    fieldErrors.message = "Please write a short message.";
  } else if (message.length > 5000) {
    fieldErrors.message = "Message is too long. Please shorten it.";
  }

  const firstError = fieldErrors.name ?? fieldErrors.email ?? fieldErrors.message;
  if (firstError) {
    return { ok: false, error: firstError, fieldErrors };
  }

  return {
    ok: true,
    honeypot: false,
    data: { ...(service ? { service } : {}), name, email, message },
  };
}