import React, { useState, useCallback, useEffect } from "react";
import "./App.css";

// ─── Button configuration ────────────────────────────────────────────────────
const BUTTONS = [
  { label: "C",   action: "clear",    cls: "btn-fn" },
  { label: "+/-", action: "negate",   cls: "btn-fn" },
  { label: "%",   action: "append",   value: "%",   cls: "btn-fn" },
  { label: "÷",   action: "operator", value: "÷",   cls: "btn-op" },

  { label: "7",   action: "append",   value: "7" },
  { label: "8",   action: "append",   value: "8" },
  { label: "9",   action: "append",   value: "9" },
  { label: "×",   action: "operator", value: "×",   cls: "btn-op" },

  { label: "4",   action: "append",   value: "4" },
  { label: "5",   action: "append",   value: "5" },
  { label: "6",   action: "append",   value: "6" },
  { label: "-",   action: "operator", value: "-",   cls: "btn-op" },

  { label: "1",   action: "append",   value: "1" },
  { label: "2",   action: "append",   value: "2" },
  { label: "3",   action: "append",   value: "3" },
  { label: "+",   action: "operator", value: "+",   cls: "btn-op" },

  { label: "^",   action: "operator", value: "^",   cls: "btn-exp" },
  { label: "0",   action: "append",   value: "0" },
  { label: ".",   action: "decimal" },
  { label: "=",   action: "equals",               cls: "btn-eq" },
];

// Operators for display replacement logic
const OPERATORS = ["+", "-", "×", "÷", "%", "^"];

export default function App() {
  const [expression, setExpression] = useState("");
  const [display, setDisplay] = useState("0");
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ── Core handlers ──────────────────────────────────────────────────────────

  const handleClear = useCallback(() => {
    setExpression("");
    setDisplay("0");
    setJustEvaluated(false);
    setError(null);
  }, []);

  const handleBackspace = useCallback(() => {
    setExpression((prev) => {
      const next = prev.slice(0, -1);
      setDisplay(next || "0");
      return next;
    });
    setJustEvaluated(false);
  }, []);

  const handleAppend = useCallback(
    (value) => {
      setExpression((prev) => {
        // After evaluation, start fresh unless operator pressed (handled in handleOperator)
        const base = justEvaluated ? "" : prev;
        const next = base + value;
        setDisplay(next);
        return next;
      });
      setJustEvaluated(false);
      setError(null);
    },
    [justEvaluated]
  );

  const handleOperator = useCallback(
    (op) => {
      setExpression((prev) => {
        // If last char is already an operator, replace it
        const lastChar = prev.slice(-1);
        const base =
          OPERATORS.includes(lastChar) ? prev.slice(0, -1) : prev;
        // After evaluation, continue from result
        const start = justEvaluated ? display : base;
        const next = start + " " + op + " ";
        setDisplay(next);
        return next;
      });
      setJustEvaluated(false);
      setError(null);
    },
    [justEvaluated, display]
  );

  const handleDecimal = useCallback(() => {
    setExpression((prev) => {
      // Find the last number token; don't add a second dot
      const parts = prev.split(/[\+\-×÷\^%]/);
      const lastPart = parts[parts.length - 1];
      if (lastPart.includes(".")) return prev;
      const next = (prev || "0") + ".";
      setDisplay(next);
      return next;
    });
    setJustEvaluated(false);
  }, []);

  const handleNegate = useCallback(() => {
    setExpression((prev) => {
      if (!prev) return prev;
      // Toggle leading minus on the current number
      const next = prev.startsWith("-") ? prev.slice(1) : "-" + prev;
      setDisplay(next);
      return next;
    });
  }, []);

  const handleEquals = useCallback(async () => {
    if (!expression) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expression }),
      });
      const data = await res.json();
      const result = data.result ?? "Error";
      setDisplay(result);
      setExpression(result);
      setJustEvaluated(true);
    } catch {
      setDisplay("Error");
      setError("Network error — is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [expression]);

  // ── Button dispatcher ──────────────────────────────────────────────────────

  const handleButton = useCallback(
    (btn) => {
      switch (btn.action) {
        case "clear":    handleClear(); break;
        case "negate":   handleNegate(); break;
        case "decimal":  handleDecimal(); break;
        case "operator": handleOperator(btn.value); break;
        case "equals":   handleEquals(); break;
        case "append":   handleAppend(btn.value); break;
        default: break;
      }
    },
    [handleClear, handleNegate, handleDecimal, handleOperator, handleEquals, handleAppend]
  );

  // ── Keyboard support ───────────────────────────────────────────────────────

  useEffect(() => {
    const onKey = (e) => {
      if (e.key >= "0" && e.key <= "9") handleAppend(e.key);
      else if (e.key === ".") handleDecimal();
      else if (e.key === "+") handleOperator("+");
      else if (e.key === "-") handleOperator("-");
      else if (e.key === "*") handleOperator("×");
      else if (e.key === "/") { e.preventDefault(); handleOperator("÷"); }
      else if (e.key === "%") handleOperator("%");
      else if (e.key === "^") handleOperator("^");
      else if (e.key === "Enter" || e.key === "=") handleEquals();
      else if (e.key === "Backspace") handleBackspace();
      else if (e.key === "Escape") handleClear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleAppend, handleDecimal, handleOperator, handleEquals, handleBackspace, handleClear]);

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="calc-shell">
      <div className="calc-body">
        {/* Header strip */}
        <div className="calc-brand">CALC</div>

        {/* Display */}
        <div className="calc-display">
          <div className="display-expression">{expression || "0"}</div>
          <div className={`display-main ${loading ? "loading" : ""}`}>
            {loading ? "…" : display}
          </div>
          {error && <div className="display-error">{error}</div>}
        </div>

        {/* Backspace shortcut row */}
        <div className="backspace-row">
          <button className="btn-back" onClick={handleBackspace} aria-label="Backspace">
            ⌫
          </button>
        </div>

        {/* Button grid */}
        <div className="calc-grid">
          {BUTTONS.map((btn) => (
            <button
              key={btn.label}
              className={`calc-btn ${btn.cls || "btn-num"}`}
              onClick={() => handleButton(btn)}
              aria-label={btn.label}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
