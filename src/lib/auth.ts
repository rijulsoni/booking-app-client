// The login token is an httpOnly cookie set by the API, so JavaScript never sees it.
// We only remember *whether* someone signed in on this browser, to know if it's worth
// asking the API for the profile on start-up. This flag is not a secret.
const SIGNED_IN_KEY = "signedIn";
const LEGACY_TOKEN_KEY = "user"; // where the token used to be stored

localStorage.removeItem(LEGACY_TOKEN_KEY);

export function hasSession(): boolean {
  return localStorage.getItem(SIGNED_IN_KEY) === "1";
}

export function markSignedIn() {
  localStorage.setItem(SIGNED_IN_KEY, "1");
}

export function markSignedOut() {
  localStorage.removeItem(SIGNED_IN_KEY);
}

/** Pulls a readable message out of an axios error. */
export function errorMessage(error: unknown, fallback = "Something went wrong"): string {
  const data = (error as { response?: { data?: { error?: string; errors?: string[] | string; message?: string } } })
    ?.response?.data;
  if (data?.error) return data.error;
  if (Array.isArray(data?.errors)) return data.errors.join(", ");
  if (typeof data?.errors === "string") return data.errors;
  if (data?.message) return data.message;
  return (error as Error)?.message || fallback;
}
