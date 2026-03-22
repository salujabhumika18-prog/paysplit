/**
 * db.js — Redis connection
 *
 * WHY A SEPARATE FILE?
 * Both the routes and index.js need access to the same Redis client.
 * By putting it here, we create it once and import it everywhere.
 *
 * HOW REDIS WORKS (simplified):
 * Redis is a "key-value store" — think of it like a giant JavaScript object
 * that lives outside your app. You set a key to a value, and get it back later.
 *
 *   redis.set("session:abc123", '{"items": [...]}')
 *   redis.get("session:abc123")  // → '{"items": [...]}'
 *
 * Unlike a regular variable, Redis data survives server restarts.
 * We also set an expiry (TTL) so sessions auto-delete after 24 hours.
 */

const { createClient } = require("redis");

const redis = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redis.on("error", (err) => {
  console.error("Redis connection error:", err.message);
});

// Connect when this module is first imported
redis.connect();

module.exports = redis;
