import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

// Mock fetch globally
beforeEach(() => {
  global.fetch = jest.fn();
});
afterEach(() => jest.resetAllMocks());

const mockCalc = (result) =>
  global.fetch.mockResolvedValueOnce({
    json: async () => ({ result }),
  });

describe("Calculator display", () => {
  test("shows 0 on initial render", () => {
    render(<App />);
    expect(screen.getAllByText("0").length).toBeGreaterThan(0);
  });

  test("updates display when number is pressed", () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText("5"));
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  test("builds multi-digit expression", () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText("1"));
    fireEvent.click(screen.getByLabelText("2"));
    fireEvent.click(screen.getByLabelText("3"));
    expect(screen.getByText("123")).toBeInTheDocument();
  });
});

describe("Calculator operations", () => {
  test("clears display on C", () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText("7"));
    fireEvent.click(screen.getByLabelText("C"));
    expect(screen.getAllByText("0").length).toBeGreaterThan(0);
  });

  test("backspace removes last character", () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText("4"));
    fireEvent.click(screen.getByLabelText("2"));
    fireEvent.click(screen.getByLabelText("Backspace"));
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  test("calls /calculate and shows result on =", async () => {
    mockCalc("9");
    render(<App />);
    fireEvent.click(screen.getByLabelText("4"));
    fireEvent.click(screen.getByLabelText("+"));
    fireEvent.click(screen.getByLabelText("5"));
    fireEvent.click(screen.getByLabelText("="));
    await waitFor(() => expect(screen.getByText("9")).toBeInTheDocument());
    expect(global.fetch).toHaveBeenCalledWith(
      "/calculate",
      expect.objectContaining({ method: "POST" })
    );
  });

  test("shows error when fetch fails", async () => {
    global.fetch.mockRejectedValueOnce(new Error("Network error"));
    render(<App />);
    fireEvent.click(screen.getByLabelText("1"));
    fireEvent.click(screen.getByLabelText("="));
    await waitFor(() =>
      expect(screen.getByText(/Network error/i)).toBeInTheDocument()
    );
  });
});

describe("Exponentiation feature", () => {
  test("^ button appears in grid", () => {
    render(<App />);
    expect(screen.getByLabelText("^")).toBeInTheDocument();
  });

  test("sends expression with ^ to backend", async () => {
    mockCalc("8");
    render(<App />);
    fireEvent.click(screen.getByLabelText("2"));
    fireEvent.click(screen.getByLabelText("^"));
    fireEvent.click(screen.getByLabelText("3"));
    fireEvent.click(screen.getByLabelText("="));
    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body.expression).toContain("^");
  });
});
