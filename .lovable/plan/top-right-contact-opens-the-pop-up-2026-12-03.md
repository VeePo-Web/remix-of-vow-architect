# Top-right "Contact" opens the pop-up

## What changes
- Homepage: tapping **Contact** in the top-right opens the "Let's talk." pop-up directly (no service preselected), same as "Start a conversation".
- Gallery page: tapping **Contact** opens the same pop-up right there, without leaving the gallery.
- "Gallery" link and the wordmark keep working as today.

## Checks
- Click Contact on homepage and gallery at desktop and phone sizes; pop-up opens, closes with X/Escape, and a test send still arrives (test entry removed afterwards).

## Technical details
- `PublicHeader` gets an optional `onContact` prop; Contact becomes a button calling it.
- `PublicLanding` passes `() => openContact(null)`.
- `PublicGallery` adds `modalOpen` state and renders `<ContactModal />`, passing its opener to the header.
