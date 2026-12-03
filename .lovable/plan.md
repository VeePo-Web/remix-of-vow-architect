# Fantasy-style pop-up contact form

## What you'll see
- The homepage keeps its photo slideshow and the three choices (Weddings, Events, Teaching), plus one bold "Start a conversation" button.
- Tapping any of them opens a full-screen pop-up in the Fantasy style: solid near-black background, huge white headline ("Let's talk."), and just three fields: Name, Email, Message. Big underlined fields, no boxes, one bold "Send" button.
- If the visitor opened it from Weddings/Events/Teaching, a small label at the top shows that choice (it travels with the email); no date or venue fields any more.
- Close with the X, the Escape key or the back gesture on phones. Page behind stops scrolling while open.
- After sending, the pop-up swaps to a large "Thank you. I'll be in touch." with a close button. Errors show in plain words under each field.
- On phones the pop-up fills the screen and the Send button stays above the keyboard.

## The email to parker@veepo.ca
- New Fantasy-style design: white page, big black bold headline "New inquiry", the visitor's name very large, then Email and Message in clean blocks separated by thin lines, a single black "Reply to [name]" button, tiny footer "Gawryletz Music Services".
- Subject: "New inquiry — [Name]" (with the service when chosen). Reply goes straight to the visitor.
- Every inquiry is still saved first, so nothing is lost if email fails.

## Checks
- Send a real test from the pop-up at phone and desktop width, confirm it is saved and emailed, then remove the test entry.
- Tests updated for the simpler rules (name, email, message required).

## Technical details
- New `src/components/public/ContactModal.tsx` (Radix Dialog, focus trap, body scroll lock, `useKeyboardOffset` on mobile). `PublicLanding.tsx` replaces the inline form wrap with triggers that open the modal with an optional preset service.
- `contactValidation.ts`: drop date/venue; service optional. Edge function `send-contact-email`: date/venue optional and ignored when absent; deploy after edit.
- `_shared/email-template.ts`: rebuild as bold monochrome inline-styled HTML (system sans stack, 40–56px headline, #000 on #fff, 1px rules).
- Styles in `src/index.css` under `.contact-modal*`; fade + slight rise animation, disabled under reduced motion.
