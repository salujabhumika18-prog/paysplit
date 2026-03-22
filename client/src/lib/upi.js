/**
 * upi.js — generates UPI deep link URLs
 *
 * HOW UPI DEEP LINKS WORK:
 *
 * UPI (Unified Payments Interface) apps on Android and iOS register to handle
 * URLs that start with "upi://pay?...". When a user taps such a link on their
 * phone, the OS asks "which UPI app should handle this?" and opens it directly.
 *
 * The URL format:
 *   upi://pay?pa=<UPI_ID>&pn=<NAME>&am=<AMOUNT>&cu=INR&tn=<NOTE>
 *
 *   pa  = payee address     (the UPI ID to pay, e.g. "rahul@okaxis")
 *   pn  = payee name        (display name, e.g. "Rahul")
 *   am  = amount            (e.g. "487.00" — always 2 decimal places)
 *   cu  = currency          (always "INR" for India)
 *   tn  = transaction note  (a short description, shown in the app)
 *
 * ON MOBILE:
 *   Tapping a upi:// link opens GPay, PhonePe, Paytm, etc. directly.
 *   The payment is pre-filled — user just has to confirm with their PIN.
 *
 * ON DESKTOP:
 *   upi:// links don't work on desktop browsers (no UPI app installed).
 *   That's why we also generate a QR code — users can scan it with their phone.
 *
 * SECURITY NOTE:
 *   This only PRE-FILLS the payment. The sender still has to authenticate
 *   with their UPI PIN. No money moves without explicit confirmation.
 */

/**
 * Build a UPI intent URL.
 *
 * @param {string} upiId   — payee's UPI ID (e.g. "rahul@okaxis")
 * @param {string} name    — payee's display name
 * @param {number} amount  — amount in INR
 * @param {string} note    — transaction note
 * @returns {string}       — the upi:// URL
 */
export function buildUpiUrl(upiId, name, amount, note = "PaySplit") {
  // URLSearchParams handles encoding special characters safely
  const params = new URLSearchParams({
    pa: upiId,
    pn: name,
    am: amount.toFixed(2),
    cu: "INR",
    tn: note,
  });

  return `upi://pay?${params.toString()}`;
}
