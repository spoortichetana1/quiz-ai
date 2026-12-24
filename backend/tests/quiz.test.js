const { test, after, before } = require("node:test");
const assert = require("node:assert/strict");
process.env.QUIZ_USE_MOCK = "true";
const { app, mockQuiz, shuffleOptions, validateQuiz } = require("../server");
let server, base;
before(async () => {
  server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(resolve => server.close(resolve)));

test("mock bank returns the requested number of valid, unique questions", () => {
  const quiz = mockQuiz(20);
  validateQuiz(quiz, 20);
  assert.equal(new Set(quiz.questions.map(q => q.question)).size, 20);
});
test("shuffling keeps the correct answer aligned", () => {
  const q = { question: "Pick one", options: ["A", "B", "C", "D"], answer_index: 2, explanation: "C" };
  for (let i = 0; i < 50; i++) {
    const shuffled = shuffleOptions(q);
    assert.equal(shuffled.options[shuffled.answer_index], "C");
    assert.equal(new Set(shuffled.options).size, 4);
  }
  assert.equal(q.answer_index, 2);
});
test("invalid generated questions are rejected", () => {
  const quiz = mockQuiz(1);
  quiz.questions[0].answer_index = 1.5;
  assert.throws(() => validateQuiz(quiz, 1));
});
test("health and quiz endpoints work in mock mode", async () => {
  const health = await (await fetch(base + "/health")).json();
  assert.equal(health.mock, true);
  assert.equal(health.ready, true);
  const response = await fetch(base + "/generate-quiz", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic: "Space", difficulty: "easy", count: 5 })
  });
  assert.equal(response.status, 200);
  const quiz = await response.json();
  assert.equal(quiz.mode, "mock");
  validateQuiz(quiz, 5);
});
test("invalid requests return a useful error", async () => {
  const response = await fetch(base + "/generate-quiz", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic: "Space", difficulty: "easy", count: 21 })
  });
  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).detail, "string");
});
