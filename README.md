# Calculator App

A full-stack calculator — React frontend + Node.js/Express backend — built as a monorepo.

## Project Structure

```
calculator-app/
├── amplify.yml          ← AWS Amplify build config
├── package.json         ← Root convenience scripts
├── backend/
│   ├── package.json
│   └── src/
│       ├── index.js         ← Express server (POST /calculate)
│       ├── calculator.js    ← calculate(expression) core logic
│       └── calculator.test.js
└── frontend/
    ├── package.json
    └── src/
        ├── App.js           ← React calculator UI
        ├── App.css
        ├── App.test.js
        └── index.js
```

## Features

- Numbers 0–9, decimal point
- Operators: `+`, `-`, `×`, `÷`, `%`, `^` (exponentiation)
- `+/-` to negate, `C` to clear, `⌫` backspace
- Live expression display + result display
- Full keyboard support (numbers, operators, Enter, Backspace, Escape)
- Frontend handles Clear/Backspace locally; `=` calls the backend

---

## Running Locally

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Start the backend (port 3001)

```bash
npm run dev:backend
```

### 3. Start the frontend (port 3000)

```bash
npm run dev:frontend
```

The frontend proxies `/calculate` to `localhost:3001` via CRA's `proxy` field.

---

## Running Tests

```bash
# Backend unit + integration tests
npm run test:backend

# Frontend component tests
npm run test:frontend

# Both
npm test
```

### Intentionally breaking tests (Amplify activity)

To verify Amplify blocks a failing build:
1. Open `backend/src/calculator.js`
2. Change `return String(rounded)` to `return "broken"`
3. Push to GitHub — Amplify will run `npm test` and **fail the deployment**
4. Revert the change to restore green builds

---

## Deploying to AWS Amplify

1. Push this repo to GitHub.
2. Go to **AWS Console → Amplify → New App → Host web app**.
3. Connect your GitHub account and select this repo + branch.
4. Check **"My app is a monorepo"** and set the root to `frontend`.
5. Amplify auto-detects `amplify.yml` — review and confirm.
6. Click **Save and deploy**.

Amplify will run frontend tests, then build. Any test failure blocks deployment.

---

## API Reference

### `POST /calculate`

| Field      | Type   | Description                         |
|------------|--------|-------------------------------------|
| expression | string | e.g. `"2 ^ 10"`, `"3 × 4 + 1"`    |

**Response**

```json
{ "result": "1024" }
```

Supports: `+`, `-`, `×` / `x`, `÷` / `/`, `%`, `^` / `**`
