import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, LoaderCircle, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useKeyboardOffset } from "@/hooks/useKeyboardOffset";
import {
  validateContactInquiry,
  type ContactFieldErrors,
  type PublicService,
} from "@/lib/contactValidation";

const SERVICE_LABELS: Record<PublicService, string> = {
  weddings: "Weddings",
  events: "Events",
  teaching: "Teaching",
};

interface ContactModalProps {
  open: boolean;
  service: PublicService | null;
  onOpenChange: (open: boolean) => void;
}

export function ContactModal({ open, service, onOpenChange }: ContactModalProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const keyboardOffset = useKeyboardOffset();
  const pushedHistoryRef = useRef(false);
  const closingFromPopRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setStatus("idle");
      setFieldErrors({});
      setSubmitError("");
      return;
    }

    if (!pushedHistoryRef.current) {
      window.history.pushState({ contactModal: true }, "");
      pushedHistoryRef.current = true;
    }

    const handlePopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        closingFromPopRef.current = true;
        onOpenChange(false);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (pushedHistoryRef.current && !closingFromPopRef.current) {
        pushedHistoryRef.current = false;
        window.history.back();
      }
      closingFromPopRef.current = false;
    };
  }, [open, onOpenChange]);

  const clearFieldError = (field: keyof ContactFieldErrors) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const checked = validateContactInquiry({
      service,
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      message: String(form.get("message") || ""),
      website: String(form.get("website") || ""),
    });

    if ("fieldErrors" in checked) {
      setFieldErrors(checked.fieldErrors);
      setSubmitError("");
      return;
    }
    if (checked.honeypot) {
      setStatus("sent");
      return;
    }

    setFieldErrors({});
    setSubmitError("");
    setStatus("sending");

    try {
      const { data, error } = await supabase.functions.invoke("send-contact-email", {
        body: {
          name: checked.data.name,
          email: checked.data.email,
          message: checked.data.message,
          ...(checked.data.service ? { vertical: checked.data.service } : {}),
        },
      });
      if (error || !data?.success) {
        setStatus("error");
        setSubmitError("That did not send. Please try once more, or email parker@veepo.ca directly.");
        return;
      }
      setStatus("sent");
    } catch {
      setStatus("error");
      setSubmitError("That did not send. Please try once more, or email parker@veepo.ca directly.");
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="contact-modal__overlay" />
        <Dialog.Content
          className="contact-modal__content"
          style={keyboardOffset > 0 ? { paddingBottom: `${keyboardOffset + 24}px` } : undefined}
        >
          <div className="contact-modal__topbar">
            <div className="contact-modal__meta">
              {service ? (
                <span className="contact-modal__service">{SERVICE_LABELS[service]}</span>
              ) : (
                <span className="contact-modal__service">Gawryletz Music Services</span>
              )}
            </div>
            <Dialog.Close className="contact-modal__close" aria-label="Close contact form">
              <X aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="contact-modal__body">
            {status === "sent" ? (
              <div className="contact-modal__success" role="status">
                <Dialog.Title className="contact-modal__title">
                  Thank you.<br />I&apos;ll be in touch.
                </Dialog.Title>
                <Dialog.Description className="contact-modal__subtitle">
                  Your message is with Parker at parker@veepo.ca.
                </Dialog.Description>
                <Dialog.Close className="contact-modal__submit">Close</Dialog.Close>
              </div>
            ) : (
              <>
                <Dialog.Title className="contact-modal__title">Let&apos;s talk.</Dialog.Title>
                <Dialog.Description className="sr-only">
                  Send a message to Gawryletz Music Services.
                </Dialog.Description>

                <form className="contact-modal__form" onSubmit={handleSubmit} noValidate>
                  <div className="contact-modal__field">
                    <label htmlFor="contact-name">Name</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Your name"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
                      onChange={() => clearFieldError("name")}
                    />
                    {fieldErrors.name && (
                      <p id="contact-name-error" className="contact-modal__field-error" role="alert">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="contact-modal__field">
                    <label htmlFor="contact-email">Email</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@email.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
                      onChange={() => clearFieldError("email")}
                    />
                    {fieldErrors.email && (
                      <p id="contact-email-error" className="contact-modal__field-error" role="alert">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="contact-modal__field">
                    <label htmlFor="contact-message">Message</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={3}
                      required
                      placeholder="Tell me what you have in mind."
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
                      onChange={() => clearFieldError("message")}
                    />
                    {fieldErrors.message && (
                      <p id="contact-message-error" className="contact-modal__field-error" role="alert">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  <label className="public-honeypot" aria-hidden="true">
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>

                  {submitError && (
                    <p className="contact-modal__submit-error" role="alert">{submitError}</p>
                  )}

                  <div className="contact-modal__actions">
                    <button
                      type="submit"
                      className="contact-modal__submit"
                      disabled={status === "sending"}
                    >
                      {status === "sending" ? (
                        <><LoaderCircle className="public-spinner" aria-hidden="true" /> Sending</>
                      ) : (
                        <>Send <ArrowRight aria-hidden="true" /></>
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}