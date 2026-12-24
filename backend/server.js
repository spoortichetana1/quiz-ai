const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const app = express();
const key = process.env.OPENAI_API_KEY?.trim();
const mock = process.env.QUIZ_USE_MOCK === "true";
const model = process.env.OPENAI_MODEL || "gpt-4o";
app.use(cors());
app.use(express.json());

const bank = [
  ["Which planet is known as the Red Planet?", ["Mars", "Venus", "Earth", "Jupiter"], "Mars has iron oxides on its surface."],
  ["What is the largest ocean on Earth?", ["Pacific", "Atlantic", "Indian", "Arctic"], "The Pacific covers more area than any other ocean."],
  ["What process do plants use to convert light into chemical energy?", ["Photosynthesis", "Respiration", "Evaporation", "Condensation"], "Photosynthesis uses light to produce sugars."],
  ["Which continent contains the Sahara Desert?", ["Africa", "Asia", "Europe", "Australia"], "The Sahara stretches across northern Africa."],
  ["How many sides does a hexagon have?", ["Six", "Five", "Seven", "Eight"], "A hexagon has six sides."],
  ["Which instrument measures temperature?", ["Thermometer", "Barometer", "Compass", "Altimeter"], "A thermometer measures temperature."],
  ["What is the capital of Japan?", ["Tokyo", "Kyoto", "Osaka", "Seoul"], "Tokyo is Japan's capital."],
  ["Which gas do humans need for aerobic respiration?", ["Oxygen", "Nitrogen", "Helium", "Neon"], "Cells use oxygen to release energy aerobically."],
  ["What is the freezing point of pure water at standard pressure?", ["0°C", "10°C", "50°C", "100°C"], "Pure water freezes at 0°C at standard pressure."],
  ["Which animal is a mammal?", ["Dolphin", "Shark", "Trout", "Octopus"], "Dolphins breathe air and nurse their young."],
  ["What is the largest planet in our solar system?", ["Jupiter", "Saturn", "Earth", "Mars"], "Jupiter is the largest planet."],
  ["Which planet has the most prominent rings?", ["Saturn", "Earth", "Mercury", "Venus"], "Saturn's bright rings are especially visible."],
  ["What is 12 multiplied by 8?", ["96", "86", "108", "104"], "Twelve times eight equals 96."],
  ["Which organ pumps blood around the body?", ["Heart", "Lung", "Liver", "Kidney"], "The heart circulates blood."],
  ["What is the closest star to Earth?", ["The Sun", "Sirius", "Polaris", "Vega"], "The Sun is our nearest star."],
  ["Which shape has three sides?", ["Triangle", "Square", "Pentagon", "Circle"], "A triangle has three sides."],
  ["What do bees collect from flowers to make honey?", ["Nectar", "Sand", "Clay", "Dew"], "Honeybees collect nectar and process it into honey."],
  ["Which language is primarily spoken in Brazil?", ["Portuguese", "Spanish", "French", "Italian"], "Portuguese is Brazil's official language."],
  ["What is the chemical symbol for gold?", ["Au", "Ag", "Fe", "Cu"], "Au comes from the Latin word aurum."],
  ["How many minutes are in an hour?", ["60", "30", "100", "90"], "An hour contains 60 minutes."],
  ["Which force pulls objects toward Earth?", ["Gravity", "Friction", "Magnetism", "Buoyancy"], "Gravity attracts masses toward one another."]
];

function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function shuffleOptions(question) {
  const indices = shuffle([0, 1, 2, 3]);
  return { ...question, options: indices.map(i => question.options[i]),
    answer_index: indices.indexOf(question.answer_index) };
}

function mockQuiz(count) {
  return {
    topic: "General knowledge demo", difficulty: "easy", mode: "mock",
    questions: shuffle(bank).slice(0, count).map(([question, options, explanation]) =>
      shuffleOptions({ question, options, answer_index: 0, explanation }))
  };
}

function validateQuiz(quiz, count) {
  if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length !== count)
    throw new Error("The generated quiz has the wrong number of questions.");
  for (const q of quiz.questions) {
    if (!q || typeof q.question !== "string" || !q.question.trim() ||
        !Array.isArray(q.options) || q.options.length !== 4 ||
        q.options.some(o => typeof o !== "string" || !o.trim()) ||
        new Set(q.options.map(o => o.trim().toLowerCase())).size !== 4 ||
        !Number.isInteger(q.answer_index) || q.answer_index < 0 || q.answer_index > 3 ||
        typeof q.explanation !== "string" || !q.explanation.trim())
      throw new Error("The generated quiz contains an invalid question.");
  }
}

async function generateQuiz(topic, difficulty, count) {
  if (mock) return mockQuiz(count);
  if (!key) throw new Error("Configure an API key or enable mock mode.");
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model, temperature: 0.7, max_tokens: Math.min(16000, 400 + count * 350),
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Generate accurate multiple-choice quizzes. Return a JSON object with a questions array. Each question has question (string), options (four distinct strings), answer_index (integer 0-3), and explanation (string). Avoid ambiguous questions." },
        { role: "user", content: JSON.stringify({ topic, difficulty, count }) }
      ]
    })
  });
  if (!response.ok) throw new Error("The AI service could not generate a quiz. Please try again.");
  const data = await response.json();
  const quiz = JSON.parse(data.choices?.[0]?.message?.content || "{}");
  validateQuiz(quiz, count);
  return { topic, difficulty, mode: "ai", questions: quiz.questions.map(shuffleOptions) };
}

app.get("/health", (req, res) => res.json({ status: "ok", mock, ready: mock || !!key }));
app.post("/generate-quiz", async (req, res) => {
  const { topic, difficulty = "medium", count = 5 } = req.body || {};
  if (typeof topic !== "string" || topic.trim().length < 2 || topic.trim().length > 80)
    return res.status(400).json({ detail: "Enter a topic between 2 and 80 characters." });
  if (!["easy", "medium", "hard"].includes(difficulty) || !Number.isInteger(count) || count < 1 || count > 20)
    return res.status(400).json({ detail: "Choose a valid difficulty and 1–20 questions." });
  try {
    res.json(await generateQuiz(topic.trim(), difficulty, count));
  } catch (error) {
    res.status(502).json({ detail: error.message || "Quiz generation failed." });
  }
});

if (require.main === module) {
  const port = process.env.PORT || 8000;
  const host = process.env.HOST || "127.0.0.1";
  app.listen(port, host, () => console.log(`Quiz backend running on http://${host}:${port}`));
}
module.exports = { app, mockQuiz, shuffleOptions, validateQuiz };
