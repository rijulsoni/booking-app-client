// Error tracking with Sentry, only when VITE_SENTRY_DSN is set. The SDK is loaded on demand,
// so it costs nothing when tracking is off.
export function initErrorTracking() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;
  import("@sentry/react").then((Sentry) => {
    Sentry.init({
      dsn,
      environment: import.meta.env.MODE,
      sendDefaultPii: false,
      tracesSampleRate: 0.1,
      integrations: [Sentry.browserTracingIntegration()],
      // Ad blockers and flaky networks produce noise that isn't actionable.
      ignoreErrors: ["Network Error", "ResizeObserver loop limit exceeded", "Load failed"],
    });
  });
}
