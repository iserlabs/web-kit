# questionnaire

A private, multi-section form for one person: a seller handing over a building, an owner
onboarding a home, a client kickoff. One signed link, answers saved as they type, come back any
time, check the answers, then Send emails every answer to one fixed inbox.

The kit holds the logic. Each site draws its own screens in its own brand, the same split as
`inquiry`: no client name, address or inbox goes in this repo (it is public).

## A new form

1) Write the config: `defineQuestionnaire({ id, title, place, preparedFor, preparedBy, sendLabel,
   howItWorks, sections })`. Each section holds `nodes`: a field (`text`, `textarea`, `choice`,
   `money`, `date`, `phone`) or a `sub` heading. Every choice gets "Not sure" added; list a field
   in `noNotSure` to keep its own options only. A repeated id or a choice with no options throws
   at load, so a broken config never reaches a person.
2) Pick a store: `createRedisStore({ redis, key })` with an Upstash client (or null when the env is
   not set, which makes every call report not-configured rather than pretend to save), or
   `createMemoryStore()` for tests and previews. Make the client with
   `new Redis({ ..., automaticDeserialization: false })`: by default Upstash reads a saved answer
   like "42" back as a number, and the store drops any answer that is not text.
3) Wire the server once, in the site's server actions:

```ts
const server = createQuestionnaireServer({
  config,
  store,
  isAuthorized: () => callerHoldsSignedLink(),   // checked on every call
  to: "inbox@your-site",                         // fixed in code, never from the request
  from: "Your Site <forms@your-site>",
  sender: process.env.RESEND_API_KEY ? resendSender : null,
  link: () => freshSignedLink(),                 // optional, put at the end of the email
});
export const save = (changes: unknown) => server.save(changes);
export const send = () => server.send();
```

4) Draw the screens in the site with `progress(config, answers)` (overall and per-section counts
   and a status of not-started, in-progress or done) and `useQuestionnaireAutosave(save,
   savedAt)` from `@iserlabs/web-kit/questionnaire/autosave`.

## What it promises

- Only known question ids, string answers, a choice from its own list (or cleared) and answers up
  to 3,000 characters are saved; anything else refuses the whole save.
- Send reads the saved answers, emails them section by section (blanks say "(blank)", every value
  HTML-escaped, the subject one line), and marks the form sent only after the email goes. A failed
  email says so and leaves it unsent. No mail key is a visible "sending is not set up", never a
  quiet success.
- Nothing is reported saved that the store did not confirm. Every failure has plain words the
  person sees (`DEFAULT_MESSAGES`, overridable per site).

## Screens

The recommended structure, from the 2026-12-11 field benchmark: a section list as home with a
status per section, one section per screen, a "check your answers" page, then Send. A site may
choose another layout; the engine does not care.
