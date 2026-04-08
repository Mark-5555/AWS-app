const request = require("supertest");
const app = require("../src/index");
const { calculate } = require("../src/calculator");

// ─── Unit tests for calculate() ──────────────────────────────────────────────

describe("calculate() - basic arithmetic", () => {
  test("addition", () => expect(calculate("1 + 2")).toBe("3"));
  test("subtraction", () => expect(calculate("10 - 4")).toBe("6"));
  test("multiplication with *", () => expect(calculate("3 * 4")).toBe("12"));
  test("multiplication with ×", () => expect(calculate("3 × 4")).toBe("12"));
  test("multiplication with x", () => expect(calculate("3 x 4")).toBe("12"));
  test("division with /", () => expect(calculate("8 / 2")).toBe("4"));
  test("division with ÷", () => expect(calculate("8 ÷ 2")).toBe("4"));
  test("modulo", () => expect(calculate("10 % 3")).toBe("1"));
  test("exponentiation with **", () => expect(calculate("2 ** 3")).toBe("8"));
  test("exponentiation with ^", () => expect(calculate("2 ^ 3")).toBe("8"));
});

describe("calculate() - decimals & negatives", () => {
  test("decimal result", () => expect(calculate("1 / 4")).toBe("0.25"));
  test("floating point noise fix", () => expect(calculate("0.1 + 0.2")).toBe("0.3"));
  test("negative result", () => expect(calculate("3 - 10")).toBe("-7"));
  test("negative input", () => expect(calculate("-5 + 2")).toBe("-3"));
});

describe("calculate() - order of operations", () => {
  test("PEMDAS: multiplication before addition", () =>
    expect(calculate("2 + 3 * 4")).toBe("14"));
  test("chained operations", () =>
    expect(calculate("100 / 5 / 4")).toBe("5"));
  test("exponent precedence", () =>
    expect(calculate("2 + 2 ** 3")).toBe("10"));
});

describe("calculate() - edge cases", () => {
  test("empty string returns 0", () => expect(calculate("")).toBe("0"));
  test("single number", () => expect(calculate("42")).toBe("42"));
  test("division by zero", () =>
    expect(calculate("5 / 0")).toBe("Cannot divide by 0"));
  test("invalid expression returns Error", () =>
    expect(calculate("abc")).toBe("Error"));
  test("null returns 0", () => expect(calculate(null)).toBe("0"));
});

// ─── Integration tests for POST /calculate ───────────────────────────────────

describe("POST /calculate", () => {
  test("returns correct result", async () => {
    const res = await request(app)
      .post("/calculate")
      .send({ expression: "5 + 5" });
    expect(res.status).toBe(200);
    expect(res.body.result).toBe("10");
  });

  test("handles multiplication symbol", async () => {
    const res = await request(app)
      .post("/calculate")
      .send({ expression: "6 × 7" });
    expect(res.status).toBe(200);
    expect(res.body.result).toBe("42");
  });

  test("handles exponentiation", async () => {
    const res = await request(app)
      .post("/calculate")
      .send({ expression: "2 ^ 10" });
    expect(res.status).toBe(200);
    expect(res.body.result).toBe("1024");
  });

  test("returns 400 for non-string expression", async () => {
    const res = await request(app)
      .post("/calculate")
      .send({ expression: 123 });
    expect(res.status).toBe(400);
  });

  test("health check", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
