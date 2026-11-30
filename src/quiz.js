import { questions, states } from './data.js';

const optionsPerQuestion = 4;

function shuffle(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
  }
  return shuffled;
}

export function drawQuizLayout(random = Math.random) {
  const stateIds = shuffle(Object.keys(states), random);
  const totalSlots = questions.length * optionsPerQuestion;
  const minAppearances = Math.floor(totalSlots / stateIds.length);
  const extraSlots = totalSlots % stateIds.length;
  const slots = questions.map(() => new Set());
  const available = new Map(stateIds.map(id => [
    id,
    shuffle(questions.flatMap((question, index) =>
      question.options.some(option => option.state === id) ? [index] : []), random),
  ]));

  // Move an existing pick to another compatible question when a row is full.
  function place(id, visitedStates, visitedQuestions) {
    if (visitedStates.has(id)) return false;
    visitedStates.add(id);

    for (const index of available.get(id)) {
      const row = slots[index];
      if (row.has(id) || visitedQuestions.has(index)) continue;
      visitedQuestions.add(index);

      if (row.size < optionsPerQuestion) {
        row.add(id);
        return true;
      }

      for (const other of shuffle(row, random)) {
        if (place(other, visitedStates, visitedQuestions)) {
          row.delete(other);
          row.add(id);
          return true;
        }
      }
    }
    return false;
  }

  stateIds.forEach((id, index) => {
    const appearances = minAppearances + Number(index < extraSlots);
    for (let count = 0; count < appearances; count++) {
      if (!place(id, new Set(), new Set())) throw new Error('题库无法分配本轮选项');
    }
  });

  return slots.map((row, index) => shuffle(
    [...row].map(id => questions[index].options.findIndex(option => option.state === id)),
    random,
  ));
}

export function questionsFromLayout(layout) {
  if (!Array.isArray(layout) || layout.length !== questions.length) return null;

  const valid = questions.every((question, index) => {
    const row = layout[index];
    return Array.isArray(row) && row.length === optionsPerQuestion
      && Array.from(row).every(choice => Number.isInteger(choice) && question.options[choice])
      && new Set(row.map(choice => question.options[choice].state)).size === optionsPerQuestion;
  });
  if (!valid) return null;

  return questions.map((question, index) => ({
    ...question,
    options: layout[index].map(choice => question.options[choice]),
  }));
}
