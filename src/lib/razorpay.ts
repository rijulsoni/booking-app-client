const CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

export interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export interface RazorpayOrder {
  key_id: string;
  order_id: string;
  amount: number;
  currency: string;
}

function loadCheckoutScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SCRIPT}"]`);
    const script = existing ?? document.createElement("script");
    script.src = CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load the payment window. Check your connection and try again."));
    if (!existing) document.body.appendChild(script);
  });
}

/**
 * Opens Razorpay Checkout for an order the API created.
 * Resolves with the signed response once paid, or null if the guest closed the window.
 * Rejects if the payment fails.
 */
export async function openRazorpay(options: {
  payment: RazorpayOrder;
  description: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
}): Promise<RazorpayResponse | null> {
  await loadCheckoutScript();
  return new Promise((resolve, reject) => {
    const checkout = new window.Razorpay!({
      key: options.payment.key_id,
      order_id: options.payment.order_id,
      amount: options.payment.amount,
      currency: options.payment.currency,
      name: "StayAweigh",
      description: options.description,
      prefill: options.prefill,
      notes: options.notes,
      theme: { color: "#2463eb" },
      handler: (response: RazorpayResponse) => resolve(response),
      modal: { ondismiss: () => resolve(null) },
    });
    checkout.on("payment.failed", (response) =>
      reject(new Error(response.error?.description ?? "The payment did not go through. You have not been charged."))
    );
    checkout.open();
  });
}
