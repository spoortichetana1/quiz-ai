# Quiz AI

A browser-based multiple-choice quiz game with an Express backend. Generate quizzes by topic with AI, or play a built-in demo and a general knowledge bank in mock mode.

## Requirements

- Node.js 18 or newer
- Python 3 for the local frontend server

## Run locally

Install the backend dependencies:

```bash
cd backend
npm ci
cp .env.example .env
```

Edit `backend/.env` to enable mock mode with `QUIZ_USE_MOCK=true`, or set `OPENAI_API_KEY` and `QUIZ_USE_MOCK=false` for AI generation. The model can be set with `OPENAI_MODEL`. Mock mode uses general knowledge questions regardless of the requested topic.

From the repository root, run:

```bash
./start.sh
```

Open the frontend URL printed by the launcher. Set `FRONTEND_PORT` and `BACKEND_PORT` to use different ports. The launcher prints the corresponding URL and stops its own services on exit.

## Play

Choose a topic, difficulty and question count. An optional timer gives the whole quiz 30 or 60 seconds per question. Results show points and the best consecutive-correct streak. Review answers or practice missed questions. Recent scores are stored in the browser when local storage is available.

The demo quiz works without a running backend. AI generation requires a configured backend.

## Tests

```bash
cd backend
npm test
```

CI runs the backend tests and checks the frontend and launcher syntax. Tests use mock mode and do not call the AI service.

## Project layout

- `backend/server.js` — Express API and quiz generation
- `backend/tests/` — automated API and quiz tests
- `frontend/` — browser interface
- `start.sh` — local launcher
