export interface ContactInquiryInput {
  service: "weddings" | "events" | "teaching";
  name: string;
  email: string;
  message: string;
  date?: string;
  venue?: string;
  website?: string;
}

export type ContactValidationResult =
  | { ok: true; honeypot: boolean; data: Omit<ContactInquiryInput, "website"> }
  | { ok: false; error: string };

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function validateContactInquiry(input: ContactInquiryInput): ContactValidationResult {
  if (String(input.website || "").trim()) {
    return {
      ok: true,
      honeypot: true,
      data: {
        service: input.service,
        name: "",
        email: "",
        message: "",
        date: "",
        venue: "",
      },
    };
  }

  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  const date = (input.date || "").trim();
  const venue = (input.venue || "").trim();

  if (name.length < 2) {
    return { ok: false, error: "Please enter your name." };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (message.length < 8) {
    return { ok: false, error: "Please add a few words about what you have in mind." };
  }
  if (name.length > 200 || email.length > 320 || message.length > 5000) {
    return { ok: false, error: "One of your fields is too long. Please shorten it and try again." };
  }

  return {
    ok: true,
    honeypot: false,
    data: { service: input.service, name, email, message, date, venue },
  };
}