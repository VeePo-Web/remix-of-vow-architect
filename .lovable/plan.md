# Make sure the contact form works

## Current state
- The homepage form sends each inquiry by email to parker@veepo.ca (sender noreply@gawryletzmusic.com, reply-to = visitor).
- No submission has been recorded recently, and nothing is saved anywhere — if an email ever fails, the inquiry is lost.

## Plan
1. **Real test send** — submit one test inquiry per service (Weddings, Events, Teaching) straight to the sending function and confirm it reports success; read its logs for any delivery error (e.g. sender domain not verified).
2. **Fix whatever fails** — if the sender domain or email connection is the problem, repair it (or fall back to a verified sender) and redeploy.
3. **Save every inquiry** — add an inquiries table so each submission is stored first, then emailed. Visitors can only submit, never read. You can view them under Backend → Database → contact_submissions.
4. **Clear feedback on the form** — keep the thank-you message only on real success; show a friendly error with the email address as a fallback if sending fails.
5. **Browser check** — fill and send the form at phone width (428px) and desktop in the preview, confirm the thank-you screen, the stored row, and the email send; then delete only the test rows.
6. Add a small test that the form rejects a missing name or bad email.

## Technical details
- Migration: `contact_submissions` (id, created_at, service, name, email, date, venue, message, email_status), RLS on, no public policies; the edge function inserts with server credentials, then updates `email_status` to sent/failed.
- Edge function keeps honeypot + validation; adds basic length limits (already present).
- You'll still need to publish for the live site to pick up front-end changes; the function update applies immediately.
