const express = require("express");
const path = require("path");
const cors = require("cors");
const sessionRoutes = require("./routes/session");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware — allow requests from your Vercel frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || "*",
}));
app.use(express.json());

// API Routes
app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from PaySplit API!" });
});

app.use("/api/session", sessionRoutes);

// In production: serve the built frontend and handle SPA routing.
// Any non-API route (like /s/abc123) serves index.html so Svelte can handle it.
if (process.env.NODE_ENV === "production") {
  const clientDist = path.join(__dirname, "../client/dist");
  app.use(express.static(clientDist));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Start server
app.listen(PORT, () => {
  console.log(`PaySplit server running at http://localhost:${PORT}`);
});
