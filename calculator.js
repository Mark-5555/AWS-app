/**
 * calculate(expression) - Evaluates a calculator expression string.
 *
 * Supports: +, -, *, /, %, ** (exponentiation)
 * Normalizes display symbols (×, ÷, x) to JS operators.
 *
 * @param {string} expression
 * @returns {string} The result, or an error message
 */
function calculate(expression) {
  if (!expression || expression.trim() === "") {
    return "0";
  }

  try {
    // Normalize display symbols to JS operators
    let expr = expression
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/x/g, "*")
      .replace(/\^/g, "**");

    // Safety check: only allow numbers, operators, parens, dots, spaces
    if (!/^[\d\s\+\-\*\/\%\.\(\)\^]+$/.test(expr)) {
      return "Error";
    }

    // Prevent division by zero with a readable message
    if (/\/\s*0(?!\.)/.test(expr)) {
      return "Cannot divide by 0";
    }

    // eslint-disable-next-line no-new-func
    const result = Function('"use strict"; return (' + expr + ")")();

    if (!isFinite(result)) {
      return "Error";
    }

    // Format: avoid floating-point noise (e.g. 0.1 + 0.2 = 0.3, not 0.30000000000000004)
    const rounded = parseFloat(result.toPrecision(12));
    return String(rounded);
  } catch {
    return "Error";
  }
}

module.exports = { calculate };
