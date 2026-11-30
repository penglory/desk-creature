import { fixedQuestions, pairedDiagnoses, states } from './data.js';
import { pairScenes, scenes } from './scenes.js';

export function scoreAnswers(answers, questionSet = fixedQuestions) {
  if (!Array.isArray(answers) || answers.length !== questionSet.length) {
    throw new Error('请完成全部题目');
  }

  const selected = questionSet.map((question, index) => {
    const choice = answers[index];
    if (!Number.isInteger(choice) || !question.options[choice]) throw new Error('答案无效');
    return { ...question.options[choice], question: question.text, number: index + 1 };
  });

  const counts = Object.fromEntries(Object.keys(states).map(id => [id, 0]));
  for (const option of selected) counts[option.state]++;

  const recentChoices = [...selected].reverse();
  // In a tie of three or more, feature the two states with the most recent hits.
  const ranked = [...new Set(recentChoices.map(option => option.state))]
    .sort((a, b) => counts[b] - counts[a]);
  const [stateId] = ranked;
  const score = counts[stateId];
  const percentage = Math.round(score * 100 / questionSet.length);
  const leaders = ranked.filter(id => counts[id] === score);
  const [, runnerUp] = leaders;
  const evidence = recentChoices.find(option => option.state === stateId);

  return {
    stateId,
    score,
    percentage,
    leaders,
    selected,
    evidence,
    secondaryState: runnerUp ? { stateId: runnerUp, score, percentage } : null,
  };
}

export function describeResult({ stateId, secondaryState, selected, evidence }) {
  const state = states[stateId];
  const recentChoices = [...selected].reverse();
  const findSceneChoice = id => recentChoices.find(option => option.state === id && scenes[option.sceneId]);
  const primaryChoice = findSceneChoice(stateId);
  const primaryScene = scenes[primaryChoice?.sceneId];
  if (!secondaryState) {
    return {
      title: state.name,
      diagnosis: primaryScene?.diagnosis ?? state.diagnosis,
      symptoms: primaryScene ? [primaryScene.symptom, ...state.symptoms.slice(1)] : state.symptoms,
      advice: primaryScene ? [primaryScene.advice, state.advice[1]] : state.advice,
      evidence: primaryChoice ?? evidence,
    };
  }

  const otherId = secondaryState.stateId;
  const other = states[otherId];
  const pairKey = [stateId, otherId].sort().join(':');
  const title = state.short + ' × ' + other.short;
  const pairScene = pairScenes[pairKey];
  if (pairScene) {
    const matchingChoices = recentChoices.filter(option => pairScene.sceneIds.includes(option.sceneId));
    if (matchingChoices.length === pairScene.sceneIds.length) {
      return {
        title,
        diagnosis: pairScene.diagnosis,
        symptoms: [pairScene.symptom, state.symptoms[2], other.symptoms[2]],
        advice: [pairScene.advice, other.advice[1]],
        evidence: matchingChoices[0],
      };
    }
  }

  const otherChoice = findSceneChoice(otherId);
  const otherScene = scenes[otherChoice?.sceneId];
  return {
    title,
    diagnosis: pairedDiagnoses[pairKey],
    symptoms: [primaryScene?.symptom ?? state.symptoms[0], otherScene?.symptom ?? other.symptoms[0], state.symptoms[1]],
    advice: [primaryScene?.advice ?? state.advice[0], otherScene?.advice ?? other.advice[0]],
    evidence: primaryChoice ?? otherChoice ?? evidence,
  };
}
