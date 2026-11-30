import { questions, states } from './data.js';

export function scoreAnswers(answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length) {
    throw new Error('请完成全部题目');
  }

  const selected = questions.map((question, index) => {
    const choice = answers[index];
    if (!Number.isInteger(choice) || !question.options[choice]) throw new Error('答案无效');
    return question.options[choice].state;
  });

  const counts = Object.fromEntries(Object.keys(states).map(id => [id, 0]));
  for (const id of selected) counts[id]++;

  // When Q8 is outside the tie, use the most recent answer among the tied states.
  const ranked = [...new Set([...selected].reverse())].sort((a, b) => counts[b] - counts[a]);
  const [stateId, runnerUp] = ranked;
  const score = counts[stateId];
  const percentage = Math.round(score * 100 / questions.length);
  return {
    stateId,
    score,
    percentage,
    secondaryState: counts[runnerUp] === score
      ? { stateId: runnerUp, score, percentage }
      : null,
  };
}
