const express = require("express");
const cors = require("cors");
const { calculate } = require("./calculator");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Root route for quick browser checks
app.get("/", (req, res) => {
  res.json({
    message: "Calculator API is running",
    endpoints: {
      health: "/health",
      calculate: "POST /calculate",
    },
  });
});

/**
 * POST /calculate
 * Body: { expression: string }
 * Returns: { result: string }
 */
app.post("/calculate", (req, res) => {
  const { expression } = req.body;
  if (typeof expression !== "string") {
    return res.status(400).json({ error: "expression must be a string" });
  }
  const result = calculate(expression);
  res.json({ result });
});

// Health check
app.get("/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Calculator backend running on http://localhost:${PORT}`);
});

module.exports = app;
