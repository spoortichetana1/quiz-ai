# Quiz AI

A lightweight practice workspace that turns a topic into a multiple-choice quiz. Create AI-generated questions, try the built-in demo, or run the backend with a local question bank.

![Quiz AI practice workspace showing the light interface, quiz settings, practice tips and recent scores](docs/workspace.png)

## Features

- Choose a topic, difficulty, question count, and optional time limit.
- Start quickly with topic suggestions or the built-in solar system demo.
- Review explanations, track points and streaks, and practice missed questions.
- See recent scores saved in your browser.
- Use mock mode for local practice without an API key.

## Quick start

Requirements are **Node.js 18+**, **npm**, and **Python 3** for the local frontend server.

From the repository root, install the backend dependencies and create your local configuration.

```bash
cd backend
npm ci
cp -n .env.example .env
```

Open `backend/.env` in a plain-text editor. For AI generation, set your own API key and keep mock mode off.

```env
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4o
QUIZ_USE_MOCK=false
PORT=8000
```

For offline practice, set `QUIZ_USE_MOCK=true` instead. Mock mode draws from a general knowledge bank and does not use the requested topic or difficulty. AI generation uses the OpenAI API and may incur usage charges.

Return to the repository root and start both services.

```bash
cd ..
./start.sh
```

Open **http://127.0.0.1:5500** in your browser. Press **Ctrl+C** in the terminal to stop the services.

On macOS, you can open the configuration in TextEdit from the repository root with `open -e backend/.env`. Keep your API key private and out of commits.

## How it works

```mermaid
flowchart LR
    A["Browser workspace"] -->|Generate quiz| B["Express API"]
    B --> C{"Generation mode"}
    C -->|AI| D["OpenAI API"]
    C -->|Mock| E["Local question bank"]
    D --> F["Validated quiz"]
    E --> F
    F --> A
    A --> G["Local score history"]
```

The browser presents questions and calculates results locally. The backend generates and validates AI quizzes or selects questions from the mock bank.

## Project layout

```text
quiz-ai/
├── backend/
│   ├── server.js          Express API and quiz generation
│   ├── package.json       Dependencies and commands
│   ├── package-lock.json  Reproducible dependency versions
│   ├── .env.example       Configuration template
│   └── tests/             Automated backend tests
├── frontend/
│   ├── index.html         Page structure
│   ├── style.css          Responsive light theme
│   └── script.js          Quiz flow and browser interactions
├── docs/                  README visuals
└── start.sh               Local launcher
```

## Development

Run the backend tests from `backend/`.

```bash
npm test
```

The tests use mock mode and do not call the AI service. CI also checks the frontend and launcher syntax.

For custom ports, set `FRONTEND_PORT` and `BACKEND_PORT` when starting the launcher. Use the URL it prints.

```bash
FRONTEND_PORT=5501 BACKEND_PORT=8001 ./start.sh
```

## Troubleshooting

- **Setup needed** — Check that `backend/.env` has an API key or that mock mode is enabled. Restart the launcher after editing the file.
- **Offline** — Start the backend and confirm the browser is using the URL printed by the launcher.
- **Generation failed** — Check your API account, model setting, and connection. You can use the demo quiz while troubleshooting.
- **Port already in use** — Choose different ports using the environment variables above.

The built-in demo works without the backend. Recent scores are stored in the browser and may disappear if its local storage is cleared.
