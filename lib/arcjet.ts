import arcjet, { detectBot, fixedWindow, shield, validateEmail } from "@arcjet/next";

export const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ["ip.src"], // Track requests by IP address
  rules: [
    // Shield protects against common attacks like SQLi, XSS, etc.
    shield({
      mode: "LIVE",
    }),
    detectBot({
      mode: "LIVE", // "LIVE" will block bots, "DRY_RUN" will only log
      // Block all bots except search engines
      allow: ["CATEGORY:SEARCH_ENGINE"],
    }),
    // General rate limit for authenticated users
    fixedWindow({
      mode: "LIVE",
      window: "60s",
      max: 60,
    }),
  ],
});

export const ajPublic = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ["ip.src"],
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE"],
    }),
    // Stricter rate limit for unauthenticated users
    fixedWindow({
      mode: "LIVE",
      window: "60s",
      max: 10,
    }),
  ],
});

export const ajLLM = arcjet({
  key: process.env.ARCJET_KEY!,
  characteristics: ["ip.src"],
  rules: [
    shield({ mode: "LIVE" }),
    // Very strict rate limit for expensive LLM operations
    fixedWindow({
      mode: "LIVE",
      window: "60s",
      max: 5,
    }),
  ],
});

export const ajSignup = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({
      mode: "LIVE",
      allow: ["CATEGORY:SEARCH_ENGINE"],
    }),
    validateEmail({
      mode: "LIVE",
      deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"],
    }),
    fixedWindow({
      mode: "LIVE",
      window: "10m",
      max: 5,
    }),
  ],
});
