# Fix: contact pop-up won't open

## What I found
- In my test browser the pop-up opened and stayed open, so the problem shows up only in some conditions.
- The pop-up adds a step to the browser's back history when it opens, and closes itself whenever the browser goes "back". When the page runs inside the Lovable preview frame, or a phone browser fires its own back/history event, this can close the pop-up the instant it opens. That matches "flashes and closes" or "does nothing".

## Fix
1. Make opening the pop-up reliable: it opens on tap and closes only when you tap X, press Escape, tap Close after sending, or use the phone back gesture deliberately.
2. Rework the back-gesture handling so a stray history event right after opening can never close it, and so closing never sends you back a page.
3. Check that all four buttons open it: Start a conversation (top and bottom), Weddings, Events, Teaching.

## Checks
- Test browser at phone and desktop sizes, including inside a frame like the Lovable preview: tap each button, confirm the pop-up stays open, type, close with X and Escape, then reopen.
- Send one real test, confirm it is saved and emailed to parker@veepo.ca, then remove the test entry.
- Remind you to publish so gawryletzmusic.com gets the fix (the live site only updates when you publish).

## Technical
- src/components/public/ContactModal.tsx: drop the pushState/popstate effect tied to `open`/`onOpenChange`; replace with a guarded handler (ignore popstate until after the open has settled, only push once per open, no `history.back()` in effect cleanup) or remove back-gesture closing if it still conflicts.
- Verify SmoothScrollProvider (Lenis) does not swallow the click or lock the dialog.
