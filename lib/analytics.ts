import posthog from "posthog-js";

/**
 * Tracks a custom event in PostHog.
 * @param eventName The name of the event to track.
 * @param properties Additional properties to send with the event.
 */
export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  posthog.capture(eventName, properties);
};

/**
 * Tracks an error in PostHog.
 * @param error The error object or message.
 * @param context Additional context for the error.
 */
export const trackError = (error: any, context?: Record<string, any>) => {
  const message = error instanceof Error ? error.message : String(error);
  posthog.capture("error_occurred", {
    message,
    stack: error instanceof Error ? error.stack : undefined,
    ...context,
  });
};

/**
 * Identifies a user in PostHog.
 * @param userId The unique user ID (e.g., Clerk ID).
 * @param traits Additional user traits.
 */
export const identifyUser = (userId: string, traits?: Record<string, any>) => {
  posthog.identify(userId, traits);
};

/**
 * Resets the PostHog user identity.
 * Call this upon logout.
 */
export const resetUser = () => {
  posthog.reset();
};
