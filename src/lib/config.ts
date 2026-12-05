export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// PayPal client ids are public; this fallback is the existing sandbox id.
export const PAYPAL_CLIENT_ID =
  import.meta.env.VITE_PAYPAL_CLIENT_ID ??
  "AQoUFQ1OynTIj33axhsx2gdbtgNLRyWtb_YL8yvEMj-9SOgNCzHUqfMGCapuJ-VzyFm5NIn7cm0qvxnr";
