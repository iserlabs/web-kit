// @iserlabs/web-kit/email/journey: the five guest emails after a direct booking (booked and paid,
// before you arrive, form still needed, your codes, after your stay) in the approved Folio look.
// Words: content.mjs. Look: folio.mjs. Sending stays with each site, behind its own switch
// (mailSwitch and deliver in ../index.mjs).
export { clock, compose, KINDS, WHEN } from "./content.mjs";
export { renderGuestEmail } from "./folio.mjs";
