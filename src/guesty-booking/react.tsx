"use client";
/** @jsxRuntime automatic */
/** @jsxImportSource react */

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import {
  BANK_CHECK_TIMED_OUT,
  BANK_CHECK_TIMEOUT_MS,
  CARD_FORM_UNAVAILABLE,
  CARD_NOT_TAKEN,
  CARD_TIMED_OUT,
  TOKENIZATION_TIMEOUT_MS,
  withTimeout,
} from "./failure";
import type { TokenizationSubmitInput } from "./tokenization";
import {
  buildTokenizationSubmit,
  describeTokenizationRejection,
  describeUnreadableToken,
  readPaymentMethodId,
  TOKENIZATION_INITIAL_VALUES,
  TOKENIZATION_SDK_URL,
  teardownTokenization,
} from "./tokenization";

/**
 * Guesty's hosted card fields, rendered as their iframe inside the checkout,
 * plus the helper that runs the bank's extra check (3-D Secure).
 *
 * The guest's card number never enters the page's JavaScript or the server.
 * `pay.guesty.com` refuses a cross-origin call by design, so this is the only
 * shape that works, and it keeps the card out of PCI scope at the same time.
 *
 * This is the React entry (`@iserlabs/web-kit/guesty-booking/react`). The core
 * entry has no React and no browser code, so it runs in a Cloudflare function.
 * The kit takes no error-reporting library: the site passes `onError`.
 */

type GuestyNamespace = {
  render: (options: Record<string, unknown>) => Promise<void>;
  destroy: () => Promise<void>;
  submit: (payload?: Record<string, unknown>) => Promise<{ _id?: unknown }>;
  validate: () => void;
  handle3DSChallenge?: ThreeDSRunner;
};

type ThreeDSRunner = (args: { threeDSChallenge: Record<string, unknown> }) => Promise<{
  clientSideChallengeResultToken?: string | null;
  provider?: string;
  noChallengeNeeded?: boolean;
}>;

/**
 * What the bank check reported. Sent as-is to the site's verify-payment route,
 * which lets Guesty decide: ok false makes Guesty fail the payment and free the
 * dates. The token is the bank's answer, not card data, and is never logged.
 */
export type BankCheckResult = { ok: boolean; provider?: string; token?: string };

export type RunBankCheck = (challenge: Record<string, unknown> | null) => Promise<BankCheckResult>;

/** Where a problem happened, for the site's error hook. Never carries card data. */
export type CardFieldsErrorContext = {
  surface: "guesty-tokenization-submit" | "guesty-tokenization-render" | "guesty-bank-check";
  outcome?: "timeout" | "rejected" | "unreadable" | "not-passed";
  level?: "warning";
  detail?: Record<string, unknown>;
};

export type CardFieldsErrorHook = (error: Error, context: CardFieldsErrorContext) => void;

declare global {
  interface Window {
    guestyTokenization?: GuestyNamespace;
  }
}

/**
 * Run the bank's extra check through Guesty's SDK. Never rejects: a check that
 * was closed, failed or timed out is reported as not passed, and Guesty then
 * releases the dates. Guesty shows its own dialog, and its Continue button
 * opens the bank's page, so the window opens on a fresh click and is not blocked.
 */
export async function runBankCheck(
  sdk: { handle3DSChallenge?: ThreeDSRunner },
  challenge: Record<string, unknown> | null,
  options: { onError?: CardFieldsErrorHook } = {},
): Promise<BankCheckResult> {
  if (!challenge || typeof sdk.handle3DSChallenge !== "function") return { ok: false };
  try {
    const answer = await withTimeout(
      sdk.handle3DSChallenge({ threeDSChallenge: challenge }),
      BANK_CHECK_TIMEOUT_MS,
      BANK_CHECK_TIMED_OUT,
    );
    const provider = typeof answer?.provider === "string" ? answer.provider : undefined;
    const token =
      typeof answer?.clientSideChallengeResultToken === "string"
        ? answer.clientSideChallengeResultToken
        : undefined;
    return { ok: true, ...(provider ? { provider } : {}), ...(token ? { token } : {}) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    // A guest closing the bank's window is normal, not a bug.
    if (!/cancel/i.test(message)) {
      options.onError?.(new Error(`Bank check did not pass: ${message.slice(0, 120)}`), {
        surface: "guesty-bank-check",
        outcome: "not-passed",
        level: "warning",
      });
    }
    return { ok: false };
  }
}

/** One load per page, however many times this component mounts. */
let sdkPromise: Promise<GuestyNamespace> | null = null;

function loadSdk(): Promise<GuestyNamespace> {
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise<GuestyNamespace>((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("no window"));
      return;
    }
    if (window.guestyTokenization) {
      resolve(window.guestyTokenization);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TOKENIZATION_SDK_URL}"]`,
    );
    const script = existing ?? document.createElement("script");
    const onLoad = () => {
      if (window.guestyTokenization) resolve(window.guestyTokenization);
      else reject(new Error("The card form loaded but did not start."));
    };
    script.addEventListener("load", onLoad);
    script.addEventListener("error", () =>
      reject(new Error("The card form could not be reached.")),
    );
    if (!existing) {
      script.src = TOKENIZATION_SDK_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });
  // A failed load must not be cached forever: let a retry try again.
  sdkPromise.catch(() => {
    sdkPromise = null;
  });
  return sdkPromise;
}

export type GuestyCardFieldsProps = {
  /** Not a secret. The account's payment provider id, read server-side. */
  providerId: string;
  /** True once every field Guesty owns is filled in and valid. */
  onValidityChange: (valid: boolean) => void;
  /**
   * Handed a function that tokenizes the card and resolves with the payment
   * method id, or rejects with a sentence written for a guest. It takes the
   * listing, quote and guest name because Guesty's submit() validates all
   * three itself and throws its own developer wording on the first one missing.
   */
  onReady: (
    tokenize: (input: TokenizationSubmitInput) => Promise<string>,
    runCheck: RunBankCheck,
  ) => void;
  /** Something went wrong before the guest could type anything. */
  onUnavailable: (reason: string) => void;
  /** The site's error reporting (Sentry or anything else). Receives no card data. */
  onError?: CardFieldsErrorHook;
  /** Guesty's brand tokens for its frame. The SDK ignores anything outside its set. */
  styles?: Record<string, string | number>;
  /** Pre-filled fields. Defaults to `{ country: "US" }`, because the address locks without one. */
  initialValues?: Record<string, string>;
  /** Replaces the default "could not load" line. */
  failedContent?: ReactNode;
  className?: string;
  loadingClassName?: string;
  failedClassName?: string;
};

export function GuestyCardFields({
  providerId,
  onValidityChange,
  onReady,
  onUnavailable,
  onError,
  styles,
  initialValues,
  failedContent,
  className,
  loadingClassName,
  failedClassName,
}: GuestyCardFieldsProps) {
  const containerId = useId().replace(/:/g, "");
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  // Held in refs so a re-render with a new callback identity cannot tear down
  // and re-mount Guesty's iframe, which would wipe whatever the guest has typed.
  const validityRef = useRef(onValidityChange);
  const readyRef = useRef(onReady);
  const unavailableRef = useRef(onUnavailable);
  const errorRef = useRef(onError);
  validityRef.current = onValidityChange;
  readyRef.current = onReady;
  unavailableRef.current = onUnavailable;
  errorRef.current = onError;
  // Read once per mount on purpose: a new object identity each render must not
  // re-mount the iframe.
  const optionsRef = useRef({ styles, initialValues });

  useEffect(() => {
    let live = true;
    let namespace: GuestyNamespace | null = null;

    loadSdk()
      .then(async (sdk) => {
        if (!live) return;
        namespace = sdk;
        await sdk.render({
          containerId,
          providerId,
          ...(optionsRef.current.styles ? { styles: optionsRef.current.styles } : {}),
          initialValues: optionsRef.current.initialValues ?? TOKENIZATION_INITIAL_VALUES,
          showSupportedCards: true,
          showPciCompliantLink: true,
          onStatusChange: (valid: boolean) => {
            if (live) validityRef.current(Boolean(valid));
          },
        });
        if (!live) return;
        setStatus("ready");
        readyRef.current(
          async (submitInput: TokenizationSubmitInput) => {
            // Built OUTSIDE the try on purpose. This throws our own wording,
            // already written for a guest, and it must not be swallowed and
            // replaced by the catch below, which exists for Guesty's wording.
            const payload = buildTokenizationSubmit(submitInput);

            let result: unknown;
            try {
              // Their submit() waits on a postMessage and has no timeout of its
              // own. See TOKENIZATION_TIMEOUT_MS.
              result = await withTimeout(
                sdk.submit(payload),
                TOKENIZATION_TIMEOUT_MS,
                CARD_TIMED_OUT,
              );
            } catch (error) {
              // Guesty's loader validates the payload itself and throws raw
              // developer strings. This is the boundary where we know an error
              // is theirs, so it is the only honest place to translate it.
              const timedOut = error instanceof Error && error.message === CARD_TIMED_OUT;
              // Their SDK rejects with a plain object, which a reporter can only
              // title by its key names. Reshape it first so the report says what
              // Guesty said.
              const rejection = describeTokenizationRejection(error);
              errorRef.current?.(rejection.error, {
                surface: "guesty-tokenization-submit",
                outcome: timedOut ? "timeout" : "rejected",
                detail: rejection.detail,
              });
              // Our own timeout wording says something truer than the generic
              // line: nobody answered.
              throw new Error(timedOut ? CARD_TIMED_OUT : CARD_NOT_TAKEN);
            }

            const id = readPaymentMethodId(result);
            if (!id) {
              // Guesty took the card and we could not find the id in what they
              // sent back. That is our bug, not the guest's card, and the key
              // names say which key to read.
              errorRef.current?.(new Error("GuestyPay returned no readable payment method id"), {
                surface: "guesty-tokenization-submit",
                outcome: "unreadable",
                detail: describeUnreadableToken(result),
              });
              throw new Error(
                "We could not verify that card. Please check the details and try again.",
              );
            }
            return id;
          },
          (challenge) => runBankCheck(sdk, challenge, { onError: errorRef.current }),
        );
      })
      .catch((error: unknown) => {
        if (!live) return;
        setStatus("failed");
        // A guest reads this one too. Never print what the loader or Guesty said.
        const rejection = describeTokenizationRejection(error);
        errorRef.current?.(rejection.error, {
          surface: "guesty-tokenization-render",
          detail: rejection.detail,
        });
        unavailableRef.current(CARD_FORM_UNAVAILABLE);
      });

    return () => {
      live = false;
      teardownTokenization(namespace);
    };
  }, [containerId, providerId]);

  return (
    <div
      className={className}
      // Hold roughly the loaded height of Guesty's form while its script and
      // iframe arrive, so the pay button and the terms below do not jump under
      // the guest's thumb (layout shift).
      style={{ minHeight: "22rem" }}
    >
      {/* Guesty renders into this node. It must exist before render() runs, so
          it is never conditionally unmounted while loading. */}
      <div id={containerId} />
      {status === "loading" ? (
        <p className={loadingClassName}>Loading the secure card form.</p>
      ) : null}
      {status === "failed" ? (
        <p className={failedClassName}>{failedContent ?? CARD_FORM_UNAVAILABLE}</p>
      ) : null}
    </div>
  );
}
