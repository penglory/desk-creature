import { fixedQuestions, legacyQuestions, previousQuestions, questions, states, disclaimer } from './data.js';
import { drawQuizLayout, questionsFromLayout } from './quiz.js';
import { describeResult, scoreAnswers } from './score.js';

const app = document.querySelector('#app');
const shareDialog = document.querySelector('#share-dialog');
const currentVersion = 4;
const questionVersions = [null, legacyQuestions, previousQuestions, fixedQuestions];
const storageKey = 'desk-creature:v2';
const letters = 'ABCD';
const lowConcentration = '浓度不高，说明你最近还在伪装正常';
const total = questions.length;

const sprites = {
  malou: ['..1111..', '.122221.', '11222211', '12244221', '12333321', '.134431.', '..1111..'],
  npc: ['..1111..', '.122221.', '.124421.', '.122221.', '..1111..', '.133331.', '11111111'],
  printer: ['..1111..', '..1221..', '.112211.', '13333331', '13433331', '11111111', '..1221..'],
  plant: ['...2.2..', '..2222..', '.22222..', '...22...', '.111111.', '..3333..', '..1111..'],
  tailor: ['......2.', '.....22.', '....22..', '...22...', '.112....', '132311..', '.1111...'],
  submarine: ['...11...', '...13...', '..1111..', '.122221.', '12424221', '.122221.', '..1111..'],
  robot: ['...2....', '...1....', '.111111.', '13433431', '13433431', '.333333.', '..1111..'],
  hamster: ['.11..11.', '.121121.', '.133331.', '13433431', '13222231', '.132231.', '..1111..'],
  translator: ['.11111..', '1333331.', '1343431.', '1333331.', '.111311.', '...111..', '........'],
  gatekeeper: ['..1111..', '.122221.', '12244221', '12222221', '.122221.', '..1331..', '...11...'],
  detective: ['.1111...', '123321..', '134431..', '134431..', '123321..', '.111121.', '.....121'],
  connector: ['..1111..', '.122221.', '13244231', '13222231', '.122221.', '..111.1.', '....111.'],
};

const palettes = {
  malou: ['#542e30', '#ab693f', '#f6bd84', '#351f27'],
  npc: ['#332961', '#ad9ae7', '#7861bb', '#332961'],
  printer: ['#502843', '#fff4ed', '#ef776d', '#fff0aa'],
  plant: ['#394f2e', '#6ba23f', '#df8858'],
  tailor: ['#522451', '#7943a7', '#ef91bd'],
  submarine: ['#203955', '#60a8df', '#91c7e5', '#ffffd4'],
  robot: ['#342f68', '#b989ec', '#7790da', '#eafa9e'],
  hamster: ['#62362b', '#ffe2a7', '#df8b54', '#39252a'],
  translator: ['#215c54', '#78bca6', '#8ddbca', '#f2fff5'],
  gatekeeper: ['#68431f', '#f4b55f', '#ffe9a9', '#fff8d8'],
  detective: ['#57371e', '#b57b43', '#96b9cf', '#ecfaff'],
  connector: ['#353c72', '#acbaf3', '#728bd7', '#f5f8ff'],
};

const spriteUrls = Object.fromEntries(Object.entries(sprites).map(([id, rows]) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel === '.') return;
    ctx.fillStyle = palettes[id][Number(pixel) - 1];
    ctx.fillRect(x * 4, y * 4 + 2, 4, 4);
  }));
  return [id, canvas.toDataURL()];
}));

function questionsFor(version, layout) {
  return version === currentVersion ? questionsFromLayout(layout) : questionVersions[version];
}

function validAnswers(values, questionSet) {
  if (!questionSet || !Array.isArray(values) || values.length > questionSet.length) return [];
  return Array.from(values).every((value, index) => Number.isInteger(value) && questionSet[index].options[value])
    ? values
    : [];
}

function readSession() {
  const empty = {
    answers: [], quizVersion: currentVersion, quizLayout: null,
    lastAnswers: [], lastVersion: currentVersion, lastLayout: null,
  };
  try {
    const stored = localStorage.getItem(storageKey);
    const saved = JSON.parse(stored ?? localStorage.getItem('desk-creature:v1'));
    if (!saved) return empty;

    const savedVersion = version => {
      if (stored === null) return 1;
      return version === currentVersion || (Number.isInteger(version) && questionVersions[version])
        ? version : 2;
    };
    const quizVersion = savedVersion(saved.quizVersion);
    const lastVersion = savedVersion(saved.lastVersion);
    const quizQuestions = questionsFor(quizVersion, saved.quizLayout);
    const progress = validAnswers(saved.answers, quizQuestions);
    const last = validAnswers(saved.lastAnswers, questionsFor(lastVersion, saved.lastLayout));
    const completed = progress.length === total;
    const hasDraft = !completed && (progress.length > 0 || (quizVersion === currentVersion && quizQuestions));
    return {
      answers: completed ? [] : progress,
      quizVersion: hasDraft ? quizVersion : currentVersion,
      quizLayout: hasDraft && quizVersion === currentVersion ? saved.quizLayout : null,
      lastAnswers: completed ? progress : last.length === total ? last : [],
      lastVersion: completed ? quizVersion : lastVersion,
      lastLayout: completed ? saved.quizLayout : saved.lastLayout,
    };
  } catch {
    return empty;
  }
}

const session = readSession();
let view = 'intro';
let timer;
let picking = false;
let result;
let shareFile;
let shareUrl;
let shareRequest = 0;
let captureLibrary;

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(session));
  } catch {
    // The current attempt still works with browser storage turned off.
  }
}

function sprite(id) {
  return `<span class="sprite" style="background:${states[id].color}" aria-hidden="true"><img src="${spriteUrls[id]}" width="32" height="32" alt=""></span>`;
}

function resultSprites(leaders) {
  return `<div class="result-sprites">${leaders.slice(0, 2).map(sprite).join('')}</div>`;
}

function switchView(next, html, moveFocus = true) {
  clearTimeout(timer);
  picking = false;
  view = next;
  app.dataset.view = next;
  app.innerHTML = html;
  if (moveFocus) {
    window.scrollTo(0, 0);
    app.querySelector('h1')?.focus({ preventScroll: true });
  }
}

function showIntro(moveFocus = true) {
  switchView('intro', document.querySelector('#intro-template').innerHTML, moveFocus);
  document.querySelector('#intro-actions').innerHTML = session.answers.length || session.quizLayout
    ? `<button class="button lime" type="button" data-action="continue">继续上次 · 第 ${session.answers.length + 1} 题</button>
       <button class="text-button" type="button" data-action="start">重新开始</button>`
    : `<button class="button lime" type="button" data-action="start">开始检测</button>
       ${session.lastAnswers.length ? '<button class="text-button" type="button" data-action="last">查看上次结果</button>' : ''}`;
}

function startNew() {
  const layout = drawQuizLayout();
  session.answers = [];
  session.quizVersion = currentVersion;
  session.quizLayout = layout;
  persist();
  showQuiz();
}

function showQuiz() {
  const index = session.answers.length;
  const questionSet = questionsFor(session.quizVersion, session.quizLayout);
  const { topic, text, options } = questionSet[index];
  switchView('quiz', `
    <div class="stage quiz-stage"><section class="quiz-sheet">
      <div class="quiz-prompt">
        <div class="quiz-top">
          <strong aria-label="第 ${index + 1} 题，共 ${total} 题">${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</strong>
          <button type="button" class="text-button" data-action="start">重测</button>
        </div>
        <div class="segments" aria-hidden="true">${questionSet.map((_, i) =>
          `<span class="segment ${i < index ? 'past' : i === index ? 'current' : ''}"></span>`).join('')}</div>
        <p class="question-topic">${topic}</p>
        <h1 class="question" tabindex="-1">${text}</h1>
      </div>
      <div class="options">${options.map((option, i) => `
        <button class="option" type="button" data-action="answer" data-choice="${i}">
          <span class="option-letter" aria-hidden="true">${letters[i]}</span><span>${option.text}</span>
        </button>`).join('')}</div>
    </section></div>`);
}

function chooseAnswer(button) {
  if (picking || view !== 'quiz') return;
  picking = true;
  session.answers.push(Number(button.dataset.choice));
  const finished = session.answers.length === total;
  if (finished) {
    session.lastAnswers = session.answers;
    session.lastVersion = session.quizVersion;
    session.lastLayout = session.quizLayout;
    session.answers = [];
    session.quizVersion = currentVersion;
    session.quizLayout = null;
  }
  persist();
  button.classList.add('picked');
  app.querySelectorAll('.option').forEach(option => { option.disabled = true; });
  timer = setTimeout(finished ? showLoading : showQuiz, 150);
}

function showLoading() {
  switchView('loading', `
    <div class="stage"><section class="sheet scanner-sheet">
      <div class="scan-screen" aria-hidden="true"><b>[••]</b></div>
      <h1 tabindex="-1">正在诊断你的工位成分</h1>
    </section></div>`);
  timer = setTimeout(showResult, 1350);
}

function showResult() {
  const reading = scoreAnswers(session.lastAnswers, questionsFor(session.lastVersion, session.lastLayout));
  result = { ...reading, ...describeResult(reading) };
  const { stateId, percentage, secondaryState, leaders, evidence, title, diagnosis, symptoms, advice } = result;
  const state = states[stateId];
  const other = secondaryState ? states[secondaryState.stateId] : null;
  const list = entries => entries.map(entry => `<li>${entry}</li>`).join('');
  switchView('result', `
    <article class="result-stage">
      <div class="result-head">
        <div class="result-identity">${resultSprites(leaders)}<p class="result-label">${other ? '当前双状态' : '当前状态'}</p>
          <h1 tabindex="-1">${title}</h1>
        </div>
        <div class="ring" style="--pct:${percentage}%" aria-label="今日浓度 ${percentage}%">
          <div class="ring-inner"><strong>${percentage}%</strong><small>${other ? '各自浓度' : '今日浓度'}</small></div>
        </div>
        <p class="result-diagnosis">${diagnosis}</p>
      </div>
      <div class="report">
        <div class="readout">
          <p>${other
            ? `<strong>${state.name}与${other.name}并列</strong>，各 ${percentage}%。`
            : `<strong>${state.short}浓度 ${percentage}%</strong> · ${state.concentration}`}</p>
          ${leaders.length > 2 ? `<p>同分状态还有 ${leaders.slice(2).map(id => states[id].name).join('、')}。</p>` : ''}
          ${percentage < 30 ? `<p>${lowConcentration}。</p>` : ''}
        </div>
        <section class="evidence">
          <h2>你刚才选了这句</h2>
          <p>第 ${evidence.number} 题 · ${evidence.question}</p>
          <blockquote>「${evidence.text}」</blockquote>
        </section>
        <div class="report-details">
          <section><h2>今日症状</h2><ul>${list(symptoms)}</ul></section>
          <section class="advice"><h2>生存建议</h2><ul>${list(advice)}</ul></section>
        </div>
        <section class="colleague"><h2>同事眼中的你</h2><p>${state.colleagueView}</p></section>
        <div class="result-actions">
          <button class="button lime" type="button" data-action="share">发给我的同事</button>
          <button class="button secondary" type="button" data-action="start">再测一次</button>
        </div>
        <p class="disclaimer">${disclaimer}</p>
      </div>
    </article>`);
}

function publicTestUrl() {
  if (!['https:', 'http:'].includes(location.protocol)) return '';
  if (/^(localhost|127(?:\.\d+){3}|\[::1\]|0\.0\.0\.0)$/i.test(location.hostname)) return '';
  return location.origin + location.pathname;
}

function loadCapture() {
  if (captureLibrary) return captureLibrary;
  captureLibrary = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const deadline = setTimeout(fail, 2200);
    function fail() {
      clearTimeout(deadline);
      script.remove();
      reject(new Error('截图组件暂不可用'));
    }
    script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
    script.referrerPolicy = 'no-referrer';
    script.onload = () => {
      clearTimeout(deadline);
      if (window.html2canvas) resolve(window.html2canvas);
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch(error => {
    captureLibrary = undefined;
    throw error;
  });
  return captureLibrary;
}

function fallbackCard(reading, link, spriteImages) {
  const { leaders, percentage, title, diagnosis } = reading;
  const canvas = document.createElement('canvas');
  canvas.width = 840;
  canvas.height = 660;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#aa91f0';
  ctx.fillRect(0, 0, 840, 660);
  ctx.fillStyle = '#211546';
  ctx.fillRect(7, 7, 826, 646);
  const font = '"PingFang SC", "Microsoft YaHei", sans-serif';
  const text = (value, x, y, size, color = '#ffffff', weight = 400) => {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillText(value, x, y);
  };
  function wrap(value, y, size, color, weight, lineHeight) {
    ctx.font = `${weight} ${size}px ${font}`;
    let line = '';
    for (const character of value) {
      if (ctx.measureText(line + character).width > 728) {
        text(line, 56, y, size, color, weight);
        y += lineHeight;
        line = '';
      }
      line += character;
    }
    if (line) text(line, 56, y, size, color, weight);
    return y;
  }
  text('工位生物检测站', 56, 76, 26, '#e4d6ff', 700);
  ctx.imageSmoothingEnabled = false;
  spriteImages.forEach((spriteImage, index) => {
    const x = 56 + index * 104;
    ctx.fillStyle = states[leaders[index]].color;
    ctx.fillRect(x, 112, 92, 82);
    if (spriteImage.naturalWidth) ctx.drawImage(spriteImage, x + 14, 120, 64, 64);
  });
  text(title, 56, 250, 45, '#ffffff', 900);
  ctx.textAlign = 'right';
  text((leaders.length > 1 ? '各 ' : '浓度 ') + percentage + '%', 784, 250, 41, '#e0fa71', 900);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#59477d';
  ctx.fillRect(56, 274, 728, 13);
  ctx.fillStyle = '#e0fa71';
  ctx.fillRect(56, 274, 728 * percentage / 100, 13);
  const diagnosisBottom = wrap(diagnosis, 347, 37, '#ffffff', 900, 47);
  const divider = Math.max(445, diagnosisBottom + 25);
  ctx.fillStyle = '#7865a0';
  ctx.fillRect(56, divider, 728, 2);
  text('你是哪种工位生物？测测你最近像什么。', 56, divider + 47, 29);
  if (link) wrap(link, divider + 89, 22, '#e4d6ff', 400, 25);
  return canvas;
}

async function openShare() {
  const reading = result;
  const request = ++shareRequest;
  const { leaders, percentage, title, diagnosis } = reading;
  const concentration = leaders.length > 1 ? `各 ${percentage}%` : `浓度 ${percentage}%`;
  const container = document.querySelector('#share-card');
  const status = document.querySelector('#share-status');
  const save = shareDialog.querySelector('[data-action="save-card"]');
  const native = shareDialog.querySelector('[data-action="native-share"]');
  const copy = shareDialog.querySelector('[data-action="copy-link"]');
  const link = publicTestUrl();
  if (shareUrl) URL.revokeObjectURL(shareUrl);
  shareFile = undefined;
  shareUrl = undefined;
  save.disabled = true;
  native.hidden = true;
  copy.hidden = !link;
  container.innerHTML = `
    <div class="card-sheet">
      <p class="card-brand">工位生物检测站</p>
      <div class="card-readout"><div>${resultSprites(leaders)}<h3>${title}</h3></div>
        <strong class="card-score">${concentration}</strong></div>
      <div class="card-meter" aria-hidden="true"><div style="width:${percentage}%"></div></div>
      <p class="card-diagnosis">${diagnosis}</p>
      <p class="card-invite">你是哪种工位生物？测测你最近像什么。</p>
      <p class="card-link" hidden></p>
    </div>`;
  if (link) {
    const linkLine = container.querySelector('.card-link');
    linkLine.textContent = link;
    linkLine.hidden = false;
  }
  status.textContent = '正在生成分享卡…';
  shareDialog.showModal();
  const sheet = container.querySelector('.card-sheet');
  const spriteImages = [...sheet.querySelectorAll('img')];
  await Promise.all(spriteImages.map(image => image.decode().catch(() => {})));
  let canvas;
  try {
    const capture = await loadCapture();
    if (request !== shareRequest || !shareDialog.open) return;
    canvas = await capture(sheet, { backgroundColor: null, scale: 3, logging: false });
  } catch {
    if (request !== shareRequest || !shareDialog.open) return;
    canvas = fallbackCard(reading, link, spriteImages);
  }
  const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (request !== shareRequest || !shareDialog.open) return;
  if (!png) {
    status.textContent = '图片生成失败，关闭后可重新生成。';
    return;
  }
  shareFile = new File([png], '工位生物-' + title + '.png', { type: 'image/png' });
  shareUrl = URL.createObjectURL(shareFile);
  const preview = new Image(canvas.width, canvas.height);
  preview.className = 'card-image';
  preview.alt = `${title}，${concentration}。${diagnosis}你是哪种工位生物？`;
  preview.src = shareUrl;
  if (link) {
    const linkLine = container.querySelector('.card-link');
    linkLine.className = 'card-link-selectable';
    container.replaceChildren(preview, linkLine);
  } else {
    container.replaceChildren(preview);
  }
  save.disabled = false;
  native.hidden = !navigator.canShare?.({ files: [shareFile] });
  status.textContent = link ? '分享卡已生成' : '分享卡已生成。部署后会自动附上测试链接。';
}

function saveCard() {
  if (!shareFile) return;
  const download = document.createElement('a');
  download.href = shareUrl;
  download.download = shareFile.name;
  download.click();
}

async function nativeShare() {
  if (!shareFile) return;
  try {
    await navigator.share({ files: [shareFile], title: '工位生物检测站' });
  } catch (error) {
    if (error.name !== 'AbortError') {
      document.querySelector('#share-status').textContent = '系统分享未完成，可以保存图片后发送。';
    }
  }
}

async function copyLink() {
  const status = document.querySelector('#share-status');
  try {
    await navigator.clipboard.writeText(publicTestUrl());
    status.textContent = '测试链接已复制';
  } catch {
    status.textContent = '可手动复制分享卡上的测试链接。';
  }
}

shareDialog.addEventListener('close', () => {
  if (shareDialog.open) return;
  ++shareRequest;
  if (shareUrl) URL.revokeObjectURL(shareUrl);
  shareFile = undefined;
  shareUrl = undefined;
});

const actions = {
  home: () => showIntro(),
  start: startNew,
  continue: showQuiz,
  last: showResult,
  answer: chooseAnswer,
  share: openShare,
  'close-share': () => shareDialog.close(),
  'save-card': saveCard,
  'native-share': nativeShare,
  'copy-link': copyLink,
};

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button) actions[button.dataset.action](button);
});

showIntro(false);
