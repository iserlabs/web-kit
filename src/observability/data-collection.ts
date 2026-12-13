// Sentry 11 ignores `sendDefaultPii` and, unless told otherwise, collects user
// IPs, cookies, request and response bodies, database values and AI/MCP content.
// `dataCollection` is the setting it reads. Sentry 10.57 and later read it too,
// and older versions ignore it and still follow `sendDefaultPii: false`.
//
// The values are the SDK's own "keep the v10 default behavior" baseline
// (sentry-javascript MIGRATION.md), with MCP content and query strings off as
// well: a query string here can carry a private link's key.

/** Header names that can identify a visitor (IP, proxy and user headers). */
const PII_HEADER_TERMS = ["forwarded", "-ip", "remote-", "via", "-user"];

export interface SentryDataCollection {
  userInfo: boolean;
  cookies: boolean;
  httpHeaders: { request: { deny: string[] }; response: { deny: string[] } };
  httpBodies: [];
  urlQueryParams: boolean;
  /** Sentry 10's name for `urlQueryParams`. */
  queryParams: boolean;
  genAI: { inputs: boolean; outputs: boolean };
  mcp: { inputs: boolean; outputs: boolean };
  databaseQueryData: boolean;
  queues: boolean;
  graphQL: { document: boolean; variables: boolean };
}

/** A fresh copy each time, so one SDK instance can't change another's settings. */
export function privateDataCollection(): SentryDataCollection {
  return {
    userInfo: false,
    cookies: false,
    httpHeaders: {
      request: { deny: [...PII_HEADER_TERMS] },
      response: { deny: [...PII_HEADER_TERMS] },
    },
    httpBodies: [],
    urlQueryParams: false,
    queryParams: false,
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    graphQL: { document: false, variables: false },
  };
}
