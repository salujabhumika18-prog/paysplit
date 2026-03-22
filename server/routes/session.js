/**
 * routes/session.js — CRUD routes for split sessions
 *
 * DATA MODEL (stored as JSON string in Redis):
 *
 *   key:   "session:<id>"      e.g. "session:a3xK9m"
 *   TTL:   24 hours (86400 seconds)
 *   value: {
 *     id:          "a3xK9m",
 *     createdAt:   "2026-03-22T17:00:00.000Z",
 *     items:       [{ id: "uuid-1", name: "Butter Chicken", price: 350 }, ...],
 *     people:      ["Rahul", "Priya", "Amit"],
 *     assignments: { "uuid-1": ["Rahul", "Priya"], ... },
 *     splitMode:   "items" | "total",
 *     receiptTotal: 700,
 *     upiId:       "rahul@okaxis",
 *     upiName:     "Rahul"
 *   }
 *
 * WHY THIS SHAPE?
 * It mirrors the frontend state exactly (items, friends, assignments),
 * so saving and loading requires zero transformation.
 */

const express = require("express");
const crypto = require("crypto");
const redis = require("../db");

const router = express.Router();

// How long sessions live in Redis (24 hours in seconds)
const SESSION_TTL = 60 * 60 * 24;

/**
 * Generate a short, URL-friendly ID like "a3xK9m"
 *
 * HOW IT WORKS:
 * 1. crypto.randomBytes(4) generates 4 random bytes (32 bits of randomness)
 * 2. .toString("base64url") converts to URL-safe characters (A-Z, a-z, 0-9, -, _)
 * 3. Result is 6 characters — short enough to share, random enough to be unique
 *
 * 4 bytes = ~4 billion possible IDs, plenty for a learning project.
 */
function generateId() {
  return crypto.randomBytes(4).toString("base64url");
}

// ─── POST /api/session ────────────────────────────────────────────
// Creates a new split session and returns its ID.
//
// Request body (all fields optional — you can create an empty session):
//   { items?: [...], people?: [...], assignments?: {...} }
//
// Response:
//   { id: "a3xK9m", ...full session object }
router.post("/", async (req, res) => {
  try {
    const id = generateId();
    const {
      items = [],
      people = [],
      assignments = {},
      splitMode = "items",
      receiptTotal = null,
      upiId = "",
      upiName = "",
    } = req.body;

    const session = {
      id,
      createdAt: new Date().toISOString(),
      items,
      people,
      assignments,
      splitMode,
      receiptTotal,
      upiId,
      upiName,
    };

    // Store in Redis as a JSON string with a 24-hour expiry
    // "EX" means "expire after this many seconds"
    await redis.set(`session:${id}`, JSON.stringify(session), { EX: SESSION_TTL });

    res.status(201).json(session);
  } catch (err) {
    console.error("Failed to create session:", err);
    res.status(500).json({ error: "Failed to create session" });
  }
});

// ─── GET /api/session/:id ─────────────────────────────────────────
// Retrieves a session by its short ID.
//
// Response:
//   200 + session object if found
//   404 if not found or expired
router.get("/:id", async (req, res) => {
  try {
    const data = await redis.get(`session:${req.params.id}`);

    if (!data) {
      return res.status(404).json({ error: "Session not found or expired" });
    }

    res.json(JSON.parse(data));
  } catch (err) {
    console.error("Failed to get session:", err);
    res.status(500).json({ error: "Failed to retrieve session" });
  }
});

// ─── PUT /api/session/:id ─────────────────────────────────────────
// Updates an existing session. Merges the request body into the session.
//
// Request body (all fields optional — only send what changed):
//   { items?: [...], people?: [...], assignments?: {...} }
//
// Response:
//   200 + updated session object
//   404 if session doesn't exist
//
// WHY MERGE, NOT REPLACE?
// If the frontend only sends { people: ["Rahul", "Priya"] }, we don't want
// to wipe out items and assignments. So we spread the existing data first,
// then overwrite with whatever the client sent.
router.put("/:id", async (req, res) => {
  try {
    const key = `session:${req.params.id}`;
    const data = await redis.get(key);

    if (!data) {
      return res.status(404).json({ error: "Session not found or expired" });
    }

    const existing = JSON.parse(data);

    // Merge: existing fields are kept unless the request overrides them
    const updated = {
      ...existing,
      ...req.body,
      id: existing.id,             // never let the client change the ID
      createdAt: existing.createdAt, // never let the client change creation time
    };

    // Save back to Redis and RESET the 24-hour timer
    // (so active sessions don't expire while people are using them)
    await redis.set(key, JSON.stringify(updated), { EX: SESSION_TTL });

    res.json(updated);
  } catch (err) {
    console.error("Failed to update session:", err);
    res.status(500).json({ error: "Failed to update session" });
  }
});

module.exports = router;
