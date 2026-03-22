/**
 * api.js — frontend helper to talk to the PaySplit backend.
 *
 * WHY A HELPER FILE?
 * Every component that needs the API would otherwise duplicate the same
 * fetch() + JSON parsing + error handling code. This centralizes it.
 */

// In dev: "/api" (proxied by Vite to localhost:3001)
// In production: the full URL of your deployed backend
const API_BASE = import.meta.env.VITE_API_URL || "/api";

/**
 * Create a new split session on the server.
 * Returns the full session object (with the generated id).
 */
export async function createSession(data) {
  const res = await fetch(`${API_BASE}/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Failed to create session");
  return res.json();
}

/**
 * Fetch an existing session by its short ID.
 * Returns the session object, or null if not found/expired.
 */
export async function getSession(id) {
  const res = await fetch(`${API_BASE}/session/${id}`);

  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch session");
  return res.json();
}

/**
 * Update an existing session (merges with existing data).
 * Returns the updated session object.
 */
export async function updateSession(id, data) {
  const res = await fetch(`${API_BASE}/session/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error("Failed to update session");
  return res.json();
}

/**
 * Build the shareable URL for a session.
 * e.g. "http://localhost:5173/s/a3xK9m"
 */
export function getShareUrl(sessionId) {
  return `${window.location.origin}/s/${sessionId}`;
}

/**
 * Build a WhatsApp share URL.
 * When opened, it pre-fills a WhatsApp message with the given text.
 */
export function getWhatsAppUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
